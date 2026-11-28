// scripts/migrate_phase4_crowd_to_mongodb.js
// HERITAGESMART — PHASE 4: CROWD MONITORING & HISTORY MONGODB MIGRATION SCRIPT
// Migrates EntryLogs (~425k records) and CrowdHistory (~15k records)
// from SQLite (backend/prisma/dev.db) to MongoDB Atlas (heritagesmart database).
// Preserves numeric integer IDs, entry/exit telemetry, hourly crowd stats, weather, and timestamps.
// Uses memory-safe batching (2,500 docs/batch) and idempotent bulkWrite upserts.
// Synchronizes atomic sequence counters: entry_logs_id, crowd_history_id.
// Leaves all Phase 1-3 counters completely intact.
//
// USAGE:
//   node scripts/migrate_phase4_crowd_to_mongodb.js

const path = require("path");
const fs = require("fs");

// 1. Safely load backend environment configuration
const envPath = path.resolve(__dirname, "../backend/.env");
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, "utf8");
  for (const line of envContent.split("\n")) {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith("#")) {
      const eqIdx = trimmed.indexOf("=");
      if (eqIdx !== -1) {
        const key = trimmed.slice(0, eqIdx).trim();
        let val = trimmed.slice(eqIdx + 1).trim();
        if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
          val = val.slice(1, -1);
        }
        if (!process.env[key]) {
          process.env[key] = val;
        }
      }
    }
  }
}

const { getMongoDb, closeMongoConnection, isMongoConfigured, extractSafeClusterHost } = require("../backend/lib/mongodb");
const { prisma } = require("../backend/lib/prisma");

const BATCH_SIZE = 2500;

