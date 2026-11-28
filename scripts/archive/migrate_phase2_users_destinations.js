// scripts/migrate_phase2_users_destinations.js
// HERITAGESMART — PHASE 2 MONGODB DATA MIGRATION SCRIPT
// Standalone, idempotent migration script to copy Users and Destinations from SQLite to MongoDB Atlas.
//
// NOTE: Per strict project safety instructions, this script is provided for MANUAL execution only.
// It will not be run automatically by the agent.
//
// HOW TO EXECUTE MANUALLY:
//   node scripts/migrate_phase2_users_destinations.js

const path = require("path");
const fs = require("fs");

// Load backend environment variables safely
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

const { getMongoDb, closeMongoConnection, isMongoConfigured } = require("../backend/lib/mongodb");
const { prisma } = require("../backend/lib/prisma");

async function migrate() {
  console.log("==================================================");
  console.log("HERITAGESMART — PHASE 2 MONGODB MIGRATION (USERS & DESTINATIONS)");
  console.log("==================================================");

  if (!isMongoConfigured()) {
    console.error("ERROR: MONGODB_URI is not configured in backend/.env.");
    process.exit(1);
  }

  const db = await getMongoDb();
  if (!db) {
    console.error("ERROR: Failed to establish connection to MongoDB Atlas. Check credentials and IP whitelist.");
    process.exit(1);
  }

  console.log(`✓ Connected to MongoDB database: "${db.databaseName}"`);

  // 1. Ensure Foundation Indexes
  console.log("\n[1/4] Ensuring indexes on MongoDB collections...");
  const usersCol = db.collection("users");
  const destCol = db.collection("destinations");

  try {
    await usersCol.createIndex({ email: 1 }, { unique: true });
    await usersCol.createIndex({ id: 1 }, { unique: true });
    await usersCol.createIndex({ role: 1 });
    console.log("  ✓ Created indexes on 'users' collection (email unique, id unique, role)");
  } catch (err) {
    console.warn("  ⚠ Warning creating index on 'users':", err.message);
  }

  try {
    await destCol.createIndex({ slug: 1 }, { unique: true });
    await destCol.createIndex({ id: 1 }, { unique: true });
    await destCol.createIndex({ category: 1 });
    await destCol.createIndex({ city: 1 });
    console.log("  ✓ Created indexes on 'destinations' collection (slug unique, id unique, category, city)");
  } catch (err) {
    console.warn("  ⚠ Warning creating index on 'destinations':", err.message);
  }

  // 2. Migrate Destinations from SQLite
  console.log("\n[2/4] Reading destination records from SQLite...");
  let sites = [];
  try {
    sites = await prisma.site.findMany({
      include: {
        historyEvents: { orderBy: { id: "asc" } },
        ticketTypes: true,
      },
      orderBy: { id: "asc" },
    });
  } catch (err) {
    console.error("  ⚠ Could not read sites from SQLite:", err.message);
  }

  console.log(`  Found ${sites.length} destinations in SQLite.`);
  let destinationsMigrated = 0;

  for (const s of sites) {
    const mongoDoc = {
      id: Number(s.id),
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
      createdAt: s.createdAt || new Date(),
      updatedAt: s.updatedAt || new Date(),
    };

    await destCol.updateOne(
      { slug: s.slug },
      { $set: mongoDoc },
      { upsert: true }
    );
    destinationsMigrated++;
  }
  console.log(`  ✓ Successfully upserted ${destinationsMigrated} destinations to MongoDB.`);

  // 3. Migrate Users from SQLite
  console.log("\n[3/4] Reading user records from SQLite...");
  let users = [];
  try {
    users = await prisma.user.findMany({
      include: {
        assignedSite: {
          select: { id: true, name: true, slug: true, city: true },
        },
      },
      orderBy: { id: "asc" },
    });
  } catch (err) {
    console.error("  ⚠ Could not read users from SQLite:", err.message);
  }

  console.log(`  Found ${users.length} users in SQLite.`);
  let usersMigrated = 0;

  for (const u of users) {
    const mongoUser = {
      id: Number(u.id),
      name: u.name,
      email: u.email.toLowerCase().trim(),
      password: u.password, // Pre-hashed bcrypt password preserved verbatim
      role: u.role || "USER",
      assignedSiteId: u.assignedSiteId ? Number(u.assignedSiteId) : null,
      assignedGate: u.assignedGate || null,
      assignedSiteName: u.assignedSite?.name || null,
      isActive: u.isActive !== false,
      createdAt: u.createdAt || new Date(),
      updatedAt: u.updatedAt || new Date(),
    };

    await usersCol.updateOne(
      { email: mongoUser.email },
      { $set: mongoUser },
      { upsert: true }
    );
    usersMigrated++;
  }
  console.log(`  ✓ Successfully upserted ${usersMigrated} users to MongoDB.`);

  // 4. Initialize Atomic Integer ID Counters
  console.log("\n[4/5] Synchronizing atomic integer ID counters...");
  const maxUserId = users.reduce((max, u) => Math.max(max, Number(u.id) || 0), 0);
  const maxDestId = sites.reduce((max, s) => Math.max(max, Number(s.id) || 0), 0);

  const countersCol = db.collection("counters");
  await countersCol.updateOne(
    { _id: "users_id" },
    { $max: { seq: maxUserId } },
    { upsert: true }
  );
  await countersCol.updateOne(
    { _id: "destinations_id" },
    { $max: { seq: maxDestId } },
    { upsert: true }
  );
  console.log(`  ✓ Initialized counters: users_id >= ${maxUserId}, destinations_id >= ${maxDestId}`);

  // 5. Clean shutdown
  console.log("\n[5/5] Finalizing migration...");
  await closeMongoConnection();
  console.log("✓ Connection closed cleanly.");
  console.log("\n==================================================");
  console.log(`PHASE 2 MIGRATION COMPLETE! (${destinationsMigrated} destinations, ${usersMigrated} users)`);
  console.log("==================================================");
}

if (require.main === module) {
  migrate().catch((err) => {
    console.error("Fatal migration error:", err);
    process.exit(1);
  });
}

module.exports = { migrate };
