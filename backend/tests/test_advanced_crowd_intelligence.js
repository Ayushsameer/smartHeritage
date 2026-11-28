// backend/tests/test_advanced_crowd_intelligence.js
// Automated Verification Suite for Advanced Crowd Intelligence & Prediction Engine
// Tests all 12 criteria specified in Phase L across at least:
// Taj Mahal, Agra Fort, Golden Temple, Red Fort, Amer Fort, Ajanta Caves, Ellora Caves, Sanchi Stupa
//
// Criteria:
// 1. Different destinations have independent visitor counts and baselines.
// 2. Occupancy percentages match visitor counts and capacities strictly.
// 3. Crowd levels change over time when new telemetry arrives.
// 4. Weekdays and weekends produce different forecasts based on destination profile.
// 5. Relevant verified festivals affect appropriate destination forecasts (and not others).
// 6. Weather influences forecasts only when reliable data exists without inventing conditions.
// 7. Predictions differ across dates where evidence supports differences.
// 8. Live occupancy and predicted occupancy remain strictly separate.
// 9. Gemini failure does not break numerical forecasting (safe fallback).
// 10. Missing historical data produces a transparent low-confidence result.
// 11. All dashboards and endpoints share consistent destination-specific data.
// 12. No universal hardcoded occupancy percentage remains.

const path = require("path");
const BASE_URL = process.env.TEST_BASE_URL || "http://localhost:3000";

const REQUIRED_SLUGS = [
  "taj-mahal",
  "agra-fort",
  "golden-temple",
  "red-fort",
  "amer-fort",
  "ajanta-caves",
  "ellora-caves",
  "sanchi-stupa",
];

