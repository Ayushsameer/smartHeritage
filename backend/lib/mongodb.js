// backend/lib/mongodb.js
// HERITAGESMART — CENTRALIZED MONGODB CONNECTION MANAGER (PHASE 1 FOUNDATION)
// Singleton connection pool manager using official MongoDB Node.js driver.
// Provides safe lifecycle management, connection status reporting, and resilient failover.

let MongoClient = null;
try {
  MongoClient = require("mongodb").MongoClient;
} catch (e) {
  // Gracefully captured: Driver package ('mongodb') not yet installed in node_modules
}

const MONGO_CONNECTION_STATES = Object.freeze({
  CONNECTED: "CONNECTED",
  DISCONNECTED: "DISCONNECTED",
  CONFIGURATION_MISSING: "CONFIGURATION_MISSING",
  DRIVER_MISSING: "DRIVER_MISSING",
  CONNECTION_FAILED: "CONNECTION_FAILED",
});

let cachedClient = null;
let cachedDb = null;
let clientPromise = null;
let currentStatus = MONGO_CONNECTION_STATES.DISCONNECTED;
let lastError = null;

/**
 * Returns sanitized connection configuration from environment variables.
 * Never exposes credentials or full URI.
 */
function getMongoConfig() {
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
function extractSafeClusterHost(rawUri) {
  const target = rawUri || getMongoConfig().uri;
  if (!target) return "NONE";
  try {
    const match = target.match(/^mongodb(?:\+srv)?:\/\/(?:[^@]+@)?([^/?]+)/);
    return match ? match[1] : "UNKNOWN_CLUSTER";
  } catch {
    return "UNKNOWN_CLUSTER";
  }
}

/**
 * Checks whether MongoDB URI is defined in environment variables.
 */
function isMongoConfigured() {
  return getMongoConfig().isConfigured;
}

/**
 * Returns safe error message from the most recent connection attempt.
 */
function getMongoLastError() {
  return lastError ? lastError.message : null;
}

/**
 * Returns safe connection status object without exposing sensitive connection credentials.
 */
function getMongoConnectionStatus() {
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
async function getMongoClient() {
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

        // In development environments, preserve connection across HMR module reloads
        if (process.env.NODE_ENV !== "production") {
          global._backendMongoClient = connectedClient;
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
 * Returns an active Db instance for the specified (or default) database name.
 * Returns null safely if MongoDB is unconfigured or unavailable.
 */
async function getMongoDb(customDbName) {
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
    return db;
  } catch (err) {
    currentStatus = MONGO_CONNECTION_STATES.CONNECTION_FAILED;
    lastError = err;
    console.error(`[MongoDB Atlas] Database resolution error for '${targetDbName}': ${err.message}`);
    return null;
  }
}

/**
 * Returns a typed MongoDB collection from the active database.
 * Returns null safely if database connection is unavailable.
 */
async function getCollection(collectionName, customDbName) {
  const db = await getMongoDb(customDbName);
  if (!db) return null;
  return db.collection(collectionName);
}

/**
 * Gracefully closes the active MongoDB connection pool.
 * Useful for test runners, clean process shutdowns, and seeders.
 */
async function closeMongoConnection() {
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
      if (global._backendMongoClient) {
        delete global._backendMongoClient;
      }
    }
  }
}

// Preserve existing instance if already connected in Node global scope
if (process.env.NODE_ENV !== "production" && global._backendMongoClient) {
  cachedClient = global._backendMongoClient;
  currentStatus = MONGO_CONNECTION_STATES.CONNECTED;
}

module.exports = {
  MONGO_CONNECTION_STATES,
  isMongoConfigured,
  getMongoConnectionStatus,
  getMongoClient,
  getMongoDb,
  getCollection,
  closeMongoConnection,
  getMongoLastError,
  extractSafeClusterHost,
};
