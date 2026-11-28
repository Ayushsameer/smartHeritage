// backend/tests/test_stage1_crowd_foundation.js
// HERITAGESMART — STAGE 1: CROWD INTELLIGENCE FOUNDATION TEST SUITE
// Automated verification suite for the foundational crowd data service,
// destination-specific state, mathematical formula precision, and edge-case resilience.

const path = require("path");

const BASE_URL = process.env.TEST_APP_URL || "http://localhost:3000";

let passCount = 0;
let failCount = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`  ✅ PASS: ${message}`);
    passCount++;
  } else {
    console.error(`  ❌ FAIL: ${message}`);
    failCount++;
  }
}

async function loadService() {
  const servicePath = "file://" + path.resolve("frontend/src/lib/crowdDataService.js").replace(/\\/g, "/");
  return await import(servicePath);
}

async function runStage1Suite() {
  console.log("==================================================================");
  console.log("🚀 HERITAGESMART — STAGE 1: CROWD INTELLIGENCE FOUNDATION SUITE");
  console.log(`   Target Server: ${BASE_URL}`);
  console.log("==================================================================\n");

  const service = await loadService();

  // -------------------------------------------------------------------------
  // 1️⃣ Single Source of Truth Service Exports
  // -------------------------------------------------------------------------
  console.log("1️⃣ Verifying Single Source of Truth Service Exports...");
  assert(typeof service.getCrowdState === "function", "crowdDataService exports getCrowdState");
  assert(typeof service.getAllCrowdStates === "function", "crowdDataService exports getAllCrowdStates");
  assert(typeof service.calculateOccupancy === "function", "crowdDataService exports calculateOccupancy");
  assert(typeof service.getCrowdCategory === "function", "crowdDataService exports getCrowdCategory");
  assert(typeof service.validateCrowdState === "function", "crowdDataService exports validateCrowdState");
  assert(typeof service.CROWD_CATEGORIES === "object", "crowdDataService exports CROWD_CATEGORIES");
  assert(Boolean(service.CROWD_CATEGORIES.CLOSED && service.CROWD_CATEGORIES.LOW && service.CROWD_CATEGORIES.VERY_HIGH), "Standard crowd categories (CLOSED, LOW, MODERATE, HIGH, VERY_HIGH) defined");

  // -------------------------------------------------------------------------
  // 2️⃣ Pure Mathematical Occupancy Formula Validation
  // Formula: round((currentVisitors / capacity) * 100)
  // -------------------------------------------------------------------------
  console.log("\n2️⃣ Verifying Pure Mathematical Occupancy Formula...");
  assert(service.calculateOccupancy(2500, 5000) === 50, "calculateOccupancy(2500, 5000) === 50%");
  assert(service.calculateOccupancy(1, 3) === 33, "calculateOccupancy(1, 3) === 33% (rounds properly)");
  assert(service.calculateOccupancy(2, 3) === 67, "calculateOccupancy(2, 3) === 67% (rounds properly)");
  assert(service.calculateOccupancy(0, 5000) === 0, "calculateOccupancy(0, 5000) === 0%");
  assert(service.calculateOccupancy(5000, 5000) === 100, "calculateOccupancy(5000, 5000) === 100%");
  assert(service.calculateOccupancy(6000, 5000) === 100, "calculateOccupancy(6000, 5000) clamps to 100%");
  assert(service.calculateOccupancy(-50, 5000) === 0, "Negative visitors clamp safely to 0%");
  assert(service.calculateOccupancy(500, 0) === 0, "Zero capacity returns 0% without divide-by-zero NaN");
  assert(service.calculateOccupancy(500, -100) === 0, "Negative capacity returns 0% without exception");
  assert(service.calculateOccupancy(null, 5000) === 0, "Null visitors handled safely");
  assert(service.calculateOccupancy(undefined, 5000) === 0, "Undefined visitors handled safely");
  assert(service.calculateOccupancy(500, null) === 0, "Null capacity handled safely");

  // -------------------------------------------------------------------------
  // 3️⃣ Standardized Crowd State Contract & Validation Guard
  // -------------------------------------------------------------------------
  console.log("\n3️⃣ Verifying Standardized Crowd State Contract & Validation Guard...");
  const tajState = await service.getCrowdState("taj-mahal");
  assert(Boolean(tajState), "getCrowdState('taj-mahal') resolves valid state object");

  const validation = service.validateCrowdState(tajState);
  assert(validation.valid === true, `validateCrowdState passes on authoritative state (errors: ${validation.errors.join(", ") || "none"})`);
  assert(typeof tajState.destinationId === "number", `destinationId is numeric (ID: ${tajState.destinationId})`);
  assert(tajState.destinationSlug === "taj-mahal", "destinationSlug matches fixture");
  assert(typeof tajState.capacity === "number" && tajState.capacity > 0, `capacity is positive number (${tajState.capacity})`);
  assert(typeof tajState.currentVisitors === "number" && tajState.currentVisitors >= 0, `currentVisitors is non-negative (${tajState.currentVisitors})`);
  assert(typeof tajState.occupancyPercentage === "number" && tajState.occupancyPercentage >= 0 && tajState.occupancyPercentage <= 100, `occupancyPercentage in [0, 100] (${tajState.occupancyPercentage}%)`);
  assert(Boolean(tajState.crowdCategory && tajState.crowdCategory.key), `crowdCategory is structured object (${tajState.crowdCategory?.label})`);
  assert(["ACTUAL", "SIMULATED", "HYBRID"].includes(tajState.dataSource), `dataSource is authentic classification (${tajState.dataSource})`);
  assert(Boolean(tajState.timestamp && !isNaN(Date.parse(tajState.timestamp))), "timestamp is valid ISO date string");
  assert(Boolean(tajState.freshness && tajState.freshness.isFresh), "freshness metadata is present and active");
  assert(Array.isArray(tajState.historySeries) && tajState.historySeries.length === 30, "historySeries maintains exactly 30 cycles");

  // Validation guard edge-case rejection
  const invalidStateCheck = service.validateCrowdState({ capacity: -5, occupancyPercentage: 150 });
  assert(invalidStateCheck.valid === false, "validateCrowdState strictly catches invalid state object");

  // -------------------------------------------------------------------------
  // 4️⃣ Destination-Specific Independence Across All 16 Monuments
  // -------------------------------------------------------------------------
  console.log("\n4️⃣ Verifying Destination-Specific Independence Across Catalog...");
  const catalogRes = await fetch(`${BASE_URL}/api/sites`);
  assert(catalogRes.status === 200, `GET /api/sites returns HTTP 200 OK`);
  const catalogData = await catalogRes.json();
  const sites = catalogData.sites || [];
  assert(sites.length === 16, `Catalog contains all 16 destinations (got: ${sites.length})`);

  const occupancySet = new Set(sites.map((s) => s.occupancyPercentage ?? s.occupancyPercent));
  const visitorCountSet = new Set(sites.map((s) => s.currentVisitors ?? s.currentInside));

  assert(occupancySet.size >= 5, `Destinations exhibit distinct occupancy levels across catalog (${occupancySet.size} distinct levels)`);
  assert(visitorCountSet.size >= 10, `Destinations maintain independent visitor counts (${visitorCountSet.size} distinct counts across 16 monuments)`);

  // Verify mathematical precision across all 16 destinations
  let mathFormulaViolations = 0;
  for (const s of sites) {
    const visitors = s.currentVisitors ?? s.currentInside;
    const cap = s.capacity ?? s.maxCapacity;
    const occ = s.occupancyPercentage ?? s.occupancyPercent;
    const expected = Math.round((visitors / cap) * 100);
    if (Math.abs(expected - occ) > 1) {
      mathFormulaViolations++;
    }
  }
  assert(mathFormulaViolations === 0, `Mathematical formula strictly satisfied for all 16 destinations (violations: ${mathFormulaViolations})`);

  // -------------------------------------------------------------------------
  // 5️⃣ Zero Hardcoded Default Percentages (No Universal 42%, 25%, 32%, 40%)
  // -------------------------------------------------------------------------
  console.log("\n5️⃣ Verifying Zero Universal Default Percentages...");
  const count42 = sites.filter((s) => (s.occupancyPercentage ?? s.occupancyPercent) === 42).length;
  const count25 = sites.filter((s) => (s.occupancyPercentage ?? s.occupancyPercent) === 25).length;
  const count32 = sites.filter((s) => (s.occupancyPercentage ?? s.occupancyPercent) === 32).length;

  assert(count42 <= 1, `Universal 42% bug eliminated (destinations with exactly 42%: ${count42})`);
  assert(count25 <= 1, `Universal 25% bug eliminated (destinations with exactly 25%: ${count25})`);
  assert(count32 <= 1, `Universal 32% bug eliminated (destinations with exactly 32%: ${count32})`);

  // -------------------------------------------------------------------------
  // 6️⃣ Missing & Invalid Destination Handling
  // -------------------------------------------------------------------------
  console.log("\n6️⃣ Verifying Missing & Invalid Destination Handling...");
  const invalidIdState = await service.getCrowdState(999999);
  assert(invalidIdState === null, "Nonexistent numeric destination ID safely returns null");

  const invalidSlugState = await service.getCrowdState("nonexistent-monument-xyz");
  assert(invalidSlugState === null, "Nonexistent slug safely returns null");

  const nullParamState = await service.getCrowdState(null);
  assert(nullParamState === null, "Null destination identifier safely returns null");

  const httpInvalidRes = await fetch(`${BASE_URL}/api/live/nonexistent-monument-xyz`);
  assert(httpInvalidRes.status === 404, `GET /api/live/nonexistent-monument-xyz returns HTTP 404 Not Found (got: ${httpInvalidRes.status})`);

  // -------------------------------------------------------------------------
  // 7️⃣ Dynamic Telemetry Synchronization
  // -------------------------------------------------------------------------
  console.log("\n7️⃣ Verifying Dynamic Telemetry & Rolling History Buffer...");
  const liveRes = await fetch(`${BASE_URL}/api/live/taj-mahal`);
  assert(liveRes.status === 200, "GET /api/live/taj-mahal returns HTTP 200 OK");
  const liveData = await liveRes.json();

  assert(liveData.historySeries && liveData.historySeries.length === 30, "Live history series contains exactly 30 rolling data points");
  const latestHistoryPoint = liveData.historySeries[29];
  assert(
    latestHistoryPoint.visitors === liveData.currentVisitors &&
    latestHistoryPoint.occupancy === liveData.occupancyPercentage,
    `Latest rolling buffer point strictly matches current live state (Point: ${latestHistoryPoint.visitors} / ${latestHistoryPoint.occupancy}% === Live: ${liveData.currentVisitors} / ${liveData.occupancyPercentage}%)`
  );

  // -------------------------------------------------------------------------
  // 8️⃣ Consistency Across Surface Endpoints (/api/sites vs /api/live)
  // -------------------------------------------------------------------------
  console.log("\n8️⃣ Verifying Surface Consistency Between Catalog and Live Route...");
  const amerCatalog = sites.find((s) => (s.slug || s.destinationSlug) === "amer-fort");
  const amerLiveRes = await fetch(`${BASE_URL}/api/live/amer-fort`);
  const amerLive = await amerLiveRes.json();

  const catalogOcc = amerCatalog.occupancyPercentage ?? amerCatalog.occupancyPercent;
  const liveOcc = amerLive.occupancyPercentage ?? amerLive.occupancyPercent;
  const delta = Math.abs(catalogOcc - liveOcc);
  assert(delta <= 4, `Amer Fort catalog occupancy (${catalogOcc}%) is synchronized with live route (${liveOcc}%) (delta: ${delta}%)`);

  // -------------------------------------------------------------------------
  // Summary
  // -------------------------------------------------------------------------
  console.log("\n==================================================================");
  console.log(`📊 STAGE 1 SUITE SUMMARY: ${passCount} PASSED | ${failCount} FAILED`);
  console.log("==================================================================");

  if (failCount > 0) {
    process.exit(1);
  }
}

runStage1Suite().catch((err) => {
  console.error("Test execution error:", err);
  process.exit(1);
});
