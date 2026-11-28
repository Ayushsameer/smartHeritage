// backend/src/services/savedSitesService.js
// HERITAGESMART — SAVED DESTINATIONS DATA ACCESS LAYER (PHASE 5 MONGODB MIGRATION)
// 100% MongoDB Atlas persistence for User Shortlisted & Bookmarked Sites with CommonJS exports.
// Zero SQLite fallbacks, zero dual-writes. Pure MongoDB single source of truth.

const { getMongoDb } = require("../../../backend/lib/mongodb");

const SAVED_SITES_COLLECTION = "saved_sites";

async function getUserSavedSlugs(userId) {
  if (!userId) return [];
  const db = await getMongoDb();
  if (!db) throw new Error("MongoDB connection unavailable");

  const records = await db
    .collection(SAVED_SITES_COLLECTION)
    .find({ userId: Number(userId) })
    .sort({ savedAt: -1 })
    .toArray();

  return records.map((r) => r.slug);
}

async function saveUserSite(userId, slug) {
  if (!userId || !slug) return false;
  const db = await getMongoDb();
  if (!db) throw new Error("MongoDB connection unavailable");

  const cleanSlug = String(slug).trim();
  await db.collection(SAVED_SITES_COLLECTION).updateOne(
    { userId: Number(userId), slug: cleanSlug },
    {
      $set: {
        userId: Number(userId),
        slug: cleanSlug,
        savedAt: new Date(),
      },
    },
    { upsert: true }
  );

  return true;
}

async function removeUserSite(userId, slug) {
  if (!userId || !slug) return false;
  const db = await getMongoDb();
  if (!db) throw new Error("MongoDB connection unavailable");

  const cleanSlug = String(slug).trim();
  const res = await db.collection(SAVED_SITES_COLLECTION).deleteOne({
    userId: Number(userId),
    slug: cleanSlug,
  });

  return res.deletedCount > 0;
}

async function isSiteSaved(userId, slug) {
  if (!userId || !slug) return false;
  const db = await getMongoDb();
  if (!db) throw new Error("MongoDB connection unavailable");

  const cleanSlug = String(slug).trim();
  const found = await db.collection(SAVED_SITES_COLLECTION).findOne({
    userId: Number(userId),
    slug: cleanSlug,
  });

  return !!found;
}

async function countSavedSites(filter = {}) {
  const db = await getMongoDb();
  if (!db) throw new Error("MongoDB connection unavailable");

  return await db.collection(SAVED_SITES_COLLECTION).countDocuments(filter);
}

module.exports = {
  getUserSavedSlugs,
  saveUserSite,
  removeUserSite,
  isSiteSaved,
  countSavedSites,
};
