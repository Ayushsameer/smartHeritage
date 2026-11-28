// frontend/src/lib/mongodb.js
// HERITAGESMART — MONGODB ATLAS DATA PERSISTENCE & CONNECTION MANAGER (PHASE 1)
// Connects to MongoDB Atlas cluster for resilient, persistent storage with connection pooling.

let MongoClient = null;
try {
  MongoClient = require("mongodb").MongoClient;
} catch (e) {
  // Gracefully captured: Driver package ('mongodb') not yet installed in node_modules
}

export const MONGO_CONNECTION_STATES = Object.freeze({
  CONNECTED: "CONNECTED",
  DISCONNECTED: "DISCONNECTED",
  CONFIGURATION_MISSING: "CONFIGURATION_MISSING",
  DRIVER_MISSING: "DRIVER_MISSING",
  CONNECTION_FAILED: "CONNECTION_FAILED",
});

/**
 * Dynamically resolves connection settings from the active process environment.
 * Evaluates at runtime to ensure environment changes are immediately reflected.
 */
export function getMongoConfig() {
  const uri = (process.env.MONGODB_URI || "").trim();
  const dbName = (process.env.MONGODB_DB_NAME || "heritagesmart").trim();
  const isConfigured = Boolean(
    uri && (uri.startsWith("mongodb://") || uri.startsWith("mongodb+srv://"))
  );

  return {
    uri,
    dbName,
    isConfigured,
  };
}

/**
 * Safely extracts host/cluster identifier from connection URI without exposing credentials.
 */
export function extractSafeClusterHost(rawUri) {
  const target = rawUri || getMongoConfig().uri;
  if (!target) return "NONE";
  try {
    const match = target.match(/^mongodb(?:\+srv)?:\/\/(?:[^@]+@)?([^/?]+)/);
    return match ? match[1] : "UNKNOWN_CLUSTER";
  } catch {
    return "UNKNOWN_CLUSTER";
  }
}

let cachedClient = globalThis._mongoClient || null;
let cachedDb = globalThis._mongoDb || null;
let clientPromise = null;
let currentStatus = MONGO_CONNECTION_STATES.DISCONNECTED;
let lastError = null;

/**
 * Checks whether MongoDB URI is defined and valid in the active environment.
 */
export function isMongoConfigured() {
  return getMongoConfig().isConfigured;
}

/**
 * Returns safe error message from the most recent connection attempt.
 */
export function getMongoLastError() {
  return lastError ? lastError.message : null;
}

/**
 * Returns safe connection status object without exposing sensitive connection credentials.
 */
export function getMongoConnectionStatus() {
  const config = getMongoConfig();

  if (!config.isConfigured) {
    return {
      status: MONGO_CONNECTION_STATES.CONFIGURATION_MISSING,
      isConfigured: false,
      driverAvailable: Boolean(MongoClient),
      dbName: config.dbName,
      clusterHost: "NONE",
      message: "MONGODB_URI environment variable is missing or does not start with mongodb:// or mongodb+srv://.",
    };
  }

  if (!MongoClient) {
    return {
      status: MONGO_CONNECTION_STATES.DRIVER_MISSING,
      isConfigured: true,
      driverAvailable: false,
      dbName: config.dbName,
      clusterHost: extractSafeClusterHost(config.uri),
      message: "Official 'mongodb' driver package is not loaded in Node.js runtime.",
    };
  }

  return {
    status: currentStatus,
    isConfigured: true,
    driverAvailable: true,
    dbName: config.dbName,
    clusterHost: extractSafeClusterHost(config.uri),
    hasActiveConnection: Boolean(cachedClient),
    lastError: lastError ? lastError.message : null,
  };
}

/**
 * Creates or retrieves the singleton MongoClient promise with connection pooling.
 * Reuses the same instance across invocations to prevent connection leaks.
 */
