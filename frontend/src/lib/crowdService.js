// frontend/src/lib/crowdService.js
// HERITAGESMART — CROWD MONITORING & TELEMETRY DATA ACCESS LAYER (PHASE 4 MONGODB MIGRATION)
// 100% MongoDB Atlas persistence for EntryLog and CrowdHistory with ESM exports for Next.js.
// Zero SQLite fallbacks, zero dual-writes. Pure MongoDB single source of truth.

import { getMongoDb } from "./mongodb.js";

const ENTRY_LOGS_COLLECTION = "entry_logs";
const CROWD_HISTORY_COLLECTION = "crowd_history";
const MAX_SIGNED_32BIT_INT = 2147483647;

/**
 * Allocates a unique, strictly positive 32-bit integer ID from MongoDB 'counters' collection.
 */
export async function allocateSafeIntegerId(db, entityName, count = 1) {
  if (!db) {
    throw new Error(`Database connection unavailable: cannot allocate safe unique ID for '${entityName}'.`);
  }

  const counterId = `${entityName}_id`;
  const countersCol = db.collection("counters");

  const result = await countersCol.findOneAndUpdate(
    { _id: counterId },
    { $inc: { seq: count } },
    { upsert: true, returnDocument: "after" }
  );

  let allocatedEndId = result?.seq ?? result?.value?.seq;

  // Guard against counter starting below highest existing document in collection
  const highestExisting = await db
    .collection(entityName)
    .find({ id: { $type: "number" } })
    .sort({ id: -1 })
    .limit(1)
    .toArray();

  if (highestExisting.length > 0 && typeof highestExisting[0].id === "number") {
    const maxExistingId = highestExisting[0].id;
    if (maxExistingId >= allocatedEndId) {
      const targetSeq = maxExistingId + count;
      const recheck = await countersCol.findOneAndUpdate(
        { _id: counterId, seq: { $lt: targetSeq } },
        { $set: { seq: targetSeq } },
        { returnDocument: "after" }
      );
      allocatedEndId = recheck?.seq ?? recheck?.value?.seq ?? targetSeq;
    }
  }

  if (typeof allocatedEndId !== "number" || isNaN(allocatedEndId) || allocatedEndId < 1) {
    throw new Error(`Counter allocation returned invalid value for '${entityName}': received ${allocatedEndId}.`);
  }

  if (allocatedEndId > MAX_SIGNED_32BIT_INT) {
    throw new Error(
      `Integer ID overflow for '${entityName}': counter (${allocatedEndId}) exceeded maximum 32-bit signed integer value (${MAX_SIGNED_32BIT_INT}).`
    );
  }

  const startId = allocatedEndId - count + 1;
  return { startId, endId: allocatedEndId };
}

// ==========================================
// ENTRY LOGS (TELEMETRY)
// ==========================================

export async function createEntryLog(data) {
  const db = await getMongoDb();
  if (!db) throw new Error("MongoDB connection unavailable");

  const { startId } = await allocateSafeIntegerId(db, ENTRY_LOGS_COLLECTION, 1);
  const doc = {
    id: startId,
    siteId: Number(data.siteId),
    type: String(data.type), // "ENTRY" or "EXIT"
    source: String(data.source || "SIMULATED"), // "SIMULATED", "SCAN", "WALK_IN", "MANUAL", "STAFF_CLEARANCE"
    gate: data.gate || null,
    timestamp: data.timestamp ? new Date(data.timestamp) : new Date(),
  };

  await db.collection(ENTRY_LOGS_COLLECTION).insertOne(doc);
  return doc;
}

export async function createManyEntryLogs(records) {
  if (!Array.isArray(records) || records.length === 0) return [];

  const db = await getMongoDb();
  if (!db) throw new Error("MongoDB connection unavailable");

  const { startId } = await allocateSafeIntegerId(db, ENTRY_LOGS_COLLECTION, records.length);
  const docs = records.map((r, idx) => ({
    id: startId + idx,
    siteId: Number(r.siteId),
    type: String(r.type),
    source: String(r.source || "SIMULATED"),
    gate: r.gate || null,
    timestamp: r.timestamp ? new Date(r.timestamp) : new Date(),
  }));

  await db.collection(ENTRY_LOGS_COLLECTION).insertMany(docs, { ordered: false });
  return docs;
}

export async function countEntryLogs(filter = {}) {
  const db = await getMongoDb();
  if (!db) throw new Error("MongoDB connection unavailable");

  return await db.collection(ENTRY_LOGS_COLLECTION).countDocuments(filter);
}

export async function getLatestVerifiedEntryLog(siteId, todayStart) {
  const db = await getMongoDb();
  if (!db) throw new Error("MongoDB connection unavailable");

  const query = {
    siteId: Number(siteId),
    source: { $ne: "SIMULATED" },
  };
  if (todayStart) {
    query.timestamp = { $gte: new Date(todayStart) };
  }

  return await db
    .collection(ENTRY_LOGS_COLLECTION)
    .find(query)
    .sort({ timestamp: -1 })
    .limit(1)
    .next();
}

export async function getRecentEntryLogs(filter = {}, limit = 100) {
  const db = await getMongoDb();
  if (!db) throw new Error("MongoDB connection unavailable");

  return await db
    .collection(ENTRY_LOGS_COLLECTION)
    .find(filter)
    .sort({ timestamp: -1 })
    .limit(limit)
    .toArray();
}

// ==========================================
// CROWD HISTORY (PREDICTION & STATISTICAL)
// ==========================================

export async function getCrowdHistoryBySiteAndDate(siteId, date) {
  const db = await getMongoDb();
  if (!db) throw new Error("MongoDB connection unavailable");

  return await db
    .collection(CROWD_HISTORY_COLLECTION)
    .find({ siteId: Number(siteId), date: String(date) })
    .sort({ hour: 1 })
    .toArray();
}

export async function getCrowdHistoryBySiteAndDayOfWeek(siteId, dayOfWeek) {
  const db = await getMongoDb();
  if (!db) throw new Error("MongoDB connection unavailable");

  return await db
    .collection(CROWD_HISTORY_COLLECTION)
    .find(
      { siteId: Number(siteId), dayOfWeek: Number(dayOfWeek) },
      {
        projection: {
          hour: 1,
          occupancyPercent: 1,
          occupancy: 1,
          temperature: 1,
          rain: 1,
        },
      }
    )
    .toArray();
}

export async function getChronologicalCrowdHistory(limit = 4000) {
  const db = await getMongoDb();
  if (!db) throw new Error("MongoDB connection unavailable");

  return await db
    .collection(CROWD_HISTORY_COLLECTION)
    .find(
      {},
      {
        projection: {
          siteId: 1,
          date: 1,
          hour: 1,
          dayOfWeek: 1,
          isWeekend: 1,
          isHoliday: 1,
          temperature: 1,
          rain: 1,
          occupancyPercent: 1,
        },
      }
    )
    .sort({ date: 1, hour: 1 })
    .limit(limit)
    .toArray();
}

export async function countCrowdHistory(filter = {}) {
  const db = await getMongoDb();
  if (!db) throw new Error("MongoDB connection unavailable");

  return await db.collection(CROWD_HISTORY_COLLECTION).countDocuments(filter);
}