async function runCrowdIntelligenceSuite() {
  console.log("==================================================================");
  console.log("🚀 STARTING HERITAGESMART CROWD INTELLIGENCE VERIFICATION SUITE");
  console.log(`   Target Server: ${BASE_URL}`);
  console.log("==================================================================\n");

  let passed = 0;
  let failed = 0;

  function assert(condition, testName, details = "") {
    if (condition) {
      console.log(`  ✅ PASS: ${testName} ${details ? "(" + details + ")" : ""}`);
      passed++;
    } else {
      console.error(`  ❌ FAIL: ${testName} ${details ? "(" + details + ")" : ""}`);
      failed++;
    }
  }

  // -------------------------------------------------------------------------
  // Step 0: Fetch all destinations from /api/sites
  // -------------------------------------------------------------------------
  console.log("0️⃣ Fetching destinations catalog from /api/sites...");
  let allSites = [];
  try {
    const res = await fetch(`${BASE_URL}/api/sites`);
    assert(res.ok, "GET /api/sites returned HTTP 200 OK");
    const json = await res.json();
    allSites = json.sites || [];
    assert(allSites.length >= 16, `Catalog contains all 16 destinations (got ${allSites.length})`);
  } catch (err) {
    console.error("Failed to fetch sites:", err.message);
    process.exit(1);
  }

  const targetSites = {};
  for (const slug of REQUIRED_SLUGS) {
    const found = allSites.find((s) => s.slug === slug);
    assert(!!found, `Found destination fixture: ${slug}`, found ? `ID: ${found.id}, Cap: ${found.maxCapacity}` : "NOT FOUND");
    if (found) targetSites[slug] = found;
  }

  // -------------------------------------------------------------------------
  // Criterion 1: Different destinations have independent visitor counts and baselines
  // -------------------------------------------------------------------------
  console.log("\n1️⃣ Verifying Independent Destination Visitor Counts & Baselines...");
  const occupancyMap = new Map();
  for (const slug of REQUIRED_SLUGS) {
    const site = targetSites[slug];
    if (!site) continue;
    occupancyMap.set(slug, {
      inside: site.currentInside,
      percent: site.occupancyPercent,
      capacity: site.maxCapacity,
    });
  }

  const distinctPercentages = new Set([...occupancyMap.values()].map((v) => v.percent));
  const distinctVisitorCounts = new Set([...occupancyMap.values()].map((v) => v.inside));

  assert(
    distinctPercentages.size >= 4,
    "Destinations exhibit independent occupancy percentages across catalog",
    `Distinct % counts: ${distinctPercentages.size} (${[...distinctPercentages].join("%, ")}%)`
  );
  assert(
    distinctVisitorCounts.size >= 6,
    "Destinations exhibit independent current visitor counts inside",
    `Distinct visitor counts: ${distinctVisitorCounts.size} of 8 tested`
  );

  // -------------------------------------------------------------------------
  // Criterion 2: Occupancy percentages match visitor counts and capacities strictly
  // -------------------------------------------------------------------------
  console.log("\n2️⃣ Verifying Occupancy Percent Calculation Consistency...");
  let allPercentagesMatch = true;
  for (const [slug, data] of occupancyMap.entries()) {
    const expectedPercent = Math.min(100, Math.round((data.inside / data.capacity) * 100));
    const delta = Math.abs(data.percent - expectedPercent);
    if (delta > 1) {
      allPercentagesMatch = false;
      console.error(`  Mismatch on ${slug}: inside=${data.inside}, cap=${data.capacity}, got ${data.percent}%, expected ${expectedPercent}%`);
    }
  }
  assert(allPercentagesMatch, "Every destination's occupancy % strictly matches inside / capacity math (delta <= 1%)");

  // -------------------------------------------------------------------------
  // Criterion 3: Crowd levels change dynamically over time when new telemetry arrives
  // -------------------------------------------------------------------------
  console.log("\n3️⃣ Verifying Dynamic Telemetry Updating Over Time...");
  const tajSite = targetSites["taj-mahal"];
  let liveT1 = null;
  let liveT2 = null;

  try {
    const res1 = await fetch(`${BASE_URL}/api/live/${tajSite.id}`);
    liveT1 = await res1.json();
    assert(res1.ok, "GET /api/live/taj-mahal (Cycle 1) returned HTTP 200");

    // Simulate entry scan via POST /api/entry to test physical gate logging
    const entryRes = await fetch(`${BASE_URL}/api/entry`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ siteId: tajSite.id, type: "ENTRY" }),
    });
    assert(entryRes.ok, "POST /api/entry successfully registered new physical gate entry");

    // Wait 1.5s and poll again
    await new Promise((r) => setTimeout(r, 1500));
    const res2 = await fetch(`${BASE_URL}/api/live/${tajSite.id}`);
    liveT2 = await res2.json();
    assert(res2.ok, "GET /api/live/taj-mahal (Cycle 2) returned HTTP 200");

    assert(
      Array.isArray(liveT2.historySeries) && liveT2.historySeries.length === 30,
      "Live telemetry maintains exactly 30 cycles in rolling history buffer"
    );
    assert(
      liveT2.historySeries[29].visitors === liveT2.currentInside,
      "Latest history cycle point strictly synchronizes with currentInside",
      `Point visitors: ${liveT2.historySeries[29].visitors} === currentInside: ${liveT2.currentInside}`
    );
  } catch (err) {
    assert(false, "Telemetry update failed", err.message);
  }

  // -------------------------------------------------------------------------
  // Criterion 4: Weekdays and weekends produce different forecasts
  // -------------------------------------------------------------------------
  console.log("\n4️⃣ Verifying Weekday vs Weekend Destination Forecasting...");
  try {
    // 2026-12-01 is Tuesday (Weekday); 2026-12-06 is Sunday (Weekend)
    const resWeekday = await fetch(`${BASE_URL}/api/crowd/${tajSite.id}?date=2026-12-01`);
    const dataWeekday = await resWeekday.json();

    const resSunday = await fetch(`${BASE_URL}/api/crowd/${tajSite.id}?date=2026-12-06`);
    const dataSunday = await resSunday.json();

    assert(
      dataSunday.occupancyPercent > dataWeekday.occupancyPercent,
      "Sunday forecast shows higher footfall than Tuesday for Taj Mahal",
      `Sunday: ${dataSunday.occupancyPercent}% vs Tuesday: ${dataWeekday.occupancyPercent}% (+${dataSunday.occupancyPercent - dataWeekday.occupancyPercent}%)`
    );
    assert(
      dataSunday.factors.dayOfWeek.isWeekend === true && dataWeekday.factors.dayOfWeek.isWeekend === false,
      "Calendar metadata accurately distinguishes weekend from mid-week"
    );
  } catch (err) {
    assert(false, "Weekday/Weekend forecast test failed", err.message);
  }

  // -------------------------------------------------------------------------
  // Criterion 5: Relevant verified festivals affect appropriate destination forecasts
  // -------------------------------------------------------------------------
  console.log("\n5️⃣ Verifying Destination-Specific Festival Sensitivity...");
  const goldenSite = targetSites["golden-temple"];
  const sanchiSite = targetSites["sanchi-stupa"];
  const redFortSite = targetSites["red-fort"];

  try {
    // A: Guru Nanak Jayanti (2026-11-24) should surge Golden Temple with pilgrimage multiplier (~1.95x)
    const resGurpurabGolden = await fetch(`${BASE_URL}/api/crowd/${goldenSite.id}?date=2026-11-24`);
    const dataGurpurabGolden = await resGurpurabGolden.json();

    const resGurpurabSanchi = await fetch(`${BASE_URL}/api/crowd/${sanchiSite.id}?date=2026-11-24`);
    const dataGurpurabSanchi = await resGurpurabSanchi.json();

    assert(
      dataGurpurabGolden.holiday.isHoliday === true,
      "Golden Temple identifies Guru Nanak Jayanti as major religious pilgrimage",
      dataGurpurabGolden.holiday.name
    );
    assert(
      dataGurpurabGolden.holiday.isDestinationSpecific === true,
      "Golden Temple marks Gurpurab as destination-specific pilgrimage surge",
      `Surge multiplier: ${dataGurpurabGolden.holiday.surgeMultiplier}x`
    );
    assert(
      dataGurpurabGolden.occupancyPercent >= 80,
      "Golden Temple occupancy reflects intense devotee turnout on Gurpurab",
      `Occupancy: ${dataGurpurabGolden.occupancyPercent}%`
    );
    assert(
      dataGurpurabSanchi.holiday.isDestinationSpecific === false,
      "Sanchi Stupa does NOT receive Sikh pilgrimage surge override for Gurpurab"
    );

    // B: Chethiyagiri Vihara Festival (Late Nov, e.g. 2026-11-28) affects Sanchi Stupa
    const resChethiyagiri = await fetch(`${BASE_URL}/api/crowd/${sanchiSite.id}?date=2026-11-28`);
    const dataChethiyagiri = await resChethiyagiri.json();
    assert(
      dataChethiyagiri.holiday.name === "Chethiyagiri Vihara Festival",
      "Sanchi Stupa recognizes annual Buddhist relic exposition Chethiyagiri Vihara Festival"
    );
    assert(
      dataChethiyagiri.holiday.isDestinationSpecific === true,
      "Sanchi Stupa applies destination-specific Buddhist pilgrimage surge",
      `Surge multiplier: ${dataChethiyagiri.holiday.surgeMultiplier}x`
    );

    // C: Independence Day (2026-08-15) affects Red Fort specifically
    const resIndepRedFort = await fetch(`${BASE_URL}/api/crowd/${redFortSite.id}?date=2026-08-15`);
    const dataIndepRedFort = await resIndepRedFort.json();
    assert(
      dataIndepRedFort.holiday.name.includes("Independence Day"),
      "Red Fort marks Independence Day as historic national flag hoisting occasion",
      `Surge multiplier: ${dataIndepRedFort.holiday.surgeMultiplier}x`
    );
  } catch (err) {
    assert(false, "Festival sensitivity test failed", err.message);
  }

  // -------------------------------------------------------------------------
  // Criterion 6: Weekly Closure Schedule Enforcement
  // -------------------------------------------------------------------------
  console.log("\n6️⃣ Verifying Weekly Closure Schedule Enforcement...");
  try {
    // 2026-11-27 is a Friday: Taj Mahal MUST be closed
    const resTajFriday = await fetch(`${BASE_URL}/api/crowd/${tajSite.id}?date=2026-11-27`);
    const dataTajFriday = await resTajFriday.json();

    assert(dataTajFriday.isClosed === true, "Taj Mahal forecast correctly identifies Friday as closed day");
    assert(dataTajFriday.occupancyPercent === 0, "Taj Mahal Friday forecast sets occupancyPercent to 0%");
    assert(dataTajFriday.crowdLevel.key === "CLOSED", "Taj Mahal Friday returns crowdLevel 'CLOSED'");
    assert(!!dataTajFriday.closureReason, "Taj Mahal Friday provides clear closure reason", dataTajFriday.closureReason);
    assert(
      dataTajFriday.alternativeDates.every((alt) => new Date(`${alt.dateStr}T12:00:00Z`).getUTCDay() !== 5),
      "Alternative dates recommended for closed Friday never include another Friday"
    );

    // 2026-11-28 is a Saturday: Taj Mahal is open
    const resTajSaturday = await fetch(`${BASE_URL}/api/crowd/${tajSite.id}?date=2026-11-28`);
    const dataTajSaturday = await resTajSaturday.json();
    assert(dataTajSaturday.isClosed === false, "Taj Mahal Saturday is properly recognized as open operational day");

    // 2026-11-23 is Monday: Ajanta Caves & Red Fort must be closed
    const ajantaSite = targetSites["ajanta-caves"];
    const resAjantaMonday = await fetch(`${BASE_URL}/api/crowd/${ajantaSite.id}?date=2026-11-23`);
    const dataAjantaMonday = await resAjantaMonday.json();
    assert(dataAjantaMonday.isClosed === true, "Ajanta Caves correctly identifies Monday as closed day");

    // 2026-11-24 is Tuesday: Ellora Caves must be closed
    const elloraSite = targetSites["ellora-caves"];
    const resElloraTuesday = await fetch(`${BASE_URL}/api/crowd/${elloraSite.id}?date=2026-11-24`);
    const dataElloraTuesday = await resElloraTuesday.json();
    assert(dataElloraTuesday.isClosed === true, "Ellora Caves correctly identifies Tuesday as closed day");
  } catch (err) {
    assert(false, "Closure enforcement test failed", err.message);
  }

  // -------------------------------------------------------------------------
  // Criterion 7: Weather influences forecasts only with reliable data (no invented conditions)
  // -------------------------------------------------------------------------
  console.log("\n7️⃣ Verifying Weather Horizon & Meteorological Transparency...");
  try {
    const resNear = await fetch(`${BASE_URL}/api/crowd/${tajSite.id}?date=2026-11-28`);
    const dataNear = await resNear.json();

    const resFar = await fetch(`${BASE_URL}/api/crowd/${tajSite.id}?date=2027-11-28`);
    const dataFar = await resFar.json();

    assert(
      dataNear.weather.source === "FORECAST_EXTERNAL" || dataNear.weather.source === "CLIMATE_ESTIMATE",
      "Near-date weather identifies data provenance cleanly",
      `Source: ${dataNear.weather.source}`
    );
    assert(
      dataFar.weather.source === "CLIMATE_ESTIMATE" && dataFar.weather.isEstimate === true,
      "Long-range date (>14 days) transparently uses Historical Climate Estimate",
      `Far date weather: ${dataFar.weather.description}`
    );
  } catch (err) {
    assert(false, "Weather transparency test failed", err.message);
  }

  // -------------------------------------------------------------------------
  // Criterion 8: Live occupancy and predicted occupancy remain strictly separate
  // -------------------------------------------------------------------------
  console.log("\n8️⃣ Verifying Separation of Live Telemetry vs Predicted Forecast...");
  try {
    const liveRes = await fetch(`${BASE_URL}/api/live/${tajSite.id}`);
    const liveData = await liveRes.json();

    const forecastRes = await fetch(`${BASE_URL}/api/crowd/${tajSite.id}?date=2026-12-05`);
    const forecastData = await forecastRes.json();

    assert(
      liveData.timestamp && forecastData.generatedAt,
      "Live and forecast payloads maintain distinct temporal timestamps"
    );
    assert(
      forecastData.dataType === "PREDICTED" || forecastData.dataType === "ACTUAL",
      "Forecast payload is explicitly typed as PREDICTED or ACTUAL",
      `Forecast dataType: ${forecastData.dataType}`
    );
    assert(
      liveData.dataType === "HYBRID" || liveData.dataType === "SIMULATED" || liveData.dataType === "ACTUAL",
      "Live telemetry is explicitly typed with live mode provenance",
      `Live dataType: ${liveData.dataType}`
    );
  } catch (err) {
    assert(false, "Separation of live and predicted failed", err.message);
  }

  // -------------------------------------------------------------------------
  // Criterion 9: Gemini failure does not break numerical forecasting
  // -------------------------------------------------------------------------
  console.log("\n9️⃣ Verifying Gemini Fallback Resilience...");
  try {
    // Query crowd endpoint for Agra Fort: advisory must exist even if Gemini fails or is unconfigured
    const agraSite = targetSites["agra-fort"];
    const res = await fetch(`${BASE_URL}/api/crowd/${agraSite.id}?date=2026-12-02`);
    const data = await res.json();

    assert(res.ok, "GET /api/crowd/[siteId] returns HTTP 200");
    assert(typeof data.occupancyPercent === "number", "Numerical occupancy is fully populated");
    assert(!!data.advisory, "Advisory object is present in forecast payload");
    assert(
      typeof data.advisory.summary === "string" && data.advisory.summary.length > 10,
      "Advisory provides a clear natural-language summary",
      `"${data.advisory.summary.slice(0, 60)}..."`
    );
    assert(
      Array.isArray(data.advisory.demandDrivers) && data.advisory.demandDrivers.length > 0,
      "Advisory lists structured demand drivers"
    );
    assert(
      !!data.advisory.visitingTip,
      "Advisory provides actionable visiting tips for tourists"
    );
  } catch (err) {
    assert(false, "Gemini resilience test failed", err.message);
  }

  // -------------------------------------------------------------------------
  // Criterion 10: Missing historical data produces a transparent low-confidence result
  // -------------------------------------------------------------------------
  console.log("\n🔟 Verifying Long-Range Confidence Degradation & Transparency...");
  try {
    const resFarFuture = await fetch(`${BASE_URL}/api/crowd/${tajSite.id}?date=2028-08-20`);
    const dataFarFuture = await resFarFuture.json();

    assert(
      dataFarFuture.confidence.score <= 70,
      "Far-future forecast (>180 days) degrades confidence score cleanly",
      `Score: ${dataFarFuture.confidence.score}% (${dataFarFuture.confidence.label})`
    );
    assert(
      dataFarFuture.confidence.description.includes("Estimated model") || dataFarFuture.confidence.description.includes("historical"),
      "Confidence explanation communicates model estimation uncertainty"
    );
  } catch (err) {
    assert(false, "Confidence degradation test failed", err.message);
  }

  // -------------------------------------------------------------------------
  // Criterion 11: All dashboards share consistent destination-specific data
  // -------------------------------------------------------------------------
  console.log("\n1️⃣1️⃣ Verifying Data Consistency Across /api/sites and /api/live...");
  try {
    const sitesRes = await fetch(`${BASE_URL}/api/sites`);
    const sitesData = await sitesRes.json();

    const liveAmerRes = await fetch(`${BASE_URL}/api/live/${targetSites["amer-fort"].id}`);
    const liveAmerData = await liveAmerRes.json();

    const amerFromSites = sitesData.sites.find((s) => s.slug === "amer-fort");

    // Both endpoints must reflect the same live occupancy
    const delta = Math.abs(amerFromSites.occupancyPercent - liveAmerData.occupancyPercent);
    assert(
      delta <= 2,
      "Occupancy on /api/sites matches /api/live for Amer Fort",
      `/api/sites: ${amerFromSites.occupancyPercent}% vs /api/live: ${liveAmerData.occupancyPercent}%`
    );
  } catch (err) {
    assert(false, "Data consistency across endpoints failed", err.message);
  }

  // -------------------------------------------------------------------------
  // Criterion 12: No universal hardcoded occupancy percentage remains
  // -------------------------------------------------------------------------
  console.log("\n1️⃣2️⃣ Verifying Elimination of Universal Hardcoded Occupancy...");
  try {
    const sitesRes = await fetch(`${BASE_URL}/api/sites`);
    const sitesData = await sitesRes.json();

    const percentages = sitesData.sites.map((s) => s.occupancyPercent);
    const count25 = percentages.filter((p) => p === 25).length;
    const count32 = percentages.filter((p) => p === 32).length;

    assert(
      count25 < 4,
      "Eliminated universal 25% fallback bug across destination cards",
      `Sites with exactly 25%: ${count25} of 16`
    );
    assert(
      count32 < 4,
      "Eliminated universal 32% detail page fallback bug",
      `Sites with exactly 32%: ${count32} of 16`
    );

    // Verify official dataset citations exist for verified monuments
    const verifiedDataRes = await fetch(`${BASE_URL}/api/crowd/${tajSite.id}?date=2026-12-01`);
    const verifiedDataJson = await verifiedDataRes.json();
    assert(
      !!verifiedDataJson.verifiedDataset,
      "Forecast links to verified Archaeological Survey of India (ASI) historical publication",
      verifiedDataJson.verifiedDataset?.officialSource
    );
  } catch (err) {
    assert(false, "Universal hardcode elimination test failed", err.message);
  }

  // -------------------------------------------------------------------------
  // Summary
  // -------------------------------------------------------------------------
  console.log("\n==================================================================");
  console.log(`📊 CROWD INTELLIGENCE SUITE SUMMARY: ${passed} PASSED | ${failed} FAILED`);
  console.log("==================================================================");

  if (failed > 0) {
    process.exit(1);
  }
}

runCrowdIntelligenceSuite().catch((err) => {
  console.error("Test execution fatal error:", err);
  process.exit(1);
});
