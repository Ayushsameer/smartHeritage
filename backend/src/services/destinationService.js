// backend/src/services/destinationService.js
// HERITAGESMART — DESTINATION DATA ACCESS LAYER (PHASE 2 MONGODB MIGRATION)
// 100% MongoDB Atlas persistence for Destinations domain.
// Zero SQLite fallbacks, zero dual-writes. Pure MongoDB single source of truth.

const { getMongoDb, isMongoConfigured, getMongoLastError } = require("../../lib/mongodb");

const COLLECTION_NAME = "destinations";
const MAX_SIGNED_32BIT_INT = 2147483647; // 2^31 - 1 (Signed 32-bit integer limit)

/**
 * Normalizes destination slug for consistent queries.
 */
function normalizeSlug(slug) {
  if (!slug || typeof slug !== "string") return "";
  return slug.toLowerCase().trim();
}

/**
 * Formats a destination document, ensuring standard fields and embedded arrays exist.
 */
function sanitizeDestination(dest) {
  if (!dest) return null;
  return {
    id: Number(dest.id),
    slug: dest.slug,
    name: dest.name,
    city: dest.city,
    state: dest.state,
    latitude: Number(dest.latitude),
    longitude: Number(dest.longitude),
    category: dest.category,
    shortDescription: dest.shortDescription || "",
    history: dest.history || "",
    builtYear: dest.builtYear || "Historical",
    dynasty: dest.dynasty || "Indian Heritage",
    isUnesco: Boolean(dest.isUnesco),
    openingTime: dest.openingTime || "08:00 AM",
    closingTime: dest.closingTime || "06:00 PM",
    maxCapacity: Number(dest.maxCapacity) || 3000,
    imageUrl: dest.imageUrl || "",
    dataMode: dest.dataMode || "HYBRID",
    wheelchairAccess: dest.wheelchairAccess !== false,
    rampAvailable: dest.rampAvailable !== false,
    accessibleRestroom: dest.accessibleRestroom !== false,
    parking: dest.parking !== false,
    drinkingWater: dest.drinkingWater !== false,
    seatingAreas: dest.seatingAreas !== false,
    strollerFriendly: dest.strollerFriendly !== false,
    accessibilityNotes: dest.accessibilityNotes || "",
    historyEvents: Array.isArray(dest.historyEvents) ? dest.historyEvents : [],
    ticketTypes: Array.isArray(dest.ticketTypes) ? dest.ticketTypes : [],
    createdAt: dest.createdAt,
    updatedAt: dest.updatedAt,
  };
}

/**
 * Allocates a unique, strictly positive 32-bit integer ID from MongoDB 'counters' collection.
 * Atomic findOneAndUpdate ($inc: 1).
 */
async function allocateSafeIntegerId(db, entityName = "destinations") {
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

  // Guard against counter starting below highest existing destination in collection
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

  if (typeof allocatedId !== "number" || isNaN(allocatedId) || allocatedId < 1) {
    throw new Error(`Counter allocation returned invalid value for '${entityName}': received ${allocatedId}.`);
  }

  if (allocatedId > MAX_SIGNED_32BIT_INT) {
    throw new Error(
      `Integer ID overflow for '${entityName}': counter (${allocatedId}) exceeded maximum 32-bit signed integer value (${MAX_SIGNED_32BIT_INT}).`
    );
  }

  return allocatedId;
}

/**
 * Bounded retry wrapper for transient operations.
 */
async function executeWithRetry(operation, maxRetries = 2, delayMs = 150) {
  let lastErr = null;
  for (let attempt = 1; attempt <= maxRetries + 1; attempt++) {
    try {
      return await operation();
    } catch (err) {
      lastErr = err;
      if (attempt <= maxRetries) {
        await new Promise((resolve) => setTimeout(resolve, delayMs * attempt));
      }
    }
  }
  throw lastErr;
}

