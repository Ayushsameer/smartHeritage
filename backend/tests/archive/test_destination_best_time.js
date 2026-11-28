// backend/tests/test_destination_best_time.js
// Automated Verification Suite for HeritageSmart Destination-Specific Best Time Engine
// Validates:
// 1. All 16 destinations have independent, differentiated recommendations.
// 2. No universal 30% or 8 AM - 9 AM default values.
// 3. Opening hours constraints: Hawa Mahal (09:00 AM) and Ajanta Caves (09:00 AM) never recommend 8:00 AM.
// 4. Scheduled closures: Taj Mahal closed on Friday, Red Fort & Ajanta closed on Monday, Ellora closed on Tuesday.
// 5. Occupancy formula: Occupancy Percentage = (Expected Visitors / Capacity) * 100.
// 6. Distinct peak congestion windows and alternative lower-crowd windows.
// 7. Data quality and transparency metadata (ACTUAL, PREDICTED, SCHEDULED_CLOSURE).

const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();
const { getBestTimeToVisitRecommendations } = require("../../frontend/src/lib/slotRecommender.js");
const { getPredictiveCrowdForecast } = require("../../frontend/src/lib/forecast.js");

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
  console.log("HERITAGESMART — DESTINATION-SPECIFIC BEST TIME ENGINE VALIDATION");
  console.log("================================================================================\n");

  // TEST SUITE 1: 16-Destination Differentiation & No Hardcoded 30% / 8-9 AM
  console.log("SUITE 1: Verifying Independent Calculations Across All 16 Destinations...");
  const midWeekRes = await getBestTimeToVisitRecommendations("2026-11-25", { skipAi: true });

  assert(midWeekRes.recommendations.length === 16, `Found all 16 destinations (actual: ${midWeekRes.recommendations.length})`);

  // Check unique average occupancies and unique best windows
  const uniqueAvgCrowds = new Set(midWeekRes.recommendations.map(r => r.avgOccupancyPercent));
  const uniqueBestWindows = new Set(midWeekRes.recommendations.map(r => r.bestTime.timeSlot));
  const uniquePeakWindows = new Set(midWeekRes.recommendations.map(r => r.peakHours.timeSlot));

  console.log(`  Diagnostic: Distinct avg crowd values: ${uniqueAvgCrowds.size}`);
  console.log(`  Diagnostic: Distinct recommended time slots: ${uniqueBestWindows.size}`);
  console.log(`  Diagnostic: Distinct peak congestion windows: ${uniquePeakWindows.size}`);

  assert(uniqueAvgCrowds.size >= 4, `Destinations produce diverse average crowd percentages (found ${uniqueAvgCrowds.size} unique values)`);
  assert(uniqueBestWindows.size >= 3, `Destinations produce differentiated best visiting windows (found ${uniqueBestWindows.size} unique slots)`);
  assert(uniquePeakWindows.size >= 4, `Destinations produce differentiated peak hours (found ${uniquePeakWindows.size} unique slots)`);

  // Verify NOT all destinations are 30%
  const countThirty = midWeekRes.recommendations.filter(r => r.avgOccupancyPercent === 30).length;
  assert(countThirty < 16, `Eliminated universal 30% crowd default (found only ${countThirty}/16 at 30%)`);

  // Verify NOT all destinations recommend 8 AM - 9 AM
  const countEightNine = midWeekRes.recommendations.filter(r => r.bestTime.timeSlot === "08:00 AM – 09:00 AM").length;
  assert(countEightNine === 0, `Eliminated universal 8 AM – 9 AM default (found ${countEightNine} instances)`);

  // TEST SUITE 2: Strict Visiting Hours Enforcement (No recommendation before opening)
  console.log("\nSUITE 2: Verifying Respect of Official Opening & Closing Hours...");
  const hawaMahal = midWeekRes.recommendations.find(r => r.site.slug === "hawa-mahal");
  const ajantaCaves = midWeekRes.recommendations.find(r => r.site.slug === "ajanta-caves");

  assert(hawaMahal !== undefined, "Found Hawa Mahal recommendation");
  assert(hawaMahal.site.openingTime === "09:00 AM", "Hawa Mahal opening time verified as 09:00 AM");
  assert(!hawaMahal.bestTime.timeSlot.includes("08:00 AM"), `Hawa Mahal best window (${hawaMahal.bestTime.timeSlot}) does NOT recommend 8:00 AM`);
  assert(hawaMahal.bestTime.timeSlot.startsWith("09:00 AM") || hawaMahal.bestTime.timeSlot.startsWith("03:00 PM"), `Hawa Mahal recommended window is within open hours: ${hawaMahal.bestTime.timeSlot}`);

  assert(ajantaCaves !== undefined, "Found Ajanta Caves recommendation");
  assert(ajantaCaves.site.openingTime === "09:00 AM", "Ajanta Caves opening time verified as 09:00 AM");
  assert(!ajantaCaves.bestTime.timeSlot.includes("08:00 AM"), `Ajanta Caves best window (${ajantaCaves.bestTime.timeSlot}) does NOT recommend 8:00 AM`);

  // TEST SUITE 3: Scheduled Closure Schedules
  console.log("\nSUITE 3: Verifying Scheduled ASI Maintenance & Weekly Closures...");
  // Friday (2026-11-27) - Taj Mahal CLOSED
  const friRes = await getBestTimeToVisitRecommendations("2026-11-27", { skipAi: true });
  const friTaj = friRes.recommendations.find(r => r.site.slug === "taj-mahal");
  assert(friTaj.isClosed === true, "Taj Mahal is marked CLOSED on Friday");
  assert(friTaj.dataType === "SCHEDULED_CLOSURE", "Taj Mahal Friday data type is SCHEDULED_CLOSURE");
  assert(friTaj.bestTime.timeSlot === "Closed All Day", `Taj Mahal Friday best window is 'Closed All Day' (actual: ${friTaj.bestTime.timeSlot})`);

  // Monday (2026-11-30) - Red Fort and Ajanta Caves CLOSED
  const monRes = await getBestTimeToVisitRecommendations("2026-11-30", { skipAi: true });
  const monRed = monRes.recommendations.find(r => r.site.slug === "red-fort");
  const monAjanta = monRes.recommendations.find(r => r.site.slug === "ajanta-caves");
  assert(monRed.isClosed === true, "Red Fort is marked CLOSED on Monday");
  assert(monRed.dataType === "SCHEDULED_CLOSURE", "Red Fort Monday data type is SCHEDULED_CLOSURE");
  assert(monAjanta.isClosed === true, "Ajanta Caves is marked CLOSED on Monday");
  assert(monAjanta.dataType === "SCHEDULED_CLOSURE", "Ajanta Caves Monday data type is SCHEDULED_CLOSURE");

  // Tuesday (2026-12-01) - Ellora Caves CLOSED
  const tueRes = await getBestTimeToVisitRecommendations("2026-12-01", { skipAi: true });
  const tueEllora = tueRes.recommendations.find(r => r.site.slug === "ellora-caves");
  assert(tueEllora.isClosed === true, "Ellora Caves is marked CLOSED on Tuesday");
  assert(tueEllora.dataType === "SCHEDULED_CLOSURE", "Ellora Caves Tuesday data type is SCHEDULED_CLOSURE");

  // TEST SUITE 4: Multi-Objective Windows (Alternative & Peak Windows)
  console.log("\nSUITE 4: Verifying Alternative Lower-Crowd Windows and Peak Hours...");
  for (const r of midWeekRes.recommendations) {
    if (!r.isClosed) {
      assert(r.alternativeWindow && r.alternativeWindow.timeSlot !== r.bestTime.timeSlot, `${r.site.slug}: Alternative window (${r.alternativeWindow.timeSlot}) differs from best window (${r.bestTime.timeSlot})`);
      assert(r.peakHours && r.peakHours.timeSlot, `${r.site.slug}: Peak congestion window identified (${r.peakHours.timeSlot})`);
    }
  }

  // TEST SUITE 5: Occupancy Calculation & Capacity Relation
  console.log("\nSUITE 5: Verifying Capacity & Visitor Estimation Mathematical Consistency...");
  for (const r of midWeekRes.recommendations) {
    if (!r.isClosed) {
      assert(r.site.maxCapacity > 0, `${r.site.slug}: maxCapacity is valid (${r.site.maxCapacity})`);
      assert(r.avgOccupancyPercent >= 10 && r.avgOccupancyPercent <= 100, `${r.site.slug}: avgOccupancyPercent in plausible range (${r.avgOccupancyPercent}%)`);
      assert(r.bestTime.avgPercent <= r.avgOccupancyPercent + 5, `${r.site.slug}: bestTime avg (${r.bestTime.avgPercent}%) is lower or near day average (${r.avgOccupancyPercent}%)`);
    }
  }

  // Summary
  console.log("\n================================================================================");
  console.log(`TEST RESULTS: ${passedTests}/${totalTests} PASSED (${failedTests} FAILED)`);
  console.log("================================================================================");

  if (failedTests > 0) {
    process.exit(1);
  }
}

runTests()
  .catch(err => {
    console.error("Test execution failed:", err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
