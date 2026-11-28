// backend/src/config/index.js
// Centralized configuration module for HeritageSmart backend services

const path = require("path");

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("Configuration error: JWT_SECRET environment variable is required in production.");
    }
  }
  return secret || "";
}

function getQrSecret() {
  const isProd = process.env.NODE_ENV === "production";
  if (isProd) {
    if (!process.env.QR_SECRET) {
      throw new Error("Configuration error: QR_SECRET environment variable is required in production.");
    }
    return process.env.QR_SECRET;
  }
  return process.env.QR_SECRET || process.env.JWT_SECRET || "";
}

function getGeminiApiKeys() {
  const rawKeys = [
    process.env.GEMINI_API_KEY_1,
    process.env.GEMINI_API_KEY_2,
    process.env.GEMINI_API_KEY_3,
    process.env.GEMINI_API_KEY,
  ];
  const validKeys = [];
  const seen = new Set();
  for (const k of rawKeys) {
    if (k && typeof k === "string") {
      const trimmed = k.trim();
      if (trimmed.length > 10 && !seen.has(trimmed)) {
        seen.add(trimmed);
        validKeys.push(trimmed);
      }
    }
  }
  return validKeys;
}

function getMongoConfig() {
  const uri = (process.env.MONGODB_URI || "").trim();
  const dbName = (process.env.MONGODB_DB_NAME || "heritagesmart").trim();
  return {
    uri,
    dbName,
    isConfigured: Boolean(uri && uri.startsWith("mongodb")),
  };
}

module.exports = {
  port: parseInt(process.env.PORT || "3000", 10),
  env: process.env.NODE_ENV || "development",
  mongodbUri: (process.env.MONGODB_URI || "").trim(),
  mongodbDbName: (process.env.MONGODB_DB_NAME || "heritagesmart").trim(),
  mongodb: getMongoConfig(),
  jwtSecret: getJwtSecret(),
  qrSecret: getQrSecret(),
  geminiApiKey: getGeminiApiKeys()[0] || "",
  geminiApiKeys: getGeminiApiKeys(),
  appUrl: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
};