/**
 * Returns all registered destinations from MongoDB Atlas.
 * Pure MongoDB read query.
 */
async function getAllDestinations(options = {}) {
  const db = await getMongoDb();
  if (!db) {
    const lastErr = getMongoLastError() || "MongoDB connection unavailable";
    throw new Error(`[destinationService] getAllDestinations failed: ${lastErr}`);
  }

  const mongoList = await db
    .collection(COLLECTION_NAME)
    .find({})
    .sort({ name: 1 })
    .toArray();

  return mongoList.map(sanitizeDestination);
}

/**
 * Retrieves a single destination by slug from MongoDB Atlas.
 */
async function getDestinationBySlug(rawSlug) {
  const slug = normalizeSlug(rawSlug);
  if (!slug) return null;

  const db = await getMongoDb();
  if (!db) {
    const lastErr = getMongoLastError() || "MongoDB connection unavailable";
    throw new Error(`[destinationService] getDestinationBySlug failed: ${lastErr}`);
  }

  const dest = await db.collection(COLLECTION_NAME).findOne({ slug });
  return dest ? sanitizeDestination(dest) : null;
}

/**
 * Retrieves a single destination by numeric ID from MongoDB Atlas.
 */
async function getDestinationById(rawId) {
  const id = Number(rawId);
  if (isNaN(id)) return null;

  const db = await getMongoDb();
  if (!db) {
    const lastErr = getMongoLastError() || "MongoDB connection unavailable";
    throw new Error(`[destinationService] getDestinationById failed: ${lastErr}`);
  }

  const dest = await db.collection(COLLECTION_NAME).findOne({ id });
  return dest ? sanitizeDestination(dest) : null;
}

/**
 * Counts total destinations in MongoDB Atlas.
 */
async function countDestinations() {
  const db = await getMongoDb();
  if (!db) {
    const lastErr = getMongoLastError() || "MongoDB connection unavailable";
    throw new Error(`[destinationService] countDestinations failed: ${lastErr}`);
  }
  return await db.collection(COLLECTION_NAME).countDocuments();
}

/**
 * Creates a new destination exclusively in MongoDB Atlas.
 * Uses atomic 32-bit ID allocation and bounded retries.
 */
async function createDestination(destinationData) {
  const db = await getMongoDb();
  if (!db) {
    const lastErr = getMongoLastError() || "MongoDB connection unavailable";
    throw new Error(`[destinationService] createDestination failed: ${lastErr}`);
  }

  const {
    name,
    slug,
    city,
    state,
    latitude,
    longitude,
    category = "MONUMENT",
    shortDescription = "",
    history = "",
    builtYear = "Historical",
    dynasty = "Indian Heritage",
    isUnesco = false,
    openingTime = "08:00 AM",
    closingTime = "06:00 PM",
    maxCapacity = 3000,
    imageUrl = "",
    dataMode = "HYBRID",
    wheelchairAccess = true,
    rampAvailable = true,
    accessibleRestroom = true,
    parking = true,
    drinkingWater = true,
    seatingAreas = true,
    strollerFriendly = true,
    accessibilityNotes = "Paved pathways available.",
    historyEvents = [],
    ticketTypes = [
      { name: "General Adult", price: 50 },
      { name: "Student", price: 20 },
    ],
  } = destinationData;

  const destinationSlug = (
    slug || name.toLowerCase().replace(/[^a-z0-9]+/g, "-")
  ).replace(/(^-|-$)/g, "");

  const destinationId = await allocateSafeIntegerId(db, COLLECTION_NAME);
  const now = new Date();

  const mongoDoc = {
    id: destinationId,
    slug: destinationSlug,
    name,
    city,
    state,
    latitude: parseFloat(latitude) || 28.6139,
    longitude: parseFloat(longitude) || 77.209,
    category,
    shortDescription,
    history: history || shortDescription,
    builtYear,
    dynasty,
    isUnesco: Boolean(isUnesco),
    openingTime,
    closingTime,
    maxCapacity: parseInt(maxCapacity, 10),
    imageUrl,
    dataMode,
    wheelchairAccess: Boolean(wheelchairAccess),
    rampAvailable: Boolean(rampAvailable),
    accessibleRestroom: Boolean(accessibleRestroom),
    parking: Boolean(parking),
    drinkingWater: Boolean(drinkingWater),
    seatingAreas: Boolean(seatingAreas),
    strollerFriendly: Boolean(strollerFriendly),
    accessibilityNotes,
    historyEvents: Array.isArray(historyEvents) ? historyEvents : [],
    ticketTypes: Array.isArray(ticketTypes) ? ticketTypes : [],
    createdAt: now,
    updatedAt: now,
  };

  await executeWithRetry(async () => {
    await db.collection(COLLECTION_NAME).updateOne(
      { slug: destinationSlug },
      { $set: mongoDoc },
      { upsert: true }
    );
  }, 2, 100);

  // Keep sequence counter synchronized
  await db.collection("counters").updateOne(
    { _id: `${COLLECTION_NAME}_id` },
    { $max: { seq: destinationId } },
    { upsert: true }
  ).catch(() => {});

  const sanitized = sanitizeDestination(mongoDoc);
  return {
    ...sanitized,
    _persistence: {
      mongodb: true,
      sqlite: false,
      status: "MONGODB_ONLY",
      warnings: [],
      error: null,
    },
  };
}

