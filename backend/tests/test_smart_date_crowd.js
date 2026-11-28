// backend/tests/test_smart_date_crowd.js
// Automated Verification Suite for HeritageSmart Smart Date Selection & Intelligent Crowd Prediction
// Tests all 12 key scenarios required by the specification:
// 1. Weekday selection (Tuesday)
// 2. Weekend selection (Saturday/Sunday footfall surge)
// 3. Festival date selection (Diwali, Gurpurab)
// 4. Public holiday selection (Republic Day, Independence Day)
// 5. Date in another month (May 2026 summer)
// 6. Date in another year (Dec 25, 2027)
// 7. Historical recorded date (Oct 15, 2026 from SQLite CrowdHistory)
// 8. Far-future date (July 2028)
// 9. Destination switching (Golden Temple vs Konark vs Taj Mahal overrides)
// 10. Dynamic date changing updates crowd prediction & alternative dates
// 11. Booking restrictions for past dates (isPastDate: true, bookable: false)
// 12. Prediction confidence scoring & weather horizon transparency

const BASE_URL = process.env.TEST_BASE_URL || "http://localhost:3000";

async function runSmartDateCrowdTests() {
  console.log("==================================================================");
  console.log("🚀 STARTING SMART DATE SELECTION & CROWD PREDICTION VERIFICATION");
  console.log("==================================================================\n");

  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`  ✅ PASS: ${message}`);
      passed++;
    } else {
      console.error(`  ❌ FAIL: ${message}`);
      failed++;
    }
  }

  // 0. Fetch Taj Mahal & Golden Temple & Konark IDs
  console.log("0️⃣ Fetching site IDs from /api/sites...");
  let sites = [];
  try {
    const res = await fetch(`${BASE_URL}/api/sites`);
    const data = await res.json();
    sites = data.sites || [];
    assert(sites.length === 16, `Found all 16 destinations in catalog (got ${sites.length})`);
  } catch (err) {
    console.error("Failed to fetch sites:", err.message);
    process.exit(1);
  }

  const tajSite = sites.find((s) => s.slug === "taj-mahal");
  const goldenSite = sites.find((s) => s.slug === "golden-temple");
  const konarkSite = sites.find((s) => s.slug === "konark-sun-temple");

  assert(tajSite && goldenSite && konarkSite, "Located Taj Mahal, Golden Temple, and Konark Sun Temple");

  // =========================================================================
  // SCENARIO 1: Weekday Selection (Tuesday 2026-12-01)
  // =========================================================================
  console.log("\n1️⃣ Scenario 1: Weekday Selection (Tuesday 2026-12-01)...");
  try {
    const res = await fetch(`${BASE_URL}/api/crowd/${tajSite.id}?date=2026-12-01`);
    assert(res.ok, "API returned HTTP 200 for Tuesday 2026-12-01");
    const data = await res.json();
    assert(data.date === "2026-12-01", `Target date matched 2026-12-01 (got ${data.date})`);
    assert(data.dayName === "Tuesday", `Identified as Tuesday (got ${data.dayName})`);
    assert(data.isWeekend === false, "Recognized as regular weekday (isWeekend: false)");
    assert(data.occupancyPercent > 0 && data.occupancyPercent <= 100, `Occupancy % in valid bounds: ${data.occupancyPercent}%`);
    assert(data.factors && typeof data.factors === "object", "Multi-factor breakdown object is provided");
    assert(data.factors.dayOfWeek && data.factors.dayOfWeek.name === "Tuesday", "Day of week factor explicitly identifies Tuesday");
    assert(data.factors.dayOfWeek.impactLabel.includes("Calmer Mid-Week"), "Mid-week day impact recognized");
  } catch (err) {
    assert(false, `Scenario 1 failed: ${err.message}`);
  }

  // =========================================================================
  // SCENARIO 2: Weekend Selection (Sunday 2026-11-22)
  // =========================================================================
  console.log("\n2️⃣ Scenario 2: Weekend Selection (Sunday 2026-11-22)...");
  try {
    const res = await fetch(`${BASE_URL}/api/crowd/${tajSite.id}?date=2026-11-22`);
    assert(res.ok, "API returned HTTP 200 for Sunday 2026-11-22");
    const data = await res.json();
    assert(data.isWeekend === true, "Recognized as weekend (isWeekend: true)");
    assert(data.factors.dayOfWeek.isWeekend === true, "Day of week factor flags weekend: true");
    assert(data.factors.dayOfWeek.multiplier >= 1.3, `Weekend multiplier reflects domestic footfall surge (got ${data.factors.dayOfWeek.multiplier}x)`);
    assert(data.occupancyPercent >= 70, `Weekend footfall reflects surge (Occupancy: ${data.occupancyPercent}%)`);
  } catch (err) {
    assert(false, `Scenario 2 failed: ${err.message}`);
  }

  // =========================================================================
  // SCENARIO 3: Festival Date Selection (Diwali 2026-11-08)
  // =========================================================================
  console.log("\n3️⃣ Scenario 3: Festival Date Selection (Diwali 2026-11-08)...");
  try {
    const res = await fetch(`${BASE_URL}/api/crowd/${tajSite.id}?date=2026-11-08`);
    assert(res.ok, "API returned HTTP 200 for Diwali 2026-11-08");
    const data = await res.json();
    assert(data.holiday && data.holiday.isHoliday === true, "Holiday flag is active (holiday.isHoliday: true)");
    assert(data.holiday.name.includes("Diwali"), `Identified festival as Diwali (got ${data.holiday.name})`);
    assert(data.holiday.surgeMultiplier >= 1.5, `Surge multiplier >= 1.5x for Diwali (got ${data.holiday.surgeMultiplier}x)`);
    assert(data.factors.festival.isHoliday === true, "Festival factor correctly flagged with holiday status");
  } catch (err) {
    assert(false, `Scenario 3 failed: ${err.message}`);
  }

  // =========================================================================
  // SCENARIO 4: Public Holiday Selection (Republic Day 2027-01-26)
  // =========================================================================
  console.log("\n4️⃣ Scenario 4: Public Holiday Selection (Republic Day 2027-01-26)...");
  try {
    const res = await fetch(`${BASE_URL}/api/crowd/${tajSite.id}?date=2027-01-26`);
    assert(res.ok, "API returned HTTP 200 for Republic Day 2027-01-26");
    const data = await res.json();
    assert(data.holiday && data.holiday.isHoliday === true, "Gazetted holiday flagged in calendar");
    assert(data.holiday.name === "Republic Day", `Identified as Republic Day (got ${data.holiday.name})`);
    assert(data.holiday.category === "NATIONAL_HOLIDAY" || data.holiday.category === "GAZETTED_HOLIDAY", "Recognized as official national holiday");
  } catch (err) {
    assert(false, `Scenario 4 failed: ${err.message}`);
  }

  // =========================================================================
  // SCENARIO 5: Date in Another Month (May 15, 2026 - Summer Season)
  // =========================================================================
  console.log("\n5️⃣ Scenario 5: Date in Another Month (May 15, 2026 - Summer Season)...");
  try {
    const res = await fetch(`${BASE_URL}/api/crowd/${tajSite.id}?date=2026-05-15`);
    assert(res.ok, "API returned HTTP 200 for May 15, 2026");
    const data = await res.json();
    assert(data.date === "2026-05-15", "Target date verified as 2026-05-15");
    assert(data.factors.season !== undefined, "Season / Climate factor is evaluated");
    assert(data.factors.season.seasonName.includes("Summer"), `Summer season evaluated (got: "${data.factors.season.seasonName}")`);
    assert(data.factors.season.multiplier <= 0.85, `Summer heat drop reduces multiplier (got ${data.factors.season.multiplier}x)`);
  } catch (err) {
    assert(false, `Scenario 5 failed: ${err.message}`);
  }

  // =========================================================================
  // SCENARIO 6: Date in Another Year (Christmas 2027-12-25)
  // =========================================================================
  console.log("\n6️⃣ Scenario 6: Date in Another Year (Christmas 2027-12-25)...");
  try {
    const res = await fetch(`${BASE_URL}/api/crowd/${tajSite.id}?date=2027-12-25`);
    assert(res.ok, "API returned HTTP 200 for Christmas 2027-12-25");
    const data = await res.json();
    assert(data.date === "2027-12-25", "Multi-year engine processed 2027 date");
    assert(data.holiday.isHoliday === true && data.holiday.name === "Christmas Day", "Christmas 2027 recognized in multi-year calendar");
    assert(data.estimatedVisitorsRange && data.estimatedVisitorsRange.max > 0, "Daily visitor range projected for 2027");
  } catch (err) {
    assert(false, `Scenario 6 failed: ${err.message}`);
  }

  // =========================================================================
  // SCENARIO 7: Historical Recorded Date (Oct 15, 2026 from SQLite CrowdHistory)
  // =========================================================================
  console.log("\n7️⃣ Scenario 7: Historical Recorded Date (2026-10-15)...");
  try {
    const res = await fetch(`${BASE_URL}/api/crowd/${tajSite.id}?date=2026-10-15`);
    assert(res.ok, "API returned HTTP 200 for historical date 2026-10-15");
    const data = await res.json();
    assert(data.isHistoricalRecorded === true, "isHistoricalRecorded flag is TRUE from CrowdHistory SQLite table");
    assert(data.confidence.score === 98, `Confidence score is 98% for verified archival telemetry (got ${data.confidence.score}%)`);
    assert(data.explanation.includes("historical record") || data.explanation.includes("telemetry"), "Explanation references verified archival gate telemetry");
  } catch (err) {
    assert(false, `Scenario 7 failed: ${err.message}`);
  }

  // =========================================================================
  // SCENARIO 8: Far-Future Date (July 20, 2028)
  // =========================================================================
  console.log("\n8️⃣ Scenario 8: Far-Future Date (2028-07-20)...");
  try {
    const res = await fetch(`${BASE_URL}/api/crowd/${tajSite.id}?date=2028-07-20`);
    assert(res.ok, "API returned HTTP 200 for far-future date 2028-07-20");
    const data = await res.json();
    assert(data.isHistoricalRecorded === false, "Far future date is marked as predictive estimate");
    assert(data.confidence.score <= 75, `Confidence score indicates model estimate (Score: ${data.confidence.score}%)`);
    assert(data.weather.isEstimate === true, "Transparent weather horizon estimate flagged for far future");
    assert(data.weather.description.includes("Historical Climate Estimate"), "Weather description explicitly labels Historical Climate Estimate");
  } catch (err) {
    assert(false, `Scenario 8 failed: ${err.message}`);
  }

  // =========================================================================
  // SCENARIO 9: Destination Switching & Destination-Specific Overrides
  // =========================================================================
  console.log("\n9️⃣ Scenario 9: Destination-Specific Overrides (Gurpurab 2026-11-24 & Konark Dance Festival 2026-12-02)...");
  try {
    // 9a. Gurpurab at Golden Temple vs Taj Mahal
    const resGolden = await fetch(`${BASE_URL}/api/crowd/${goldenSite.id}?date=2026-11-24`);
    const dataGolden = await resGolden.json();
    assert(dataGolden.holiday.isHoliday === true, "Golden Temple on Gurpurab 2026-11-24 is marked holiday");
    assert(dataGolden.holiday.isDestinationSpecific === true, "Gurpurab recognized as destination-specific override for Golden Temple");
    assert(dataGolden.holiday.surgeMultiplier === 1.95, `Gurpurab multiplier is 1.95x for Golden Temple (got ${dataGolden.holiday.surgeMultiplier}x)`);

    // Taj Mahal on same date should NOT have 1.95x Golden Temple override
    const resTajSameDay = await fetch(`${BASE_URL}/api/crowd/${tajSite.id}?date=2026-11-24`);
    const dataTajSameDay = await resTajSameDay.json();
    assert(dataTajSameDay.holiday.isDestinationSpecific === false, "Gurpurab does NOT apply destination-specific override to Taj Mahal");

    // 9b. Konark Dance Festival (Dec 2, 2026) at Konark Sun Temple
    const resKonark = await fetch(`${BASE_URL}/api/crowd/${konarkSite.id}?date=2026-12-02`);
    const dataKonark = await resKonark.json();
    assert(dataKonark.holiday.isHoliday === true, "Konark Sun Temple on Dec 2 is marked holiday");
    assert(dataKonark.holiday.name.includes("Konark Dance Festival"), `Identified Konark Dance Festival (got ${dataKonark.holiday.name})`);
    assert(dataKonark.holiday.isDestinationSpecific === true, "Konark Dance Festival is destination-specific to Konark");
  } catch (err) {
    assert(false, `Scenario 9 failed: ${err.message}`);
  }

  // =========================================================================
  // SCENARIO 10: Changing Dates Updates Crowd Prediction & Alternative Dates
  // =========================================================================
  console.log("\n🔟 Scenario 10: Dynamic Date Changing Updates Predictions & Alternatives...");
  try {
    // High crowd weekend date (Sunday 2026-11-22)
    const resSunday = await fetch(`${BASE_URL}/api/crowd/${tajSite.id}?date=2026-11-22`);
    const dataSunday = await resSunday.json();

    // Normal weekday (Tuesday 2026-12-01)
    const resWeekday = await fetch(`${BASE_URL}/api/crowd/${tajSite.id}?date=2026-12-01`);
    const dataWeekday = await resWeekday.json();

    assert(dataSunday.occupancyPercent > dataWeekday.occupancyPercent, `Weekend occupancy (${dataSunday.occupancyPercent}%) > Weekday occupancy (${dataWeekday.occupancyPercent}%)`);
    assert(Array.isArray(dataSunday.alternativeDates) && dataSunday.alternativeDates.length > 0, "Alternative dates returned for high-crowd day");

    const alt = dataSunday.alternativeDates[0];
    assert(alt.dateStr && alt.occupancyPercent < dataSunday.occupancyPercent, `Alternative date ${alt.dateStr} offers lower occupancy (${alt.occupancyPercent}% vs ${dataSunday.occupancyPercent}%)`);
    assert(alt.calmerPercent > 0, `Alternative date footfall savings indicated: -${alt.calmerPercent}%`);
  } catch (err) {
    assert(false, `Scenario 10 failed: ${err.message}`);
  }

  // =========================================================================
  // SCENARIO 11: Booking Restrictions for Past Dates
  // =========================================================================
  console.log("\n1️⃣1️⃣ Scenario 11: Booking Restrictions for Past Dates...");
  try {
    // Query /api/slots for past date
    const resPast = await fetch(`${BASE_URL}/api/slots?siteId=${tajSite.id}&date=2026-10-15`);
    assert(resPast.ok, "API returned HTTP 200 for past date slot check");
    const dataPast = await resPast.json();
    assert(dataPast.isPastDate === true, "isPastDate is explicitly TRUE for 2026-10-15");
    assert(dataPast.bookable === false, "bookable is explicitly FALSE for past date");
    assert(Array.isArray(dataPast.slots) && dataPast.slots.length === 0, "Slots array is empty for past date");
    assert(typeof dataPast.pastDateNotice === "string" || typeof dataPast.message === "string", `Past date notice returned: "${dataPast.pastDateNotice || dataPast.message}"`);
    assert(dataPast.forecastData !== undefined, "Historical crowd intelligence is preserved for research & analysis");

    // Query /api/slots for future date
    const resFuture = await fetch(`${BASE_URL}/api/slots?siteId=${tajSite.id}&date=2026-12-10`);
    const dataFuture = await resFuture.json();
    assert(dataFuture.isPastDate === false, "isPastDate is FALSE for future date 2026-12-10");
    assert(dataFuture.bookable === true, "bookable is TRUE for future date");
    assert(dataFuture.slots.length > 0, `Future date offers active bookable slots (${dataFuture.slots.length} slots)`);
  } catch (err) {
    assert(false, `Scenario 11 failed: ${err.message}`);
  }

  // =========================================================================
  // SCENARIO 12: Prediction Confidence Scoring & Weather Horizon Transparency
  // =========================================================================
  console.log("\n1️⃣2️⃣ Scenario 12: Prediction Confidence & Weather Horizon Transparency...");
  try {
    // 12a. Near term (<= 7 days from today)
    const today = new Date();
    const nearDate = new Date(today);
    nearDate.setDate(today.getDate() + 3);
    const nearDateStr = nearDate.toISOString().split("T")[0];

    const resNear = await fetch(`${BASE_URL}/api/crowd/${tajSite.id}?date=${nearDateStr}`);
    const dataNear = await resNear.json();
    assert(dataNear.confidence.score >= 90, `Near-term confidence score is high: ${dataNear.confidence.score}% (Label: ${dataNear.confidence.label})`);

    // 12b. Distant date (> 14 days)
    const farDate = new Date(today);
    farDate.setDate(today.getDate() + 45);
    const farDateStr = farDate.toISOString().split("T")[0];

    const resFar = await fetch(`${BASE_URL}/api/crowd/${tajSite.id}?date=${farDateStr}`);
    const dataFar = await resFar.json();
    assert(dataFar.weather.isEstimate === true, "Weather isEstimate is true for date beyond 14 days");
    assert(dataFar.weather.description.includes("Historical Climate Estimate"), `Weather description states Historical Climate Estimate: "${dataFar.weather.description}"`);
  } catch (err) {
    assert(false, `Scenario 12 failed: ${err.message}`);
  }

  // =========================================================================
  // SUMMARY
  // =========================================================================
  console.log("\n==================================================================");
  console.log(`📊 TEST SUITE SUMMARY: ${passed} PASSED, ${failed} FAILED`);
  console.log("==================================================================");

  if (failed > 0) {
    process.exit(1);
  } else {
    console.log("🎉 ALL 12 SCENARIOS PASSED WITH FULL INTEGRITY!");
  }
}

runSmartDateCrowdTests();
