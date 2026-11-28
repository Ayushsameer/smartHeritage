// lib/liveSimulator.js
// Live Gate Entry / Exit Simulator & Dispatcher
// Proxies to single authoritative live crowd synchronization engine in liveCrowdSync.js.
// Maintains backward-compatible export of getSiteLiveStats and recordGateScan.

import { createManyEntryLogs } from "./crowdService";
import { getLiveDestinationStatus } from "./liveCrowdSync";

/**
 * Returns current simulated and verified live telemetry for a destination.
 * Directly proxies to unified liveCrowdSync engine for 100% data consistency.
 */
export async function getSiteLiveStats(siteId) {
  return await getLiveDestinationStatus(siteId);
}

/**
 * Handle manual or real physical gate scanner POST requests.
 * Records single or batch scan events.
 */
export async function recordGateScan({ siteId, type, source = "WALK_IN", gate = "Main Turnstile", count = 1 }) {
  const numericId = parseInt(siteId, 10);
  const upperType = type?.toUpperCase();

  if (!["ENTRY", "EXIT"].includes(upperType)) {
    throw new Error("Invalid gate scan type. Must be ENTRY or EXIT.");
  }

  const entriesToCreate = [];
  for (let i = 0; i < count; i++) {
    entriesToCreate.push({
      siteId: numericId,
      type: upperType,
      source: source || "WALK_IN",
      gate: gate || "Main Turnstile",
      timestamp: new Date(),
    });
  }

  await createManyEntryLogs(entriesToCreate);

  return { count, type: upperType, siteId: numericId, gate, source };
}
