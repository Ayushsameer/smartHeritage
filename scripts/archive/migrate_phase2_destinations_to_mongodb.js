// scripts/migrate_phase2_destinations_to_mongodb.js
// HERITAGESMART — PHASE 2: DESTINATIONS MONGODB MIGRATION SCRIPT
// Migrates all 16 Heritage Sites from SQLite (backend/prisma/dev.db) to MongoDB Atlas (heritagesmart.destinations).
// Preserves all 28 schema fields, embedded history timelines, ticket tariffs, numeric integer IDs, and timestamps.
// Synchronizes atomic sequence counter 'destinations_id' without modifying 'users_id'.
//
// USAGE:
//   node scripts/migrate_phase2_destinations_to_mongodb.js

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

async function runDestinationMigration() {
  console.log("====================================================================");
  console.log("HERITAGESMART — PHASE 2: DESTINATIONS MONGODB MIGRATION");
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

  const destCol = db.collection("destinations");
  const countersCol = db.collection("counters");

  // Step 1: Ensure indexes on 'destinations'
  console.log("\n[1/4] Ensuring indexes on MongoDB 'destinations' collection...");
  await destCol.createIndex({ slug: 1 }, { unique: true });
  await destCol.createIndex({ id: 1 }, { unique: true });
  await destCol.createIndex({ category: 1 });
  await destCol.createIndex({ city: 1 });
  await destCol.createIndex({ state: 1 });
  console.log("  ✓ Created indexes: slug (unique), id (unique), category, city, state");

  // Step 2: Read all destinations from SQLite
  console.log("\n[2/4] Reading destination records from SQLite...");
  let sqliteSites = [];
  try {
    sqliteSites = await prisma.site.findMany({
      include: {
        historyEvents: { orderBy: { id: "asc" } },
        ticketTypes: true,
      },
      orderBy: { id: "asc" },
    });
  } catch (err) {
    console.error("  ⚠ Failed to query SQLite destinations via Prisma:", err.message);
    process.exit(1);
  }

  console.log(`  Found ${sqliteSites.length} destination spots in SQLite.`);
  if (sqliteSites.length === 0) {
    console.error("ERROR: No destinations found in SQLite dev.db. Aborting migration.");
    process.exit(1);
  }

  // Step 3: Upsert each destination into MongoDB
  console.log("\n[3/4] Migrating destination records to MongoDB 'destinations' collection...");
  let migratedCount = 0;
  let highestId = 0;

  for (const s of sqliteSites) {
    const siteIdNum = Number(s.id);
    if (siteIdNum > highestId) highestId = siteIdNum;

    const mongoDoc = {
      id: siteIdNum,
      slug: s.slug,
      name: s.name,
      city: s.city,
      state: s.state,
      latitude: Number(s.latitude),
      longitude: Number(s.longitude),
      category: s.category,
      shortDescription: s.shortDescription || "",
      history: s.history || "",
      builtYear: s.builtYear || "Historical",
      dynasty: s.dynasty || "Indian Heritage",
      isUnesco: Boolean(s.isUnesco),
      openingTime: s.openingTime || "08:00 AM",
      closingTime: s.closingTime || "06:00 PM",
      maxCapacity: Number(s.maxCapacity) || 3000,
      imageUrl: s.imageUrl || "",
      dataMode: s.dataMode || "HYBRID",
      wheelchairAccess: s.wheelchairAccess !== false,
      rampAvailable: s.rampAvailable !== false,
      accessibleRestroom: s.accessibleRestroom !== false,
      parking: s.parking !== false,
      drinkingWater: s.drinkingWater !== false,
      seatingAreas: s.seatingAreas !== false,
      strollerFriendly: s.strollerFriendly !== false,
      accessibilityNotes: s.accessibilityNotes || "",
      historyEvents: (s.historyEvents || []).map((h) => ({
        id: Number(h.id),
        year: h.year,
        title: h.title,
        description: h.description,
      })),
      ticketTypes: (s.ticketTypes || []).map((t) => ({
        id: Number(t.id),
        name: t.name,
        price: Number(t.price),
      })),
      createdAt: s.createdAt ? new Date(s.createdAt) : new Date(),
      updatedAt: s.updatedAt ? new Date(s.updatedAt) : new Date(),
    };

    await destCol.updateOne(
      { slug: mongoDoc.slug },
      { $set: mongoDoc },
      { upsert: true }
    );
    migratedCount++;
    console.log(
      `  ✓ Migrated Destination [ID: ${mongoDoc.id}] ${mongoDoc.slug} - "${mongoDoc.name}" (${mongoDoc.city}, ${mongoDoc.state}) [${mongoDoc.historyEvents.length} events, ${mongoDoc.ticketTypes.length} tickets]`
    );
  }

  // Step 4: Synchronize atomic sequence counter
  console.log("\n[4/4] Synchronizing atomic sequence counter in 'counters'...");
  await countersCol.updateOne(
    { _id: "destinations_id" },
    { $max: { seq: highestId } },
    { upsert: true }
  );
  const counterDoc = await countersCol.findOne({ _id: "destinations_id" });
  console.log(`  ✓ Counter 'destinations_id' synchronized at seq = ${counterDoc.seq}`);

  // Step 5: Post-migration verification
  console.log("\n[Verification] Verifying migrated documents in Atlas...");
  const atlasCount = await destCol.countDocuments();
  console.log(`  Atlas 'destinations' count: ${atlasCount} (SQLite source: ${sqliteSites.length})`);

  if (atlasCount !== sqliteSites.length) {
    console.error(`  ⚠ Document count mismatch! Expected ${sqliteSites.length}, found ${atlasCount}`);
    process.exit(1);
  }

  // Check that all 16 slugs match exactly
  const atlasDocs = await destCol.find({}, { projection: { id: 1, slug: 1, name: 1 } }).sort({ id: 1 }).toArray();
  let allSlugsMatch = true;
  for (let i = 0; i < sqliteSites.length; i++) {
    const src = sqliteSites[i];
    const dst = atlasDocs.find((d) => d.slug === src.slug);
    if (!dst || dst.id !== src.id) {
      allSlugsMatch = false;
      console.error(`  ⚠ Mismatch on destination ${src.slug} (ID: ${src.id})`);
    }
  }

  if (allSlugsMatch) {
    console.log("  ✓ All 16 destinations verified with exact ID and slug parity.");
  }

  console.log("\n====================================================================");
  console.log(`✓ MIGRATION SUMMARY: ${migratedCount} destinations successfully migrated to MongoDB Atlas.`);
  console.log(`✓ Next created destination will receive ID = ${counterDoc.seq + 1}`);
  console.log("====================================================================\n");

  await closeMongoConnection();
}

// Only run if executed directly from terminal
if (require.main === module) {
  runDestinationMigration().catch((err) => {
    console.error("Migration failed with fatal error:", err);
    process.exit(1);
  });
}

module.exports = { runDestinationMigration };
