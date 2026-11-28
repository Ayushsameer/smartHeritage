// frontend/src/lib/liveCrowdSync.js
// Single Authoritative Live Crowd Telemetry & Synchronization Engine
// Unifies occupancy calculation across /api/sites, /api/live/[siteId], and /sites/[slug].
// Direct proxy to unified crowdDataService for 100% data consistency.
// Data Classifications: ACTUAL | SIMULATED | HYBRID

import { getCrowdState, getAllCrowdStates, calculateOccupancy, getCrowdCategory } from "./crowdDataService.js";

/**
 * Computes destination-specific live occupancy telemetry.
 * Proxies directly to crowdDataService to ensure a single authoritative calculation pipeline.
 *
 * @param {number|string} siteId - Numeric ID or slug
 * @param {object} options - Optional flags (e.g., skipDeltaSimulation)
 */
export async function getLiveDestinationStatus(siteId, options = {}) {
  return await getCrowdState(siteId, options);
}

export { getCrowdState, getAllCrowdStates, calculateOccupancy, getCrowdCategory };
