// backend/src/services/index.js
// Backend services registry
// Encapsulates core business calculations for crowd scoring, forecasting, and gate operations

const mongodb = require("../../lib/mongodb");
const userService = require("./userService");
const destinationService = require("./destinationService");
const bookingService = require("./bookingService");
const crowdService = require("./crowdService");
const reviewService = require("./reviewService");
const savedSitesService = require("./savedSitesService");
const geminiService = require("./geminiService");

function calculateCrowdStatus(currentVisitors, safeCapacity) {
  const occupancyPercent = safeCapacity > 0 ? (currentVisitors / safeCapacity) * 100 : 0;
  let status = "LOW";
  let color = "green";

  if (occupancyPercent >= 90) {
    status = "VERY_HIGH";
    color = "red";
  } else if (occupancyPercent >= 70) {
    status = "HIGH";
    color = "orange";
  } else if (occupancyPercent >= 40) {
    status = "MODERATE";
    color = "yellow";
  }

  return { occupancyPercent: Math.round(occupancyPercent), status, color };
}

module.exports = {
  mongodb,
  getMongoDb: mongodb.getMongoDb,
  getCollection: mongodb.getCollection,
  getMongoConnectionStatus: mongodb.getMongoConnectionStatus,
  userService,
  destinationService,
  bookingService,
  crowdService,
  reviewService,
  savedSitesService,
  calculateCrowdStatus,
  geminiService,
};