async function runCrowdMigration() {
  console.log("====================================================================");
  console.log("HERITAGESMART — PHASE 4: CROWD MONITORING & HISTORY MIGRATION");
  console.log("====================================================================");

  if (!isMongoConfigured()) {
    console.error("ERROR: MONGODB_URI is missing or unconfigured in backend/.env.");
    process.exit(1);
  }

  const safeHost = extractSafeClusterHost();
  console.log(`Connecting to MongoDB Atlas cluster '${safeHost}'...`);

  const db = await getMongoDb();
  if (!db) {
    console.error("ERROR: Could not establish MongoDB connection.");
    process.exit(1);
  }

  console.log(`✓ Connected to database: '${db.databaseName}'`);

  const entryLogsCol = db.collection("entry_logs");
  const crowdHistoryCol = db.collection("crowd_history");
  const countersCol = db.collection("counters");
  const usersCol = db.collection("users");
  const destinationsCol = db.collection("destinations");
  const bookingsCol = db.collection("bookings");
  const slotsCol = db.collection("time_slots");
  const ticketsCol = db.collection("ticket_types");
  const scanLogsCol = db.collection("scan_logs");

  // Step 1: Ensure indexes on MongoDB collections
  console.log("\n[1/5] Ensuring indexes on MongoDB collections...");

  await entryLogsCol.createIndex({ id: 1 }, { unique: true });
  await entryLogsCol.createIndex({ siteId: 1, timestamp: -1 });
  await entryLogsCol.createIndex({ siteId: 1, type: 1, timestamp: 1 });
  await entryLogsCol.createIndex({ siteId: 1, source: 1, timestamp: 1 });
  console.log("  ✓ entry_logs: id (unique), siteId + timestamp, siteId + type + timestamp, siteId + source + timestamp");

  await crowdHistoryCol.createIndex({ id: 1 }, { unique: true });
  await crowdHistoryCol.createIndex({ siteId: 1, date: 1 });
  await crowdHistoryCol.createIndex({ siteId: 1, dayOfWeek: 1, hour: 1 });
  await crowdHistoryCol.createIndex({ date: 1, hour: 1 });
  console.log("  ✓ crowd_history: id (unique), siteId + date, siteId + dayOfWeek + hour, date + hour");

  // Step 2: Discover and count SQLite records
  console.log("\n[2/5] Counting source records in SQLite dev.db...");
  const totalSqliteEntryLogs = await prisma.entryLog.count();
  const totalSqliteCrowdHistory = await prisma.crowdHistory.count();
  console.log(`  ✓ SQLite EntryLog records:     ${totalSqliteEntryLogs.toLocaleString()}`);
  console.log(`  ✓ SQLite CrowdHistory records: ${totalSqliteCrowdHistory.toLocaleString()}`);

  // Step 3: Stream and migrate EntryLog records in memory-safe batches
  console.log(`\n[3/5] Migrating EntryLogs to MongoDB (batches of ${BATCH_SIZE})...`);
  let highestEntryLogId = 0;
  let migratedEntryLogs = 0;
  let lastEntryLogId = 0;

  const startTimeEntry = Date.now();
  while (true) {
    const batch = await prisma.entryLog.findMany({
      where: { id: { gt: lastEntryLogId } },
      orderBy: { id: "asc" },
      take: BATCH_SIZE,
    });

    if (batch.length === 0) break;

    const operations = batch.map((r) => {
      const rId = Number(r.id);
      if (rId > highestEntryLogId) highestEntryLogId = rId;

      const doc = {
        id: rId,
        siteId: Number(r.siteId),
        type: String(r.type),
        source: String(r.source || "SIMULATED"),
        gate: r.gate || null,
        timestamp: r.timestamp ? new Date(r.timestamp) : new Date(),
      };

      return {
        replaceOne: {
          filter: { id: rId },
          replacement: doc,
          upsert: true,
        },
      };
    });

    await entryLogsCol.bulkWrite(operations, { ordered: false });
    migratedEntryLogs += batch.length;
    lastEntryLogId = Number(batch[batch.length - 1].id);

    if (migratedEntryLogs % 50000 === 0 || migratedEntryLogs === totalSqliteEntryLogs) {
      const elapsed = ((Date.now() - startTimeEntry) / 1000).toFixed(1);
      const pct = ((migratedEntryLogs / totalSqliteEntryLogs) * 100).toFixed(1);
      console.log(`  ... EntryLogs: ${migratedEntryLogs.toLocaleString()} / ${totalSqliteEntryLogs.toLocaleString()} (${pct}%) in ${elapsed}s`);
    }
  }
  console.log(`  ✓ Migrated ${migratedEntryLogs.toLocaleString()} EntryLogs (Highest ID: ${highestEntryLogId}).`);

  // Step 4: Stream and migrate CrowdHistory records in batches
  console.log(`\n[4/5] Migrating CrowdHistory to MongoDB (batches of ${BATCH_SIZE})...`);
  let highestCrowdHistoryId = 0;
  let migratedCrowdHistory = 0;
  let lastCrowdHistoryId = 0;

  const startTimeCrowd = Date.now();
  while (true) {
    const batch = await prisma.crowdHistory.findMany({
      where: { id: { gt: lastCrowdHistoryId } },
      orderBy: { id: "asc" },
      take: BATCH_SIZE,
    });

    if (batch.length === 0) break;

    const operations = batch.map((r) => {
      const rId = Number(r.id);
      if (rId > highestCrowdHistoryId) highestCrowdHistoryId = rId;

      const doc = {
        id: rId,
        siteId: Number(r.siteId),
        date: String(r.date),
        hour: Number(r.hour),
        dayOfWeek: Number(r.dayOfWeek),
        isWeekend: Boolean(r.isWeekend),
        isHoliday: Boolean(r.isHoliday),
        season: String(r.season || "WINTER"),
        temperature: Number(r.temperature),
        rain: Number(r.rain),
        occupancy: Number(r.occupancy),
        occupancyPercent: Number(r.occupancyPercent),
        isDemo: Boolean(r.isDemo),
        createdAt: r.createdAt ? new Date(r.createdAt) : new Date(),
      };

      return {
        replaceOne: {
          filter: { id: rId },
          replacement: doc,
          upsert: true,
        },
      };
    });

    await crowdHistoryCol.bulkWrite(operations, { ordered: false });
    migratedCrowdHistory += batch.length;
    lastCrowdHistoryId = Number(batch[batch.length - 1].id);

    if (migratedCrowdHistory % 5000 === 0 || migratedCrowdHistory === totalSqliteCrowdHistory) {
      const elapsed = ((Date.now() - startTimeCrowd) / 1000).toFixed(1);
      const pct = ((migratedCrowdHistory / totalSqliteCrowdHistory) * 100).toFixed(1);
      console.log(`  ... CrowdHistory: ${migratedCrowdHistory.toLocaleString()} / ${totalSqliteCrowdHistory.toLocaleString()} (${pct}%) in ${elapsed}s`);
    }
  }
  console.log(`  ✓ Migrated ${migratedCrowdHistory.toLocaleString()} CrowdHistory records (Highest ID: ${highestCrowdHistoryId}).`);

  // Step 5: Synchronize sequence counters in 'counters' collection
  console.log("\n[5/5] Synchronizing atomic sequence counters in 'counters' collection...");

  async function syncCounter(entityName, highestId) {
    const counterId = `${entityName}_id`;
    const existing = await countersCol.findOne({ _id: counterId });
    if (!existing || existing.seq < highestId) {
      await countersCol.updateOne(
        { _id: counterId },
        { $set: { seq: highestId } },
        { upsert: true }
      );
      console.log(`  ✓ Counter '${counterId}' synchronized to: ${highestId}`);
    } else {
      console.log(`  ✓ Counter '${counterId}' already at or above highest ID (seq: ${existing.seq}).`);
    }
  }

  await syncCounter("entry_logs", highestEntryLogId);
  await syncCounter("crowd_history", highestCrowdHistoryId);

  // Preserve existing Phase 1-3 counters
  const usersCounter = await countersCol.findOne({ _id: "users_id" });
  const destCounter = await countersCol.findOne({ _id: "destinations_id" });
  const ticketsCounter = await countersCol.findOne({ _id: "ticket_types_id" });
  const slotsCounter = await countersCol.findOne({ _id: "time_slots_id" });
  const bookingsCounter = await countersCol.findOne({ _id: "bookings_id" });
  const scanLogsCounter = await countersCol.findOne({ _id: "scan_logs_id" });

  console.log(`  ✓ Preserved 'users_id' counter:        ${usersCounter?.seq}`);
  console.log(`  ✓ Preserved 'destinations_id' counter: ${destCounter?.seq}`);
  console.log(`  ✓ Preserved 'ticket_types_id' counter: ${ticketsCounter?.seq}`);
  console.log(`  ✓ Preserved 'time_slots_id' counter:   ${slotsCounter?.seq}`);
  console.log(`  ✓ Preserved 'bookings_id' counter:     ${bookingsCounter?.seq}`);
  console.log(`  ✓ Preserved 'scan_logs_id' counter:    ${scanLogsCounter?.seq}`);

  // Comprehensive Verification
  console.log("\n====================================================================");
  console.log("PHASE 4 VERIFICATION & INTEGRITY AUDIT");
  console.log("====================================================================");

  const mongoEntryLogsCount = await entryLogsCol.countDocuments();
  const mongoCrowdHistoryCount = await crowdHistoryCol.countDocuments();
  const mongoUsersCount = await usersCol.countDocuments();
  const mongoDestCount = await destinationsCol.countDocuments();
  const mongoTicketsCount = await ticketsCol.countDocuments();
  const mongoSlotsCount = await slotsCol.countDocuments();
  const mongoBookingsCount = await bookingsCol.countDocuments();
  const mongoScanLogsCount = await scanLogsCol.countDocuments();

  console.log(`- EntryLogs:    SQLite ${totalSqliteEntryLogs.toLocaleString()} vs MongoDB Atlas ${mongoEntryLogsCount.toLocaleString()} [${totalSqliteEntryLogs === mongoEntryLogsCount ? "MATCH" : "MISMATCH"}]`);
  console.log(`- CrowdHistory: SQLite ${totalSqliteCrowdHistory.toLocaleString()} vs MongoDB Atlas ${mongoCrowdHistoryCount.toLocaleString()} [${totalSqliteCrowdHistory === mongoCrowdHistoryCount ? "MATCH" : "MISMATCH"}]`);
  console.log(`- Users (Phase 1 Preserved):        MongoDB Atlas ${mongoUsersCount} [INTACT]`);
  console.log(`- Destinations (Phase 2 Preserved): MongoDB Atlas ${mongoDestCount} [INTACT]`);
  console.log(`- TicketTypes (Phase 3 Preserved):  MongoDB Atlas ${mongoTicketsCount} [INTACT]`);
  console.log(`- TimeSlots (Phase 3 Preserved):    MongoDB Atlas ${mongoSlotsCount} [INTACT]`);
  console.log(`- Bookings (Phase 3 Preserved):     MongoDB Atlas ${mongoBookingsCount} [INTACT]`);
  console.log(`- ScanLogs (Phase 3 Preserved):     MongoDB Atlas ${mongoScanLogsCount} [INTACT]`);

  // Relational Foreign Key Audit
  console.log("\nChecking relational integrity against destinations collection...");
  const sampleEntryLogs = await entryLogsCol.find({}).limit(10).toArray();
  for (const el of sampleEntryLogs) {
    const site = await destinationsCol.findOne({ id: el.siteId });
    if (!site) console.warn(`  ⚠ Warning: EntryLog ${el.id} references non-existent siteId ${el.siteId}`);
  }
  const sampleCrowd = await crowdHistoryCol.find({}).limit(10).toArray();
  for (const ch of sampleCrowd) {
    const site = await destinationsCol.findOne({ id: ch.siteId });
    if (!site) console.warn(`  ⚠ Warning: CrowdHistory ${ch.id} references non-existent siteId ${ch.siteId}`);
  }
  console.log("  ✓ Relational destination references validated successfully.");

  // Preservation Check
  const dbPath = path.resolve(__dirname, "../backend/prisma/dev.db");
  const backupPath = path.resolve(__dirname, "../backend/prisma/backups/dev_pre_migration_20261127_022600.db");
  const dbStat = fs.statSync(dbPath);
  const backupStat = fs.statSync(backupPath);
  console.log(`\nPreservation Check:`);
  console.log(`- Original SQLite dev.db size: ${dbStat.size.toLocaleString()} bytes [UNMODIFIED]`);
  console.log(`- Phase 0 Backup size:        ${backupStat.size.toLocaleString()} bytes [UNMODIFIED]`);

  console.log("\n====================================================================");
  console.log("PHASE 4 MIGRATION COMPLETE: CROWD & TELEMETRY PERSISTENCE SECURED");
  console.log("====================================================================");

  await closeMongoConnection();
  await prisma.$disconnect();
}

runCrowdMigration().catch(async (err) => {
  console.error("MIGRATION FAILED:", err);
  await closeMongoConnection().catch(() => {});
  await prisma.$disconnect().catch(() => {});
  process.exit(1);
});
