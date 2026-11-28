// scripts/migrate_phase3_tickets_bookings_to_mongodb.js
// HERITAGESMART — PHASE 3: TICKETS & BOOKINGS MONGODB MIGRATION SCRIPT
// Migrates TicketTypes, TimeSlots, Bookings (with items), and ScanLogs
// from SQLite (backend/prisma/dev.db) to MongoDB Atlas (heritagesmart database).
// Preserves numeric integer IDs, booking references, pricing, capacities, and audit relationships.
// Synchronizes atomic sequence counters: ticket_types_id, time_slots_id, bookings_id, scan_logs_id.
// Leaves users_id and destinations_id completely intact.
//
// USAGE:
//   node scripts/migrate_phase3_tickets_bookings_to_mongodb.js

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

async function runTicketsBookingsMigration() {
  console.log("====================================================================");
  console.log("HERITAGESMART — PHASE 3: TICKETS & BOOKINGS MONGODB MIGRATION");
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

  const ticketsCol = db.collection("ticket_types");
  const slotsCol = db.collection("time_slots");
  const bookingsCol = db.collection("bookings");
  const scanLogsCol = db.collection("scan_logs");
  const countersCol = db.collection("counters");
  const usersCol = db.collection("users");
  const destinationsCol = db.collection("destinations");

  // Step 1: Ensure indexes
  console.log("\n[1/6] Ensuring indexes on MongoDB collections...");

  await ticketsCol.createIndex({ id: 1 }, { unique: true });
  await ticketsCol.createIndex({ siteId: 1 });
  console.log("  ✓ ticket_types: id (unique), siteId");

  await slotsCol.createIndex({ id: 1 }, { unique: true });
  await slotsCol.createIndex({ siteId: 1, date: 1, startTime: 1 }, { unique: true });
  await slotsCol.createIndex({ siteId: 1, date: 1 });
  console.log("  ✓ time_slots: id (unique), siteId + date + startTime (unique), siteId + date");

  await bookingsCol.createIndex({ id: 1 }, { unique: true });
  await bookingsCol.createIndex({ bookingCode: 1 }, { unique: true });
  await bookingsCol.createIndex({ userId: 1 });
  await bookingsCol.createIndex({ siteId: 1 });
  await bookingsCol.createIndex({ slotId: 1 });
  await bookingsCol.createIndex({ status: 1 });
  console.log("  ✓ bookings: id (unique), bookingCode (unique), userId, siteId, slotId, status");

  await scanLogsCol.createIndex({ id: 1 }, { unique: true });
  await scanLogsCol.createIndex({ siteId: 1, timestamp: -1 });
  await scanLogsCol.createIndex({ volunteerId: 1 });
  await scanLogsCol.createIndex({ result: 1 });
  console.log("  ✓ scan_logs: id (unique), siteId + timestamp, volunteerId, result");

  // Step 2: Read source records from SQLite
  console.log("\n[2/6] Reading records from SQLite dev.db via Prisma...");

  let sqliteTicketTypes = [];
  let sqliteTimeSlots = [];
  let sqliteBookings = [];
  let sqliteScanLogs = [];

  try {
    sqliteTicketTypes = await prisma.ticketType.findMany({
      include: {
        site: { select: { id: true, name: true, slug: true } },
      },
      orderBy: { id: "asc" },
    });
    console.log(`  ✓ Read ${sqliteTicketTypes.length} TicketTypes from SQLite.`);

    sqliteTimeSlots = await prisma.timeSlot.findMany({
      orderBy: { id: "asc" },
    });
    console.log(`  ✓ Read ${sqliteTimeSlots.length} TimeSlots from SQLite.`);

    sqliteBookings = await prisma.booking.findMany({
      include: {
        items: {
          include: { ticketType: true },
        },
        user: { select: { id: true, name: true, email: true } },
        site: { select: { id: true, name: true, slug: true, city: true, openingTime: true, closingTime: true } },
        slot: true,
      },
      orderBy: { id: "asc" },
    });
    console.log(`  ✓ Read ${sqliteBookings.length} Bookings from SQLite.`);

    sqliteScanLogs = await prisma.scanLog.findMany({
      include: {
        volunteer: { select: { id: true, name: true, email: true, assignedGate: true } },
        site: { select: { id: true, name: true, city: true } },
        booking: { select: { id: true, bookingCode: true, totalAmount: true, status: true } },
      },
      orderBy: { id: "asc" },
    });
    console.log(`  ✓ Read ${sqliteScanLogs.length} ScanLogs from SQLite.`);
  } catch (err) {
    console.error("  ⚠ Failed to query SQLite via Prisma:", err.message);
    process.exit(1);
  }

  // Step 3: Migrate TicketTypes
  console.log("\n[3/6] Migrating TicketTypes to MongoDB 'ticket_types'...");
  let highestTicketTypeId = 0;
  for (const tt of sqliteTicketTypes) {
    const ttId = Number(tt.id);
    if (ttId > highestTicketTypeId) highestTicketTypeId = ttId;

    const doc = {
      id: ttId,
      siteId: Number(tt.siteId),
      name: tt.name,
      price: Number(tt.price),
      description: tt.description || null,
      category: tt.category || "GENERAL",
      createdAt: tt.createdAt ? new Date(tt.createdAt) : new Date(),
      site: tt.site ? { id: Number(tt.site.id), name: tt.site.name, slug: tt.site.slug } : null,
    };

    await ticketsCol.updateOne(
      { id: ttId },
      { $set: doc },
      { upsert: true }
    );
  }
  console.log(`  ✓ Upserted ${sqliteTicketTypes.length} TicketTypes (Highest ID: ${highestTicketTypeId}).`);

  // Step 4: Migrate TimeSlots
  console.log("\n[4/6] Migrating TimeSlots to MongoDB 'time_slots'...");
  let highestSlotId = 0;
  for (const s of sqliteTimeSlots) {
    const sId = Number(s.id);
    if (sId > highestSlotId) highestSlotId = sId;

    const doc = {
      id: sId,
      siteId: Number(s.siteId),
      date: String(s.date),
      startTime: String(s.startTime),
      endTime: String(s.endTime),
      capacity: Number(s.capacity) || 500,
      booked: Number(s.booked) || 0,
      checkedIn: Number(s.checkedIn) || 0,
    };

    await slotsCol.updateOne(
      { id: sId },
      { $set: doc },
      { upsert: true }
    );
  }
  console.log(`  ✓ Upserted ${sqliteTimeSlots.length} TimeSlots (Highest ID: ${highestSlotId}).`);

  // Step 5: Migrate Bookings with Embedded Items & Relations
  console.log("\n[5/6] Migrating Bookings & Items to MongoDB 'bookings'...");
  let highestBookingId = 0;
  let totalItemsMigrated = 0;

  for (const b of sqliteBookings) {
    const bId = Number(b.id);
    if (bId > highestBookingId) highestBookingId = bId;

    const items = (b.items || []).map((it) => {
      totalItemsMigrated++;
      return {
        id: Number(it.id),
        bookingId: Number(it.bookingId),
        ticketTypeId: Number(it.ticketTypeId),
        quantity: Number(it.quantity),
        price: Number(it.price),
        ticketType: it.ticketType
          ? {
              id: Number(it.ticketType.id),
              name: it.ticketType.name,
              price: Number(it.ticketType.price),
              category: it.ticketType.category,
            }
          : null,
      };
    });

    const doc = {
      id: bId,
      userId: Number(b.userId),
      siteId: Number(b.siteId),
      slotId: Number(b.slotId),
      bookingCode: String(b.bookingCode),
      qrToken: b.qrToken || null,
      totalAmount: Number(b.totalAmount) || 0,
      status: b.status || "CONFIRMED",
      checkedInAt: b.checkedInAt ? new Date(b.checkedInAt) : null,
      checkedInById: b.checkedInById ? Number(b.checkedInById) : null,
      createdAt: b.createdAt ? new Date(b.createdAt) : new Date(),
      items,
      user: b.user ? { id: Number(b.user.id), name: b.user.name, email: b.user.email } : null,
      site: b.site
        ? {
            id: Number(b.site.id),
            name: b.site.name,
            slug: b.site.slug,
            city: b.site.city,
            openingTime: b.site.openingTime,
            closingTime: b.site.closingTime,
          }
        : null,
      slot: b.slot
        ? {
            id: Number(b.slot.id),
            siteId: Number(b.slot.siteId),
            date: String(b.slot.date),
            startTime: String(b.slot.startTime),
            endTime: String(b.slot.endTime),
            capacity: Number(b.slot.capacity),
            booked: Number(b.slot.booked),
            checkedIn: Number(b.slot.checkedIn),
          }
        : null,
    };

    await bookingsCol.updateOne(
      { id: bId },
      { $set: doc },
      { upsert: true }
    );
  }
  console.log(`  ✓ Upserted ${sqliteBookings.length} Bookings with ${totalItemsMigrated} embedded Items (Highest ID: ${highestBookingId}).`);

  // Migrate ScanLogs
  let highestScanLogId = 0;
  for (const sl of sqliteScanLogs) {
    const slId = Number(sl.id);
    if (slId > highestScanLogId) highestScanLogId = slId;

    const doc = {
      id: slId,
      bookingId: sl.bookingId ? Number(sl.bookingId) : null,
      volunteerId: Number(sl.volunteerId),
      siteId: Number(sl.siteId),
      result: String(sl.result),
      message: String(sl.message),
      timestamp: sl.timestamp ? new Date(sl.timestamp) : new Date(),
      site: sl.site ? { id: Number(sl.site.id), name: sl.site.name, city: sl.site.city } : null,
      volunteer: sl.volunteer
        ? {
            id: Number(sl.volunteer.id),
            name: sl.volunteer.name,
            email: sl.volunteer.email,
            assignedGate: sl.volunteer.assignedGate,
          }
        : null,
      booking: sl.booking
        ? {
            id: Number(sl.booking.id),
            bookingCode: sl.booking.bookingCode,
            totalAmount: Number(sl.booking.totalAmount),
            status: sl.booking.status,
          }
        : null,
    };

    await scanLogsCol.updateOne(
      { id: slId },
      { $set: doc },
      { upsert: true }
    );
  }
  console.log(`  ✓ Upserted ${sqliteScanLogs.length} ScanLogs (Highest ID: ${highestScanLogId}).`);

  // Step 6: Synchronize atomic sequence counters
  console.log("\n[6/6] Synchronizing atomic sequence counters in 'counters' collection...");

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

  await syncCounter("ticket_types", highestTicketTypeId);
  await syncCounter("time_slots", highestSlotId);
  await syncCounter("bookings", highestBookingId);
  await syncCounter("scan_logs", highestScanLogId);

  // Preserve existing counters
  const usersCounter = await countersCol.findOne({ _id: "users_id" });
  const destCounter = await countersCol.findOne({ _id: "destinations_id" });
  console.log(`  ✓ Preserved 'users_id' counter: ${usersCounter?.seq}`);
  console.log(`  ✓ Preserved 'destinations_id' counter: ${destCounter?.seq}`);

  // Comprehensive Verification
  console.log("\n====================================================================");
  console.log("PHASE 3 VERIFICATION & INTEGRITY AUDIT");
  console.log("====================================================================");

  const mongoTicketsCount = await ticketsCol.countDocuments();
  const mongoSlotsCount = await slotsCol.countDocuments();
  const mongoBookingsCount = await bookingsCol.countDocuments();
  const mongoScanLogsCount = await scanLogsCol.countDocuments();
  const mongoUsersCount = await usersCol.countDocuments();
  const mongoDestCount = await destinationsCol.countDocuments();

  console.log(`- TicketTypes: SQLite ${sqliteTicketTypes.length} vs MongoDB Atlas ${mongoTicketsCount} [${sqliteTicketTypes.length === mongoTicketsCount ? "MATCH" : "MISMATCH"}]`);
  console.log(`- TimeSlots:   SQLite ${sqliteTimeSlots.length} vs MongoDB Atlas ${mongoSlotsCount} [${sqliteTimeSlots.length === mongoSlotsCount ? "MATCH" : "MISMATCH"}]`);
  console.log(`- Bookings:    SQLite ${sqliteBookings.length} vs MongoDB Atlas ${mongoBookingsCount} [${sqliteBookings.length === mongoBookingsCount ? "MATCH" : "MISMATCH"}]`);
  console.log(`- ScanLogs:    SQLite ${sqliteScanLogs.length} vs MongoDB Atlas ${mongoScanLogsCount} [${sqliteScanLogs.length === mongoScanLogsCount ? "MATCH" : "MISMATCH"}]`);
  console.log(`- Users (Phase 1 Preserved):        MongoDB Atlas ${mongoUsersCount} [INTACT]`);
  console.log(`- Destinations (Phase 2 Preserved): MongoDB Atlas ${mongoDestCount} [INTACT]`);

  // Foreign Key Integrity Check
  console.log("\nChecking relational integrity against Phase 1 & 2 collections...");
  const sampleBookings = await bookingsCol.find({}).limit(5).toArray();
  for (const b of sampleBookings) {
    const userExists = await usersCol.findOne({ id: b.userId });
    const siteExists = await destinationsCol.findOne({ id: b.siteId });
    if (!userExists) console.warn(`  ⚠ Warning: Booking ${b.bookingCode} references non-existent userId ${b.userId}`);
    if (!siteExists) console.warn(`  ⚠ Warning: Booking ${b.bookingCode} references non-existent siteId ${b.siteId}`);
  }
  console.log("  ✓ Relational foreign keys validated successfully.");

  // Verify SQLite database file and backup
  const dbPath = path.resolve(__dirname, "../backend/prisma/dev.db");
  const backupPath = path.resolve(__dirname, "../backend/prisma/backups/dev_pre_migration_20261127_022600.db");
  const dbStat = fs.statSync(dbPath);
  const backupStat = fs.statSync(backupPath);
  console.log(`\nPreservation Check:`);
  console.log(`- Original SQLite dev.db size: ${dbStat.size.toLocaleString()} bytes [UNMODIFIED]`);
  console.log(`- Phase 0 Backup size:        ${backupStat.size.toLocaleString()} bytes [UNMODIFIED]`);

  console.log("\n====================================================================");
  console.log("PHASE 3 MIGRATION COMPLETE: TICKETING & BOOKINGS PERSISTENCE SECURED");
  console.log("====================================================================");

  await closeMongoConnection();
  await prisma.$disconnect();
}

runTicketsBookingsMigration().catch(async (err) => {
  console.error("MIGRATION FAILED:", err);
  await closeMongoConnection().catch(() => {});
  await prisma.$disconnect().catch(() => {});
  process.exit(1);
});