/**
 * Updates a destination record in MongoDB Atlas.
 */
async function updateDestination(rawSlug, updates) {
  const slug = normalizeSlug(rawSlug);
  if (!slug) return null;

  const db = await getMongoDb();
  if (!db) {
    const lastErr = getMongoLastError() || "MongoDB connection unavailable";
    throw new Error(`[destinationService] updateDestination failed: ${lastErr}`);
  }

  const now = new Date();
  const safeUpdates = { ...updates, updatedAt: now };

  await executeWithRetry(async () => {
    await db.collection(COLLECTION_NAME).updateOne(
      { slug },
      { $set: safeUpdates }
    );
  }, 2, 100);

  return getDestinationBySlug(slug);
}

/**
 * Updates a destination's real-time telemetry mode in MongoDB Atlas.
 */
async function updateDestinationMode(rawSlugOrId, dataMode) {
  const db = await getMongoDb();
  if (!db) {
    const lastErr = getMongoLastError() || "MongoDB connection unavailable";
    throw new Error(`[destinationService] updateDestinationMode failed: ${lastErr}`);
  }

  const query = typeof rawSlugOrId === "number" || !isNaN(Number(rawSlugOrId))
    ? { id: Number(rawSlugOrId) }
    : { slug: normalizeSlug(rawSlugOrId) };

  const now = new Date();
  const result = await db.collection(COLLECTION_NAME).findOneAndUpdate(
    query,
    { $set: { dataMode: String(dataMode).toUpperCase(), updatedAt: now } },
    { returnDocument: "after" }
  );

  const updatedDoc = result?.value ?? result;
  return updatedDoc ? sanitizeDestination(updatedDoc) : null;
}

/**
 * Deletes a destination record from MongoDB Atlas.
 */
async function deleteDestination(rawSlug) {
  const slug = normalizeSlug(rawSlug);
  if (!slug) return false;

  const db = await getMongoDb();
  if (!db) {
    const lastErr = getMongoLastError() || "MongoDB connection unavailable";
    throw new Error(`[destinationService] deleteDestination failed: ${lastErr}`);
  }

  const res = await db.collection(COLLECTION_NAME).deleteOne({ slug });
  return res.deletedCount > 0;
}

module.exports = {
  getAllDestinations,
  getDestinationBySlug,
  getDestinationById,
  countDestinations,
  createDestination,
  updateDestination,
  updateDestinationMode,
  deleteDestination,
  sanitizeDestination,
  allocateSafeIntegerId,
};
