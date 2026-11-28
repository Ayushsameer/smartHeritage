// scripts/migrate_phase1_users_to_mongodb.js
// HERITAGESMART — PHASE 1 MONGODB USER MIGRATION SCRIPT
// Copies all User accounts from SQLite (backend/prisma/dev.db) into MongoDB Atlas (heritagesmart.users).
//
// NOTE: Per strict project safety instructions, this script is PREPARED ONLY and has NOT been executed.
// DO NOT EXECUTE AUTOMATICALLY. Run manually only upon explicit user approval:
//
// MANUAL USAGE:
//   node scripts/migrate_phase1_users_to_mongodb.js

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

async function runUserMigration() {
  console.log("====================================================================");
  console.log("HERITAGESMART — PHASE 1: USERS & AUTHENTICATION MONGODB MIGRATION");
  console.log("====================================================================");

  if (!isMongoConfigured()) {
    console.error("ERROR: MONGODB_URI is missing or unconfigured in backend/.env.");
    process.exit(1);
  }

  const safeHost = extractSafeClusterHost();
  console.log(`Connecting to MongoDB Atlas cluster '${safeHost}'...`);

  const db = await getMongoDb();
  if (!db) {
    console.error("ERROR: Could not establish MongoDB connection. Check Atlas Network Access (IP Whitelist).");
    process.exit(1);
  }

  console.log(`✓ Connected to database: '${db.databaseName}'`);

  const usersCol = db.collection("users");
  const countersCol = db.collection("counters");

  // Step 1: Ensure unique and search indexes on users
  console.log("\n[1/4] Ensuring indexes on MongoDB 'users' collection...");
  await usersCol.createIndex({ email: 1 }, { unique: true });
  await usersCol.createIndex({ id: 1 }, { unique: true });
  await usersCol.createIndex({ role: 1 });
  console.log("  ✓ Created indexes: email (unique), id (unique), role (indexed)");

  // Step 2: Read all users from SQLite
  console.log("\n[2/4] Reading existing user accounts from SQLite...");
  let sqliteUsers = [];
  try {
    sqliteUsers = await prisma.user.findMany({
      include: {
        assignedSite: {
          select: { id: true, name: true, slug: true, city: true },
        },
      },
      orderBy: { id: "asc" },
    });
  } catch (err) {
    console.error("  ⚠ Failed to query SQLite users via Prisma:", err.message);
    process.exit(1);
  }

  console.log(`  Found ${sqliteUsers.length} user accounts in SQLite.`);

  // Step 3: Upsert each user into MongoDB
  console.log("\n[3/4] Migrating user accounts to MongoDB 'users' collection...");
  let migratedCount = 0;
  let highestId = 0;

  for (const u of sqliteUsers) {
    const userIdNum = Number(u.id);
    if (userIdNum > highestId) highestId = userIdNum;

    const mongoDoc = {
      id: userIdNum,
      name: u.name,
      email: u.email.toLowerCase().trim(),
      password: u.password, // bcrypt hash preserved intact
      role: u.role || "USER",
      assignedSiteId: u.assignedSiteId ? Number(u.assignedSiteId) : null,
      assignedGate: u.assignedGate || null,
      assignedSiteName: u.assignedSite?.name || null,
      isActive: u.isActive !== false,
      createdAt: u.createdAt ? new Date(u.createdAt) : new Date(),
      updatedAt: u.updatedAt ? new Date(u.updatedAt) : new Date(),
    };

    await usersCol.updateOne(
      { email: mongoDoc.email },
      { $set: mongoDoc },
      { upsert: true }
    );
    migratedCount++;
    console.log(`  ✓ Migrated User [ID: ${mongoDoc.id}] ${mongoDoc.email} (${mongoDoc.role})`);
  }

  // Step 4: Synchronize atomic sequence counter
  console.log("\n[4/4] Synchronizing atomic sequence counter in 'counters'...");
  await countersCol.updateOne(
    { _id: "users_id" },
    { $max: { seq: highestId } },
    { upsert: true }
  );
  const counterDoc = await countersCol.findOne({ _id: "users_id" });
  console.log(`  ✓ Counter 'users_id' synchronized at seq = ${counterDoc.seq}`);

  console.log("\n====================================================================");
  console.log(`✓ MIGRATION SUMMARY: ${migratedCount} users migrated to MongoDB Atlas.`);
  console.log(`✓ Next user registration will receive ID = ${counterDoc.seq + 1}`);
  console.log("====================================================================\n");

  await closeMongoConnection();
}

// Only run if executed directly from terminal
if (require.main === module) {
  runUserMigration().catch((err) => {
    console.error("Migration failed with fatal error:", err);
    process.exit(1);
  });
}

module.exports = { runUserMigration };
