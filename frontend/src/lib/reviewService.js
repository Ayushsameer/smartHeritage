// frontend/src/lib/reviewService.js
// HERITAGESMART — VERIFIED TOURIST REVIEWS DATA ACCESS LAYER (PHASE 5 MONGODB MIGRATION)
// 100% MongoDB Atlas persistence for Reviews with ESM exports for Next.js.
// Zero SQLite fallbacks, zero dual-writes. Pure MongoDB single source of truth.

import { getMongoDb } from "./mongodb.js";
import { getUserById } from "./userService.js";
import { getDestinationById } from "./destinationService.js";

const REVIEWS_COLLECTION = "reviews";
const MAX_SIGNED_32BIT_INT = 2147483647;

/**
 * Allocates a unique, strictly positive 32-bit integer ID from MongoDB 'counters' collection.
 */
export async function allocateSafeIntegerId(db, entityName) {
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

  // Guard against counter starting below highest existing document in collection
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

export async function createReview(data) {
  const db = await getMongoDb();
  if (!db) throw new Error("MongoDB connection unavailable");

  const reviewId = await allocateSafeIntegerId(db, REVIEWS_COLLECTION);

  // Look up user name if not provided
  let userName = data.user?.name;
  if (!userName && data.userId) {
    const u = await getUserById(data.userId);
    if (u) userName = u.name;
  }

  // Look up destination if not provided
  let siteInfo = data.site;
  if (!siteInfo && data.siteId) {
    const s = await getDestinationById(data.siteId);
    if (s) siteInfo = { id: s.id, name: s.name, slug: s.slug };
  }

  const doc = {
    id: reviewId,
    userId: Number(data.userId),
    siteId: Number(data.siteId),
    bookingId: data.bookingId ? Number(data.bookingId) : null,
    cleanliness: Math.max(1, Math.min(5, Number(data.cleanliness) || 5)),
    crowdManagement: Math.max(1, Math.min(5, Number(data.crowdManagement) || 5)),
    facilities: Math.max(1, Math.min(5, Number(data.facilities) || 5)),
    overall: Math.max(1, Math.min(5, Number(data.overall) || 5)),
    comment: String(data.comment || "").trim(),
    isVerified: Boolean(data.isVerified ?? true),
    createdAt: data.createdAt ? new Date(data.createdAt) : new Date(),
    user: {
      id: Number(data.userId),
      name: userName || "Visitor",
    },
    site: siteInfo || null,
  };

  await db.collection(REVIEWS_COLLECTION).insertOne(doc);
  return doc;
}

export async function getReviewsBySite(siteId) {
  const db = await getMongoDb();
  if (!db) throw new Error("MongoDB connection unavailable");

  return await db
    .collection(REVIEWS_COLLECTION)
    .find({ siteId: Number(siteId) })
    .sort({ createdAt: -1 })
    .toArray();
}

export async function getReviewByBooking(bookingId) {
  if (!bookingId) return null;
  const db = await getMongoDb();
  if (!db) throw new Error("MongoDB connection unavailable");

  return await db.collection(REVIEWS_COLLECTION).findOne({ bookingId: Number(bookingId) });
}

export async function getReviewSummary(siteId) {
  const reviews = await getReviewsBySite(siteId);
  const count = reviews.length;

  let avgCleanliness = 0;
  let avgCrowdManagement = 0;
  let avgFacilities = 0;
  let avgOverall = 0;

  if (count > 0) {
    const sums = reviews.reduce(
      (acc, r) => ({
        cleanliness: acc.cleanliness + (Number(r.cleanliness) || 5),
        crowdManagement: acc.crowdManagement + (Number(r.crowdManagement) || 5),
        facilities: acc.facilities + (Number(r.facilities) || 5),
        overall: acc.overall + (Number(r.overall) || 5),
      }),
      { cleanliness: 0, crowdManagement: 0, facilities: 0, overall: 0 }
    );

    avgCleanliness = Math.round((sums.cleanliness / count) * 10) / 10;
    avgCrowdManagement = Math.round((sums.crowdManagement / count) * 10) / 10;
    avgFacilities = Math.round((sums.facilities / count) * 10) / 10;
    avgOverall = Math.round((sums.overall / count) * 10) / 10;
  }

  return {
    totalReviews: count,
    avgOverall: avgOverall || 4.8,
    avgCleanliness: avgCleanliness || 4.9,
    avgCrowdManagement: avgCrowdManagement || 4.6,
    avgFacilities: avgFacilities || 4.7,
  };
}

export async function countReviews(filter = {}) {
  const db = await getMongoDb();
  if (!db) throw new Error("MongoDB connection unavailable");

  return await db.collection(REVIEWS_COLLECTION).countDocuments(filter);
}
