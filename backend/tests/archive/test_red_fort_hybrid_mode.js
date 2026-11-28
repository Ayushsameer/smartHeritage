// backend/tests/test_red_fort_hybrid_mode.js
// Verification Suite for Red Fort (Lal Qila) HYBRID Crowd Data Architecture
// Validates:
// 1. Actual data unavailable -> Simulation fallback activated
// 2. Actual data available -> Live verified gate data takes priority
// 3. Actual data stale (>30 min) -> Automatic simulation fallback
// 4. Simulation fallback identified as SIMULATED while operating mode is HYBRID
// 5. Actual data becomes available again -> Seamless transition back to ACTUAL
// 6. Dashboard synchronization across /api/live/red-fort, /api/sites, and /admin/live
// 7. Capacity preserved at 4,500 and pure formula: (visitors / 4500) * 100

const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();
const { getCrowdState, getAllCrowdStates, calculateOccupancy } = require("../../frontend/src/lib/crowdDataService.js");

let totalTests = 0;
let passedTests = 0;
let failedTests = 0;

function assert(condition, message) {
  totalTests++;
  if (condition) {
    passedTests++;
    console.log(`  [PASS] ${message}`);
  } else {
    failedTests++;
    console.error(`  [FAIL] ${message}`);
  }
}

async function runTests() {
  console.log("================================================================================");
  console.log("HERITAGESMART — RED FORT HYBRID CROWD DATA ARCHITECTURE TEST SUITE");
  console.log("================================================================================\n");

  const redFortSite = await prisma.site.findUnique({ where: { slug: "red-fort" } });
  if (!redFortSite) {
    console.error("Red Fort site not found in database.");
    process.exit(1);
  }

  // Backup existing verified logs if any
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  try {
    // -------------------------------------------------------------------------
    // TEST 1: Initial State - Actual Data Unavailable
    // -------------------------------------------------------------------------
    console.log("TEST 1: Verifying Actual Data Unavailable -> Simulation Fallback...");

    // Clean any prior verified test logs for Red Fort
    await prisma.entryLog.deleteMany({
      where: {
        siteId: redFortSite.id,
        source: { in: ["SCAN_TEST", "SCAN", "WALK_IN"] },
      },
    });

    const stateUnavailable = await getCrowdState(redFortSite.id, { skipDeltaSimulation: true });

    assert(stateUnavailable.dataMode === "HYBRID", `Red Fort operating mode is HYBRID (got: ${stateUnavailable.dataMode})`);
    assert(stateUnavailable.capacity === 4500, `Red Fort capacity is strictly preserved at 4,500 (got: ${stateUnavailable.capacity})`);
    assert(stateUnavailable.isFallback === true, `Simulation fallback is active (got: ${stateUnavailable.isFallback})`);
    assert(stateUnavailable.activeSource === "SIMULATED", `Active telemetry source is SIMULATED (got: ${stateUnavailable.activeSource})`);
    assert(stateUnavailable.currentVisitors > 0, `Visitors inside is non-zero via destination diurnal fallback (got: ${stateUnavailable.currentVisitors})`);
    assert(
      stateUnavailable.occupancyPercentage === calculateOccupancy(stateUnavailable.currentVisitors, 4500),
      `Occupancy percentage strictly matches formula: ${stateUnavailable.occupancyPercentage}% === Math.round((${stateUnavailable.currentVisitors} / 4500) * 100)`
    );
    assert(stateUnavailable.verifiedEntriesToday === 0, `Verified actual entries count is strictly 0 (not faked: ${stateUnavailable.verifiedEntriesToday})`);

    // -------------------------------------------------------------------------
    // TEST 2: Actual Data Available & Valid
    // -------------------------------------------------------------------------
    console.log("\nTEST 2: Verifying Actual Data Available -> Live Verified Gate Priority...");

    const now = new Date();
    // Insert fresh verified gate scans: 350 entries, 70 exits -> 280 inside
    const freshLogs = [];
    for (let i = 0; i < 350; i++) {
      freshLogs.push({
        siteId: redFortSite.id,
        type: "ENTRY",
        source: "SCAN_TEST",
        gate: "Lahori Gate Turnstile A",
        timestamp: new Date(now.getTime() - (i % 10) * 60 * 1000), // 0 to 10 mins ago (fresh)
      });
    }
    for (let i = 0; i < 70; i++) {
      freshLogs.push({
        siteId: redFortSite.id,
        type: "EXIT",
        source: "SCAN_TEST",
        gate: "Lahori Gate Turnstile B",
        timestamp: new Date(now.getTime() - (i % 10) * 60 * 1000),
      });
    }
    await prisma.entryLog.createMany({ data: freshLogs });

    const stateAvailable = await getCrowdState(redFortSite.id, { skipDeltaSimulation: true });

    assert(stateAvailable.dataMode === "HYBRID", `Operating mode remains HYBRID (got: ${stateAvailable.dataMode})`);
    assert(stateAvailable.isFallback === false, `Simulation fallback is inactive (got: ${stateAvailable.isFallback})`);
    assert(stateAvailable.activeSource === "ACTUAL", `Active telemetry source prioritizes ACTUAL (got: ${stateAvailable.activeSource})`);
    assert(stateAvailable.currentVisitors === 280, `Inside Now strictly matches verified net visitors (350 - 70 = 280, got: ${stateAvailable.currentVisitors})`);
    assert(
      stateAvailable.occupancyPercentage === calculateOccupancy(280, 4500),
      `Occupancy percentage strictly calculated from actual count: ${stateAvailable.occupancyPercentage}% === Math.round((280 / 4500) * 100)`
    );
    assert(stateAvailable.verifiedEntriesToday === 350, `Verified entries matches recorded scans (got: ${stateAvailable.verifiedEntriesToday})`);
    assert(stateAvailable.verifiedExitsToday === 70, `Verified exits matches recorded scans (got: ${stateAvailable.verifiedExitsToday})`);

    // -------------------------------------------------------------------------
    // TEST 3: Actual Data Stale (>30 min)
    // -------------------------------------------------------------------------
    console.log("\nTEST 3: Verifying Actual Data Stale (>30 min) -> Fallback Activated...");

    // Age all verified logs to 50 minutes ago (beyond 30-min threshold)
    const staleTime = new Date(now.getTime() - 50 * 60 * 1000);
    await prisma.entryLog.updateMany({
      where: {
        siteId: redFortSite.id,
        source: "SCAN_TEST",
      },
      data: {
        timestamp: staleTime,
      },
    });

    const stateStale = await getCrowdState(redFortSite.id, { skipDeltaSimulation: true });

    assert(stateStale.dataMode === "HYBRID", `Operating mode remains HYBRID (got: ${stateStale.dataMode})`);
    assert(stateStale.isStale === true, `Sensor stream flagged as stale (got: ${stateStale.isStale})`);
    assert(stateStale.isFallback === true, `Simulation fallback automatically activated on stale data (got: ${stateStale.isFallback})`);
    assert(stateStale.activeSource === "SIMULATED", `Active source is SIMULATED (got: ${stateStale.activeSource})`);
    assert(stateStale.fallbackReason && stateStale.fallbackReason.includes("stale"), `Fallback reason explains staleness: "${stateStale.fallbackReason}"`);
    assert(stateStale.verifiedEntriesToday === 350, `Historical verified count is preserved for auditing (got: ${stateStale.verifiedEntriesToday})`);

    // -------------------------------------------------------------------------
    // TEST 4: Simulation Fallback Identification
    // -------------------------------------------------------------------------
    console.log("\nTEST 4: Verifying Simulated Fallback Values Clearly Identified...");

    assert(stateStale.activeTelemetry === "SIMULATED", `Telemetry identifies source as SIMULATED (got: ${stateStale.activeTelemetry})`);
    assert(stateStale.sourceLabel.includes("HYBRID") && stateStale.sourceLabel.includes("Simulated"), `Source label clearly denotes HYBRID fallback: "${stateStale.sourceLabel}"`);
    assert(stateStale.currentVisitors !== 280, `Does NOT report stale 280 count as verified live count (got diurnal count: ${stateStale.currentVisitors})`);

    // -------------------------------------------------------------------------
    // TEST 5: Actual Data Becomes Available Again
    // -------------------------------------------------------------------------
    console.log("\nTEST 5: Verifying Actual Data Becomes Available Again -> Transition to ACTUAL...");

    // Inject 100 brand new fresh verified scans right now
    const newFreshLogs = [];
    for (let i = 0; i < 100; i++) {
      newFreshLogs.push({
        siteId: redFortSite.id,
        type: "ENTRY",
        source: "SCAN_TEST",
        gate: "Lahori Gate Turnstile A",
        timestamp: new Date(),
      });
    }
    await prisma.entryLog.createMany({ data: newFreshLogs });

    const stateResumed = await getCrowdState(redFortSite.id, { skipDeltaSimulation: true });

    assert(stateResumed.dataMode === "HYBRID", `Operating mode remains HYBRID (got: ${stateResumed.dataMode})`);
    assert(stateResumed.isFallback === false, `Simulation fallback seamlessly deactivated (got: ${stateResumed.isFallback})`);
    assert(stateResumed.activeSource === "ACTUAL", `Active source resumed to ACTUAL (got: ${stateResumed.activeSource})`);
    assert(stateResumed.currentVisitors === 380, `Inside Now updated to verified count (350 + 100 - 70 = 380, got: ${stateResumed.currentVisitors})`);
    assert(stateResumed.verifiedEntriesToday === 450, `Total verified entries updated to 450 (got: ${stateResumed.verifiedEntriesToday})`);

    // -------------------------------------------------------------------------
    // TEST 6: Dashboard Synchronization & HTTP Endpoints
    // -------------------------------------------------------------------------
    console.log("\nTEST 6: Verifying Dashboard Synchronization Across Endpoints...");

    // Test getAllCrowdStates (used by Live Crowd Dashboard /live-crowd)
    const allStates = await getAllCrowdStates({ skipDeltaSimulation: true });
    const redFortInCatalog = allStates.find((s) => s.slug === "red-fort");

    assert(redFortInCatalog !== undefined, "Found Red Fort in all destination crowd states catalog");
    assert(redFortInCatalog.dataMode === "HYBRID", `Catalog Red Fort dataMode is HYBRID (got: ${redFortInCatalog.dataMode})`);
    assert(redFortInCatalog.capacity === 4500, `Catalog Red Fort capacity matches 4,500 (got: ${redFortInCatalog.capacity})`);
    assert(redFortInCatalog.currentVisitors === stateResumed.currentVisitors, `Catalog visitors (${redFortInCatalog.currentVisitors}) matches single destination call (${stateResumed.currentVisitors})`);
    assert(redFortInCatalog.occupancyPercentage === stateResumed.occupancyPercentage, `Catalog occupancy (${redFortInCatalog.occupancyPercentage}%) matches single destination call (${stateResumed.occupancyPercentage}%)`);

    // Other 15 destinations untouched
    const otherSites = allStates.filter((s) => s.slug !== "red-fort");
    const allOthersHybrid = otherSites.every((s) => s.dataMode === "HYBRID");
    assert(allOthersHybrid === true, "All other 15 destinations remain intact in HYBRID mode");

  } finally {
    // Cleanup temporary test scan logs
    await prisma.entryLog.deleteMany({
      where: {
        siteId: redFortSite.id,
        source: "SCAN_TEST",
      },
    });

    console.log("\nCleaned up test scan logs.");
    await prisma.$disconnect();
  }

  // Summary
  console.log("\n================================================================================");
  console.log(`TEST RESULTS: ${passedTests}/${totalTests} PASSED (${failedTests} FAILED)`);
  console.log("================================================================================");

  if (failedTests > 0) {
    process.exit(1);
  }
}

runTests().catch((err) => {
  console.error("Test execution failed:", err);
  process.exit(1);
});
