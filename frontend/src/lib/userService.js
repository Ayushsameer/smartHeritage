// frontend/src/lib/userService.js
// HERITAGESMART — USER DATA ACCESS LAYER (PHASE 1 MONGODB-ONLY ARCHITECTURE)
// Exclusive persistence layer for Users and Authentication in MongoDB Atlas.
// SQLite/Prisma reads, writes, and fallbacks have been completely eliminated.

import { getMongoDb, isMongoConfigured, getMongoLastError } from "./mongodb.js";

const COLLECTION_NAME = "users";
const MAX_SIGNED_32BIT_INT = 2147483647; // 2^31 - 1 (signed 32-bit integer limit)

/**
 * Normalizes email address for consistent, case-insensitive lookups.
 */
export function normalizeEmail(email) {
  if (!email || typeof email !== "string") return "";
  return email.toLowerCase().trim();
}

/**
 * Formats a raw user document into a safe user profile.
 * Strips out password hash and internal fields.
 */
export function sanitizeUser(user) {
  if (!user) return null;
  return {
    id: Number(user.id),
    name: user.name,
    email: user.email,
    role: user.role || "USER",
    assignedSiteId: user.assignedSiteId ? Number(user.assignedSiteId) : null,
    assignedGate: user.assignedGate || null,
    assignedSiteName: user.assignedSiteName || user.assignedSite?.name || null,
    isActive: user.isActive !== false,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

/**
 * Allocates a unique, strictly positive 32-bit integer ID compatible with existing relations.
 * Uses atomic findOneAndUpdate ($inc: 1) on MongoDB 'counters' collection.
 * 
 * Safety invariants:
 * 1. Never uses modulo, timestamps, or pseudo-random fallbacks.
 * 2. If seq > 2,147,483,647, fails explicitly with overflow error. Never clamps to already-used max ID.
 * 3. If counter is uninitialized, advances past all existing entity IDs to prevent collisions.
 * 4. Fails explicitly if MongoDB is unavailable. Never generates a potentially colliding ID.
 */
export async function allocateSafeIntegerId(db, entityName = "users") {
  if (!db) {
    throw new Error(`Database connection unavailable: cannot allocate safe unique ID for '${entityName}'.`);
  }

  const counterId = `${entityName}_id`;
  const countersCol = db.collection("counters");

  const result = await countersCol.findOneAndUpdate(
    { _id: counterId },
    { $inc: { seq: 1 } },
    { upsert: true, returnDocument: "after" }
  );

  let allocatedId = result?.seq ?? result?.value?.seq;

  // Guard against counter starting at 1 if collection already contains legacy records
  if (typeof allocatedId === "number" && allocatedId <= 100) {
    const highestExisting = await db
      .collection(entityName)
      .find({ id: { $type: "number" } })
      .sort({ id: -1 })
      .limit(1)
      .toArray();

    if (highestExisting.length > 0 && typeof highestExisting[0].id === "number") {
      const maxExistingId = highestExisting[0].id;
      if (maxExistingId >= allocatedId) {
        const targetSeq = maxExistingId + 1;
        const recheck = await countersCol.findOneAndUpdate(
          { _id: counterId, seq: { $lt: targetSeq } },
          { $set: { seq: targetSeq } },
          { returnDocument: "after" }
        );
        allocatedId = recheck?.seq ?? recheck?.value?.seq ?? targetSeq;
      }
    }
  }

  if (typeof allocatedId !== "number" || isNaN(allocatedId) || allocatedId < 1) {
    throw new Error(`Counter allocation returned invalid value for '${entityName}': received ${allocatedId}.`);
  }

  // Strict 32-bit integer overflow guard (NO clamping to prevent duplicates)
  if (allocatedId > MAX_SIGNED_32BIT_INT) {
    throw new Error(
      `Integer ID overflow for '${entityName}': counter (${allocatedId}) exceeded maximum 32-bit signed integer value (${MAX_SIGNED_32BIT_INT}).`
    );
  }

  return allocatedId;
}

/**
 * Executes a database operation with bounded retry attempts for transient network faults.
 */
async function executeWithRetry(operation, maxRetries = 2, delayMs = 150) {
  let lastErr = null;
  for (let attempt = 1; attempt <= maxRetries + 1; attempt++) {
    try {
      return await operation();
    } catch (err) {
      lastErr = err;
      // Do not retry on duplicate-key conflicts
      if (err.code === 11000 || (err.message && err.message.includes("E11000"))) {
        throw err;
      }
      if (attempt <= maxRetries) {
        await new Promise((resolve) => setTimeout(resolve, delayMs * attempt));
      }
    }
  }
  throw lastErr;
}

/**
 * Finds a user by normalized email exclusively in MongoDB Atlas.
 * Pure read query without fallback to SQLite.
 */
export async function findUserByEmail(rawEmail) {
  const email = normalizeEmail(rawEmail);
  if (!email) return null;

  if (!isMongoConfigured()) {
    throw new Error("MongoDB Atlas is not configured (MONGODB_URI missing). Cannot authenticate user.");
  }

  const db = await getMongoDb();
  if (!db) {
    const lastErr = getMongoLastError() || "Connection unavailable";
    throw new Error(`MongoDB connection unavailable for user lookup: ${lastErr}`);
  }

  const user = await db.collection(COLLECTION_NAME).findOne({ email });
  if (!user) return null;

  return {
    ...user,
    id: Number(user.id),
  };
}

/**
 * Finds a user by numeric ID exclusively in MongoDB Atlas.
 * Pure read query without fallback to SQLite.
 */
export async function findUserById(rawId) {
  const id = Number(rawId);
  if (isNaN(id)) return null;

  if (!isMongoConfigured()) {
    throw new Error("MongoDB Atlas is not configured (MONGODB_URI missing). Cannot lookup user.");
  }

  const db = await getMongoDb();
  if (!db) {
    const lastErr = getMongoLastError() || "Connection unavailable";
    throw new Error(`MongoDB connection unavailable for user lookup: ${lastErr}`);
  }

  const user = await db.collection(COLLECTION_NAME).findOne({
    $or: [{ id }, { id: String(rawId) }]
  });
  if (!user) return null;

  return {
    ...user,
    id: Number(user.id),
    assignedSiteId: user.assignedSiteId ? Number(user.assignedSiteId) : null,
  };
}

/**
 * Retrieves a user by numeric or string ID from MongoDB Atlas.
 * Exported consistently for all staff, scan, search, and review services.
 */
export async function getUserById(rawId) {
  return findUserById(rawId);
}

/**
 * Creates a new user record exclusively in MongoDB Atlas.
 * Uses atomic 32-bit ID allocation and bounded retries.
 * Strictly fails if MongoDB is unavailable; never falls back to SQLite.
 */
export async function createUser(userData) {
  const {
    name,
    email,
    password,
    role = "USER",
    assignedSiteId = null,
    assignedGate = null,
    assignedSiteName = null,
    isActive = true,
  } = userData;

  const normalizedEmail = normalizeEmail(email);
  if (!normalizedEmail) {
    throw new Error("Email address is required.");
  }

  const now = new Date();

  if (!isMongoConfigured()) {
    throw new Error("MongoDB Atlas is not configured. Cannot register user.");
  }

  const db = await getMongoDb();
  if (!db) {
    const lastErr = getMongoLastError() || "Connection unavailable";
    throw new Error(`MongoDB connection unavailable for user registration: ${lastErr}`);
  }

  // 1. Strict duplicate check in MongoDB
  const existing = await db.collection(COLLECTION_NAME).findOne({ email: normalizedEmail });
  if (existing) {
    const dupErr = new Error("An account with this email already exists.");
    dupErr.code = 11000;
    throw dupErr;
  }

  // 2. Allocate safe unique 32-bit integer ID from atomic counter
  const assignedId = await allocateSafeIntegerId(db, COLLECTION_NAME);

  // 3. Insert user record into MongoDB
  const mongoDoc = {
    id: assignedId,
    name: name.trim(),
    email: normalizedEmail,
    password, // already hashed
    role,
    assignedSiteId: assignedSiteId ? Number(assignedSiteId) : null,
    assignedGate: assignedGate || null,
    assignedSiteName: assignedSiteName || null,
    isActive: isActive !== false,
    createdAt: now,
    updatedAt: now,
  };

  await executeWithRetry(async () => {
    await db.collection(COLLECTION_NAME).insertOne(mongoDoc);
  }, 2, 100);

  // Advance counter past this ID to prevent collisions
  await db.collection("counters").updateOne(
    { _id: `${COLLECTION_NAME}_id` },
    { $max: { seq: assignedId } },
    { upsert: true }
  ).catch(() => {});

  return sanitizeUser(mongoDoc);
}

/**
 * Updates a user record exclusively in MongoDB Atlas.
 * Pure write without fallback to SQLite.
 */
export async function updateUser(rawId, updates) {
  const id = Number(rawId);
  if (isNaN(id)) return null;

  const now = new Date();
  const safeUpdates = { ...updates, updatedAt: now };

  if (safeUpdates.email) {
    safeUpdates.email = normalizeEmail(safeUpdates.email);
  }

  if (!isMongoConfigured()) {
    throw new Error("MongoDB Atlas is not configured. Cannot update user.");
  }

  const db = await getMongoDb();
  if (!db) {
    const lastErr = getMongoLastError() || "Connection unavailable";
    throw new Error(`MongoDB connection unavailable for user update: ${lastErr}`);
  }

  await executeWithRetry(async () => {
    await db.collection(COLLECTION_NAME).updateOne(
      { id },
      { $set: safeUpdates }
    );
  }, 2, 100);

  return findUserById(id);
}

/**
 * Returns users matching an optional filter exclusively from MongoDB Atlas.
 */
export async function getAllUsers(filter = {}, options = {}) {
  if (!isMongoConfigured()) {
    throw new Error("MongoDB Atlas is not configured. Cannot fetch users.");
  }

  const db = await getMongoDb();
  if (!db) {
    const lastErr = getMongoLastError() || "Connection unavailable";
    throw new Error(`MongoDB connection unavailable for user listing: ${lastErr}`);
  }

  const cursor = db.collection(COLLECTION_NAME).find(filter);

  if (options.sort) {
    cursor.sort(options.sort);
  } else {
    cursor.sort({ createdAt: -1 });
  }

  if (typeof options.limit === "number") {
    cursor.limit(options.limit);
  }

  if (typeof options.skip === "number") {
    cursor.skip(options.skip);
  }

  const users = await cursor.toArray();
  return users.map(sanitizeUser);
}