export async function getMongoClient() {
  const config = getMongoConfig();

  if (!config.isConfigured) {
    currentStatus = MONGO_CONNECTION_STATES.CONFIGURATION_MISSING;
    return null;
  }

  if (!MongoClient) {
    currentStatus = MONGO_CONNECTION_STATES.DRIVER_MISSING;
    console.error("[MongoDB Atlas] Official 'mongodb' driver package is not loaded in current process.");
    return null;
  }

  if (cachedClient) {
    currentStatus = MONGO_CONNECTION_STATES.CONNECTED;
    return cachedClient;
  }

  if (!clientPromise) {
    const clientOptions = {
      maxPoolSize: parseInt(process.env.MONGODB_MAX_POOL_SIZE || "10", 10),
      minPoolSize: parseInt(process.env.MONGODB_MIN_POOL_SIZE || "2", 10),
      connectTimeoutMS: 5000,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    };

    const safeHost = extractSafeClusterHost(config.uri);
    const client = new MongoClient(config.uri, clientOptions);

    clientPromise = client
      .connect()
      .then((connectedClient) => {
        cachedClient = connectedClient;
        currentStatus = MONGO_CONNECTION_STATES.CONNECTED;
        lastError = null;

        if (process.env.NODE_ENV !== "production") {
          globalThis._mongoClient = connectedClient;
        }

        console.info(`[MongoDB Atlas] Successfully connected to cluster '${safeHost}' (db: '${config.dbName}').`);
        return connectedClient;
      })
      .catch((err) => {
        clientPromise = null;
        cachedClient = null;
        cachedDb = null;
        currentStatus = MONGO_CONNECTION_STATES.CONNECTION_FAILED;
        lastError = err;
        console.error(`[MongoDB Atlas] Connection to cluster '${safeHost}' failed: ${err.message}`);
        return null;
      });
  }

  return clientPromise;
}

/**
 * Connect to MongoDB Atlas database
 * Returns active Db instance or null if unavailable
 */
export async function getMongoDb(customDbName) {
  const config = getMongoConfig();
  const targetDbName = customDbName || config.dbName;

  if (cachedDb && cachedClient && cachedDb.databaseName === targetDbName) {
    return cachedDb;
  }

  try {
    const client = await getMongoClient();
    if (!client) return null;

    const db = client.db(targetDbName);
    cachedDb = db;
    if (process.env.NODE_ENV !== "production") {
      globalThis._mongoDb = db;
    }
    return db;
  } catch (err) {
    currentStatus = MONGO_CONNECTION_STATES.CONNECTION_FAILED;
    lastError = err;
    console.error(`[MongoDB Atlas] Database resolution error for '${targetDbName}': ${err.message}`);
    return null;
  }
}

/**
 * Helper to get a typed MongoDB collection
 */
export async function getMongoCollection(collectionName, customDbName) {
  const db = await getMongoDb(customDbName);
  if (!db) return null;
  return db.collection(collectionName);
}

/**
 * Standard alias for getMongoCollection
 */
export async function getCollection(collectionName, customDbName) {
  return getMongoCollection(collectionName, customDbName);
}

/**
 * Gracefully closes the active MongoDB connection pool.
 */
export async function closeMongoConnection() {
  if (cachedClient) {
    try {
      await cachedClient.close();
    } catch (err) {
      console.warn("[MongoDB Atlas] Error closing connection:", err.message);
    } finally {
      cachedClient = null;
      cachedDb = null;
      clientPromise = null;
      currentStatus = MONGO_CONNECTION_STATES.DISCONNECTED;
      if (globalThis._mongoClient) delete globalThis._mongoClient;
      if (globalThis._mongoDb) delete globalThis._mongoDb;
    }
  }
}

// ==========================================
// 1. CHAT CONVERSATIONS MONGODB PERSISTENCE
// ==========================================

export async function mongoSaveConversation(conv) {
  try {
    const db = await getMongoDb();
    if (!db) return false;

    const collection = db.collection("chat_conversations");
    await collection.updateOne(
      { id: conv.id },
      {
        $set: {
          id: conv.id,
          userId: conv.userId,
          title: conv.title,
          state: conv.state || null,
          relatedSiteId: conv.relatedSiteId || null,
          relatedBookingRef: conv.relatedBookingRef || null,
          bookingStatus: conv.bookingStatus || "IN_PROGRESS",
          updatedAt: new Date(conv.updatedAt || Date.now()),
        },
        $setOnInsert: {
          createdAt: new Date(conv.createdAt || Date.now()),
        },
      },
      { upsert: true }
    );
    return true;
  } catch (err) {
    console.warn("[MongoDB] mongoSaveConversation error:", err.message);
    return false;
  }
}

