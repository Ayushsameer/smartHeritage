// backend/tests/test_alternatives.js
// Automated Verification Suite for Heritage-Aware Alternative Destination Recommendations
// Tests multi-factor optimization: Intent Preservation, Crowd Delta, Travel Time,
// Operating Hours Feasibility, and Ticket Availability.

const BASE_URL = process.env.TEST_BASE_URL || "http://localhost:3000";

async function runAlternativesTests() {
  console.log("==================================================");
  console.log("🚀 STARTING HERITAGE-AWARE ALTERNATIVES TEST SUITE");
  console.log("==================================================\n");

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

  // 1. Test Taj Mahal Alternatives API
  console.log("1️⃣ Testing Alternatives REST Endpoint (GET /api/sites/taj-mahal/alternatives?occupancy=85)...");
  let alternativesData = null;
  try {
    const res = await fetch(`${BASE_URL}/api/sites/taj-mahal/alternatives?occupancy=85`);
    assert(res.status === 200, "Alternatives API returned HTTP 200");
    alternativesData = await res.json();
    assert(alternativesData.success === true, "Response marked success: true");
    assert(alternativesData.currentSite.name === "Taj Mahal", "Current site identified as Taj Mahal");
    assert(alternativesData.currentSite.currentOccupancy === 85, "Current occupancy set to 85% (congested)");
    assert(alternativesData.currentSite.isCongested === true, "Current site marked as isCongested: true");
    assert(Array.isArray(alternativesData.alternatives), "Alternatives returned as array");
    assert(alternativesData.alternatives.length === 3, `Expected top 3 alternatives, got ${alternativesData.alternatives.length}`);
  } catch (e) {
    assert(false, `API Error: ${e.message}`);
  }

  // 2. Test Mughal Architectural Intent Preservation
  console.log("\n2️⃣ Verifying Architectural Intent Preservation for Taj Mahal...");
  if (alternativesData && alternativesData.alternatives.length > 0) {
    const topAlts = alternativesData.alternatives;
    const topNames = topAlts.map((a) => a.name);
    console.log("   Top Recommended Alternatives:", topNames);

    // Verify Agra Mughal monuments are present in recommendations
    const hasAgraFort = topAlts.some((a) => a.slug === "agra-fort");
    const hasBabyTaj = topAlts.some((a) => a.slug === "itimad-ud-daulah");
    const hasAkbarTomb = topAlts.some((a) => a.slug === "akbars-tomb");

    assert(
      hasAgraFort || hasBabyTaj || hasAkbarTomb,
      "Top alternatives contain Agra Mughal peers (Agra Fort, Baby Taj, or Akbar's Tomb)"
    );

    // Verify first alternative preserves Mughal architectural intent
    const firstAlt = topAlts[0];
    assert(
      Boolean(firstAlt.intentBadge),
      `First alternative has intent badge: "${firstAlt.intentBadge}"`
    );
    assert(
      Boolean(firstAlt.historicalReason && firstAlt.historicalReason.length > 15),
      `Historical reason explains lineage: "${firstAlt.historicalReason.slice(0, 75)}..."`
    );
    assert(
      firstAlt.dynasty.includes("Mughal"),
      `Alternative dynasty preserves Mughal lineage: "${firstAlt.dynasty}"`
    );
  }

  // 3. Test Crowd Relief & Delta Calculations
  console.log("\n3️⃣ Testing Crowd Relief Delta...");
  if (alternativesData && alternativesData.alternatives.length > 0) {
    for (const alt of alternativesData.alternatives) {
      assert(
        typeof alt.crowdDelta === "number",
        `${alt.name}: Crowd delta computed (${alt.crowdDelta}% calmer)`
      );
      assert(
        alt.currentOccupancy < 85,
        `${alt.name}: Occupancy (${alt.currentOccupancy}%) is strictly lower than congested Taj Mahal (85%)`
      );
    }
  }

  // 4. Test Travel Distance & Driving Time
  console.log("\n4️⃣ Testing Travel Distance & Urban Driving Time...");
  if (alternativesData && alternativesData.alternatives.length > 0) {
    for (const alt of alternativesData.alternatives) {
      assert(
        typeof alt.distanceKm === "number" && alt.distanceKm >= 0,
        `${alt.name}: Distance calculated (${alt.distanceKm} km)`
      );
      assert(
        typeof alt.driveMinutes === "number" && alt.driveMinutes > 0,
        `${alt.name}: Driving time modeled (${alt.driveMinutes} minutes)`
      );
      assert(
        Boolean(alt.driveTimeFormatted),
        `${alt.name}: Human-readable transit label: "${alt.driveTimeFormatted}"`
      );
    }
  }

  // 5. Test Operating Hours Feasibility & Ticket Availability
  console.log("\n5️⃣ Testing Operating Hours Feasibility & Time-Slot Availability...");
  if (alternativesData && alternativesData.alternatives.length > 0) {
    for (const alt of alternativesData.alternatives) {
      assert(
        Boolean(alt.feasibility && alt.feasibility.status),
        `${alt.name}: Feasibility status: ${alt.feasibility?.status} (${alt.feasibility?.label})`
      );
      assert(
        Boolean(alt.ticketInfo && alt.ticketInfo.status),
        `${alt.name}: Ticket availability: ${alt.ticketInfo?.statusLabel}`
      );
      assert(
        Boolean(alt.compareUrl && alt.compareUrl.startsWith("/compare")),
        `${alt.name}: Comparison link present: ${alt.compareUrl}`
      );
      assert(
        Boolean(alt.bookingUrl && alt.bookingUrl.startsWith("/booking")),
        `${alt.name}: Direct booking link present: ${alt.bookingUrl}`
      );
    }
  }

  console.log("\n==================================================");
  console.log(`📊 ALTERNATIVES TEST SUMMARY: ${passed} PASSED | ${failed} FAILED`);
  console.log("==================================================");

  if (failed > 0) {
    process.exit(1);
  }
}

runAlternativesTests().catch((err) => {
  console.error("Test Suite Fatal Error:", err);
  process.exit(1);
});
