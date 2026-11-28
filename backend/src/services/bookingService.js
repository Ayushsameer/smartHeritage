// backend/src/services/bookingService.js
// HERITAGESMART — TICKETING & BOOKINGS DATA ACCESS LAYER (PHASE 3 MONGODB MIGRATION)
// 100% MongoDB Atlas persistence for Bookings, TimeSlots, TicketTypes, and ScanLogs.
// Zero SQLite fallbacks, zero dual-writes. Pure MongoDB single source of truth.

const { getMongoDb, isMongoConfigured, getMongoLastError } = require("../../lib/mongodb");
const { getDestinationById } = require("./destinationService");

const BOOKINGS_COLLECTION = "bookings";
const SLOTS_COLLECTION = "time_slots";
const TICKETS_COLLECTION = "ticket_types";
const SCANLOGS_COLLECTION = "scan_logs";
const MAX_SIGNED_32BIT_INT = 2147483647;

/**
 * Allocates a unique, strictly positive 32-bit integer ID from MongoDB 'counters' collection.
 */
async function allocateSafeIntegerId(db, entityName) {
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

// ==========================================
// TIME SLOTS
// ==========================================

async function getSlotsBySiteAndDate(siteId, date) {
  const db = await getMongoDb();
  if (!db) throw new Error("MongoDB connection unavailable");

  return await db
    .collection(SLOTS_COLLECTION)
    .find({ siteId: Number(siteId), date: String(date) })
    .sort({ startTime: 1 })
    .toArray();
}

async function getAllSlots(filter = {}) {
  const db = await getMongoDb();
  if (!db) throw new Error("MongoDB connection unavailable");

  return await db.collection(SLOTS_COLLECTION).find(filter).toArray();
}

async function getSlotById(slotId) {
  const db = await getMongoDb();
  if (!db) throw new Error("MongoDB connection unavailable");

  return await db.collection(SLOTS_COLLECTION).findOne({ id: Number(slotId) });
}

async function createTimeSlot(data) {
  const db = await getMongoDb();
  if (!db) throw new Error("MongoDB connection unavailable");

  const slotId = await allocateSafeIntegerId(db, SLOTS_COLLECTION);
  const doc = {
    id: slotId,
    siteId: Number(data.siteId),
    date: String(data.date),
    startTime: String(data.startTime),
    endTime: String(data.endTime),
    capacity: Number(data.capacity) || 500,
    booked: Number(data.booked) || 0,
    checkedIn: Number(data.checkedIn) || 0,
  };

  await db.collection(SLOTS_COLLECTION).updateOne(
    { siteId: doc.siteId, date: doc.date, startTime: doc.startTime },
    { $setOnInsert: doc },
    { upsert: true }
  );

  return doc;
}

async function autoInitializeDefaultSlots(site, targetDate) {
  const db = await getMongoDb();
  if (!db) throw new Error("MongoDB connection unavailable");

  const existing = await getSlotsBySiteAndDate(site.id, targetDate);
  if (existing.length > 0) return existing;

  const maxCap = site.maxCapacity || 3000;
  const defaultTemplates = [
    { startTime: "06:00 AM", endTime: "08:00 AM", capacity: Math.round(maxCap * 0.25) },
    { startTime: "08:00 AM", endTime: "10:00 AM", capacity: Math.round(maxCap * 0.35) },
    { startTime: "10:00 AM", endTime: "12:00 PM", capacity: Math.round(maxCap * 0.45) },
    { startTime: "12:00 PM", endTime: "02:00 PM", capacity: Math.round(maxCap * 0.40) },
    { startTime: "02:00 PM", endTime: "04:00 PM", capacity: Math.round(maxCap * 0.35) },
    { startTime: "04:00 PM", endTime: "06:00 PM", capacity: Math.round(maxCap * 0.30) },
  ];

  for (const tmpl of defaultTemplates) {
    try {
      await createTimeSlot({
        siteId: site.id,
        date: targetDate,
        startTime: tmpl.startTime,
        endTime: tmpl.endTime,
        capacity: tmpl.capacity,
        booked: 0,
        checkedIn: 0,
      });
    } catch (e) {
      // Safely ignore duplicate slot errors
    }
  }

  return await getSlotsBySiteAndDate(site.id, targetDate);
}

async function incrementSlotBooked(slotId, quantity, capacity) {
  const db = await getMongoDb();
  if (!db) throw new Error("MongoDB connection unavailable");

  const result = await db.collection(SLOTS_COLLECTION).updateOne(
    {
      id: Number(slotId),
      booked: { $lte: capacity - quantity },
    },
    { $inc: { booked: quantity } }
  );

  if (result.matchedCount === 0) {
    throw new Error("Slot full or insufficient capacity! Remaining seats were claimed.");
  }

  return true;
}

async function decrementSlotBooked(slotId, quantity) {
  const db = await getMongoDb();
  if (!db) throw new Error("MongoDB connection unavailable");

  await db.collection(SLOTS_COLLECTION).updateOne(
    { id: Number(slotId) },
    { $inc: { booked: -Math.max(0, quantity) } }
  );
}

async function incrementSlotCheckedIn(slotId, quantity = 1) {
  const db = await getMongoDb();
  if (!db) throw new Error("MongoDB connection unavailable");

  await db.collection(SLOTS_COLLECTION).updateOne(
    { id: Number(slotId) },
    { $inc: { checkedIn: quantity } }
  );
}

// ==========================================
// TICKET TYPES
// ==========================================

async function getTicketTypesBySite(siteId) {
  const db = await getMongoDb();
  if (!db) throw new Error("MongoDB connection unavailable");

  return await db
    .collection(TICKETS_COLLECTION)
    .find({ siteId: Number(siteId) })
    .toArray();
}

async function getTicketTypesByIds(ids, siteId) {
  const db = await getMongoDb();
  if (!db) throw new Error("MongoDB connection unavailable");

  const query = { id: { $in: ids.map(Number) } };
  if (siteId) query.siteId = Number(siteId);

  return await db.collection(TICKETS_COLLECTION).find(query).toArray();
}

// ==========================================
// BOOKINGS
// ==========================================

async function getBookingsByUser(userId) {
  const db = await getMongoDb();
  if (!db) throw new Error("MongoDB connection unavailable");

  return await db
    .collection(BOOKINGS_COLLECTION)
    .find({ userId: Number(userId) })
    .sort({ createdAt: -1 })
    .toArray();
}

async function getAllBookings(filter = {}, options = {}) {
  const db = await getMongoDb();
  if (!db) throw new Error("MongoDB connection unavailable");

  let cursor = db.collection(BOOKINGS_COLLECTION).find(filter).sort({ createdAt: -1 });
  if (options.limit || options.take) {
    cursor = cursor.limit(options.limit || options.take);
  }
  return await cursor.toArray();
}

async function aggregateBookingRevenue() {
  const db = await getMongoDb();
  if (!db) throw new Error("MongoDB connection unavailable");

  const result = await db.collection(BOOKINGS_COLLECTION).aggregate([
    { $group: { _id: null, totalRevenue: { $sum: "$totalAmount" } } }
  ]).toArray();

  return result[0]?.totalRevenue || 0;
}

async function hasUsedBooking(userId, siteId) {
  const db = await getMongoDb();
  if (!db) throw new Error("MongoDB connection unavailable");

  const booking = await db.collection(BOOKINGS_COLLECTION).findOne({
    userId: Number(userId),
    siteId: Number(siteId),
    status: "USED",
  });
  return !!booking;
}

async function getLatestUsedBooking(userId, siteId) {
  const db = await getMongoDb();
  if (!db) throw new Error("MongoDB connection unavailable");

  return await db.collection(BOOKINGS_COLLECTION).findOne(
    {
      userId: Number(userId),
      siteId: Number(siteId),
      status: "USED",
    },
    { sort: { checkedInAt: -1 } }
  );
}

async function getBookingById(bookingId) {
  const db = await getMongoDb();
  if (!db) throw new Error("MongoDB connection unavailable");

  return await db.collection(BOOKINGS_COLLECTION).findOne({ id: Number(bookingId) });
}

async function getBookingByCode(bookingCode) {
  const db = await getMongoDb();
  if (!db) throw new Error("MongoDB connection unavailable");

  return await db.collection(BOOKINGS_COLLECTION).findOne({ bookingCode: String(bookingCode).trim() });
}

async function createBooking(data) {
  const db = await getMongoDb();
  if (!db) throw new Error("MongoDB connection unavailable");

  const bookingId = await allocateSafeIntegerId(db, BOOKINGS_COLLECTION);
  const doc = {
    id: bookingId,
    userId: Number(data.userId),
    siteId: Number(data.siteId),
    slotId: Number(data.slotId),
    bookingCode: String(data.bookingCode),
    qrToken: data.qrToken || null,
    totalAmount: Number(data.totalAmount) || 0,
    status: data.status || "CONFIRMED",
    checkedInAt: data.checkedInAt ? new Date(data.checkedInAt) : null,
    checkedInById: data.checkedInById ? Number(data.checkedInById) : null,
    createdAt: data.createdAt ? new Date(data.createdAt) : new Date(),
    items: Array.isArray(data.items) ? data.items : [],
    site: data.site || null,
    slot: data.slot || null,
    user: data.user || null,
  };

  await db.collection(BOOKINGS_COLLECTION).insertOne(doc);
  return doc;
}

async function updateBookingStatus(bookingId, status, meta = {}) {
  const db = await getMongoDb();
  if (!db) throw new Error("MongoDB connection unavailable");

  const updates = { status };
  if (meta.checkedInAt) updates.checkedInAt = new Date(meta.checkedInAt);
  if (meta.checkedInById) updates.checkedInById = Number(meta.checkedInById);

  await db.collection(BOOKINGS_COLLECTION).updateOne(
    { id: Number(bookingId) },
    { $set: updates }
  );

  return await getBookingById(bookingId);
}

async function countBookings(filter = {}) {
  const db = await getMongoDb();
  if (!db) throw new Error("MongoDB connection unavailable");

  return await db.collection(BOOKINGS_COLLECTION).countDocuments(filter);
}

// ==========================================
// SCAN LOGS
// ==========================================

async function createScanLog(data) {
  const db = await getMongoDb();
  if (!db) throw new Error("MongoDB connection unavailable");

  const logId = await allocateSafeIntegerId(db, SCANLOGS_COLLECTION);
  const doc = {
    id: logId,
    bookingId: data.bookingId ? Number(data.bookingId) : null,
    volunteerId: Number(data.volunteerId),
    siteId: Number(data.siteId),
    result: String(data.result),
    message: String(data.message),
    timestamp: data.timestamp ? new Date(data.timestamp) : new Date(),
    site: data.site || null,
    volunteer: data.volunteer || null,
    booking: data.booking || null,
  };

  await db.collection(SCANLOGS_COLLECTION).insertOne(doc);
  return doc;
}

async function getRecentScanLogs(filter = {}, limit = 100) {
  const db = await getMongoDb();
  if (!db) throw new Error("MongoDB connection unavailable");

  return await db
    .collection(SCANLOGS_COLLECTION)
    .find(filter)
    .sort({ timestamp: -1 })
    .limit(limit)
    .toArray();
}

async function countScanLogs(filter = {}) {
  const db = await getMongoDb();
  if (!db) throw new Error("MongoDB connection unavailable");

  return await db.collection(SCANLOGS_COLLECTION).countDocuments(filter);
}

module.exports = {
  // TimeSlots
  getAllSlots,
  getSlotsBySiteAndDate,
  getSlotById,
  createTimeSlot,
  autoInitializeDefaultSlots,
  incrementSlotBooked,
  decrementSlotBooked,
  incrementSlotCheckedIn,

  // TicketTypes
  getTicketTypesBySite,
  getTicketTypesByIds,

  // Bookings
  getBookingsByUser,
  getAllBookings,
  getBookingById,
  getBookingByCode,
  createBooking,
  updateBookingStatus,
  countBookings,
  aggregateBookingRevenue,
  hasUsedBooking,
  getLatestUsedBooking,

  // ScanLogs
  createScanLog,
  getRecentScanLogs,
  countScanLogs,

  // ID Allocation
  allocateSafeIntegerId,
};