export async function mongoSaveMessage(msg) {
  try {
    const db = await getMongoDb();
    if (!db) return false;

    const collection = db.collection("chat_messages");
    await collection.insertOne({
      id: msg.id,
      conversationId: msg.conversationId,
      sender: msg.sender,
      text: msg.text,
      widgets: msg.widgets || null,
      quickReplies: msg.quickReplies || null,
      timestamp: new Date(msg.timestamp || Date.now()),
    });
    return true;
  } catch (err) {
    console.warn("[MongoDB] mongoSaveMessage error:", err.message);
    return false;
  }
}

export async function mongoGetConversations(userId, limit = 30, offset = 0, search = "") {
  try {
    const db = await getMongoDb();
    if (!db) return null;

    const collection = db.collection("chat_conversations");
    const filter = { userId };
    if (search && search.trim()) {
      filter.title = { $regex: search.trim(), $options: "i" };
    }

    const convs = await collection
      .find(filter)
      .sort({ updatedAt: -1 })
      .skip(offset)
      .limit(limit)
      .toArray();

    return convs.map((c) => ({
      id: c.id,
      userId: c.userId,
      title: c.title,
      relatedSiteId: c.relatedSiteId,
      relatedBookingRef: c.relatedBookingRef,
      bookingStatus: c.bookingStatus || "IN_PROGRESS",
      createdAt: c.createdAt,
      updatedAt: c.updatedAt,
    }));
  } catch (err) {
    console.warn("[MongoDB] mongoGetConversations error:", err.message);
    return null;
  }
}

export async function mongoGetConversationById(conversationId, userId) {
  try {
    const db = await getMongoDb();
    if (!db) return null;

    const convCol = db.collection("chat_conversations");
    const conv = await convCol.findOne({ id: conversationId, userId });
    if (!conv) return null;

    const msgCol = db.collection("chat_messages");
    const messages = await msgCol
      .find({ conversationId })
      .sort({ timestamp: 1 })
      .toArray();

    return {
      id: conv.id,
      userId: conv.userId,
      title: conv.title,
      state: conv.state,
      relatedSiteId: conv.relatedSiteId,
      relatedBookingRef: conv.relatedBookingRef,
      bookingStatus: conv.bookingStatus,
      createdAt: conv.createdAt,
      updatedAt: conv.updatedAt,
      messages: messages.map((m) => ({
        id: m.id,
        sender: m.sender,
        text: m.text,
        widgets: m.widgets,
        quickReplies: m.quickReplies,
        timestamp: m.timestamp,
      })),
    };
  } catch (err) {
    console.warn("[MongoDB] mongoGetConversationById error:", err.message);
    return null;
  }
}

export async function mongoDeleteConversation(conversationId, userId) {
  try {
    const db = await getMongoDb();
    if (!db) return false;

    await db.collection("chat_messages").deleteMany({ conversationId });
    await db.collection("chat_conversations").deleteOne({ id: conversationId, userId });
    return true;
  } catch (err) {
    console.warn("[MongoDB] mongoDeleteConversation error:", err.message);
    return false;
  }
}

// ==========================================
// 2. SAVED SITES MONGODB PERSISTENCE
// ==========================================

export async function mongoSaveUserSite(userId, slug) {
  try {
    const db = await getMongoDb();
    if (!db) return false;

    const collection = db.collection("saved_sites");
    await collection.updateOne(
      { userId, slug },
      {
        $set: { userId, slug, savedAt: new Date() },
      },
      { upsert: true }
    );
    return true;
  } catch (err) {
    console.warn("[MongoDB] mongoSaveUserSite error:", err.message);
    return false;
  }
}

export async function mongoRemoveUserSite(userId, slug) {
  try {
    const db = await getMongoDb();
    if (!db) return false;

    await db.collection("saved_sites").deleteOne({ userId, slug });
    return true;
  } catch (err) {
    console.warn("[MongoDB] mongoRemoveUserSite error:", err.message);
    return false;
  }
}

export async function mongoGetUserSites(userId) {
  try {
    const db = await getMongoDb();
    if (!db) return null;

    const records = await db
      .collection("saved_sites")
      .find({ userId })
      .sort({ savedAt: -1 })
      .toArray();

    return records.map((r) => r.slug);
  } catch (err) {
    console.warn("[MongoDB] mongoGetUserSites error:", err.message);
    return null;
  }
}
