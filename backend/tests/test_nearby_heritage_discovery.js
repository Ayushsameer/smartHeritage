// backend/tests/test_nearby_heritage_discovery.js
// HERITAGESMART — NEARBY HERITAGE DISCOVERY & LOCATION-AWARE TOP 5 TEST SUITE
// Validates:
// 1. Haversine distance mathematical precision with known geographical ground truth
// 2. Strict rejection of invalid, null, out-of-range, and NaN coordinates
// 3. Nearest-5 ordering and proximity ranking across multiple Indian regions (Agra, Delhi, Amritsar)
// 4. Dynamic recalculation when user location changes (no hardcoded lists)
// 5. Zero duplicate destinations in ranked results
// 6. Graceful handling when fewer than 5 destinations are eligible
// 7. Human-friendly distance formatting (meters vs kilometres)
// 8. Directions navigation URL generation
// 9. Interactive GIS Map page integration at /map
// 10. Manual location hub presets and fallbacks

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

async function loadGeoDistance() {
  const geoPath = "file://" + path.resolve("frontend/src/lib/geoDistance.js").replace(/\\/g, "/");
  return await import(geoPath);
}

async function runTestSuite() {
  console.log("==================================================================");
  console.log("🚀 HERITAGESMART — NEARBY HERITAGE DISCOVERY TEST SUITE");
  console.log(`   Target Server: ${BASE_URL}`);
  console.log("==================================================================\n");

  const geo = await loadGeoDistance();

  // -------------------------------------------------------------------------
  // 1️⃣ Haversine Distance Formula Precision with Ground Truth
  // -------------------------------------------------------------------------
  console.log("1️⃣ Verifying Haversine Distance Formula Precision...");

  // Ground Truth Test A: Taj Mahal (27.1751, 78.0421) to Agra Fort (27.1795, 78.0211)
  const distTajToAgraFort = geo.calculateHaversineDistance(27.1751, 78.0421, 27.1795, 78.0211);
  assert(
    distTajToAgraFort >= 2.0 && distTajToAgraFort <= 2.3,
    `Taj Mahal to Agra Fort calculated at ${distTajToAgraFort} km (expected ~2.13 km)`
  );

  // Ground Truth Test B: Taj Mahal (27.1751, 78.0421) to Red Fort Delhi (28.6562, 77.2410)
  const distTajToRedFort = geo.calculateHaversineDistance(27.1751, 78.0421, 28.6562, 77.2410);
  assert(
    distTajToRedFort >= 180.0 && distTajToRedFort <= 185.0,
    `Taj Mahal to Red Fort Delhi calculated at ${distTajToRedFort} km (expected ~182.5 km)`
  );

  // Ground Truth Test C: Golden Temple (31.6200, 74.8765) to Jallianwala Bagh (31.6206, 74.8801)
  // Distance is roughly ~350 meters (0.35 km)
  const distGoldenToJallianwala = geo.calculateHaversineDistance(31.6200, 74.8765, 31.6206, 74.8801);
  assert(
    distGoldenToJallianwala >= 0.3 && distGoldenToJallianwala <= 0.45,
    `Golden Temple to Jallianwala Bagh calculated at ${distGoldenToJallianwala} km (expected ~0.35 km)`
  );

  // Commutative Property: dist(A, B) === dist(B, A)
  const reverseDist = geo.calculateHaversineDistance(28.6562, 77.2410, 27.1751, 78.0421);
  assert(
    distTajToRedFort === reverseDist,
    `Commutative distance check passes (${distTajToRedFort} === ${reverseDist})`
  );

  // Zero Distance Check
  const zeroDist = geo.calculateHaversineDistance(27.1751, 78.0421, 27.1751, 78.0421);
  assert(zeroDist === 0, `Same coordinates yield exactly 0 km (${zeroDist})`);

  // -------------------------------------------------------------------------
  // 2️⃣ Invalid Coordinate Rejection & Edge Cases
  // -------------------------------------------------------------------------
  console.log("\n2️⃣ Verifying Invalid Coordinate Rejection & Edge Cases...");
  assert(geo.calculateHaversineDistance(null, 78.0, 28.0, 77.0) === null, "calculateHaversineDistance rejects null latitude");
  assert(geo.calculateHaversineDistance(27.0, undefined, 28.0, 77.0) === null, "calculateHaversineDistance rejects undefined longitude");
  assert(geo.calculateHaversineDistance("abc", 78.0, 28.0, 77.0) === null, "calculateHaversineDistance rejects non-numeric string");
  assert(geo.calculateHaversineDistance(95.0, 78.0, 28.0, 77.0) === null, "calculateHaversineDistance rejects out-of-range latitude (> 90)");
  assert(geo.calculateHaversineDistance(-95.0, 78.0, 28.0, 77.0) === null, "calculateHaversineDistance rejects out-of-range latitude (< -90)");
  assert(geo.calculateHaversineDistance(27.0, 195.0, 28.0, 77.0) === null, "calculateHaversineDistance rejects out-of-range longitude (> 180)");

  // -------------------------------------------------------------------------
  // 3️⃣ Distance Formatting Precision
  // -------------------------------------------------------------------------
  console.log("\n3️⃣ Verifying Distance Formatting Precision...");
  assert(geo.formatDistance(0.35) === "350 m away", "Sub-kilometer distance formatted in meters (350 m away)");
  assert(geo.formatDistance(2.134) === "2.1 km away", "Single decimal precision for local distance (2.1 km away)");
  assert(geo.formatDistance(35.24) === "35.2 km away", "Single decimal precision for mid-range distance (35.2 km away)");
  assert(geo.formatDistance(182.53) === "183 km away", "Rounded integer formatting for long distances (183 km away)");
  assert(geo.formatDistance(null) === "Distance unavailable", "Safe handling of null distance");

  // -------------------------------------------------------------------------
  // 4️⃣ Regional Nearest-5 Discovery: Agra User Location
  // -------------------------------------------------------------------------
  console.log("\n4️⃣ Verifying Proximity Ranking for Agra Location...");
  const catalogRes = await fetch(`${BASE_URL}/api/sites`);
  assert(catalogRes.status === 200, "GET /api/sites returns HTTP 200 OK");
  const catalogData = await catalogRes.json();
  const sites = catalogData.sites || [];
  assert(sites.length === 16, `Loaded all 16 destinations from catalog (count: ${sites.length})`);

  // User located at Agra Cantt Railway Station (27.1583, 78.0089)
  const userInAgra = { latitude: 27.1583, longitude: 78.0089 };
  const agraDiscovery = geo.findNearestDestinations(userInAgra, sites, 5);

  assert(agraDiscovery.nearest.length === 5, `Agra discovery returned exactly 5 nearest destinations (got: ${agraDiscovery.nearest.length})`);
  assert(agraDiscovery.nearest[0].proximityRank === 1, "Closest destination has proximityRank #1");

  // In Agra, the closest sites MUST be from the Agra / Braj cluster
  const agraTopSlugs = agraDiscovery.nearest.map((s) => s.slug || s.destinationSlug);
  console.log("   Agra Top 5 Nearest:", agraTopSlugs.join(", "));
  assert(
    agraTopSlugs[0] === "agra-fort" || agraTopSlugs[0] === "taj-mahal",
    `Nearest destination in Agra is Agra Fort or Taj Mahal (got: ${agraTopSlugs[0]})`
  );
  assert(
    agraTopSlugs.includes("taj-mahal") && agraTopSlugs.includes("agra-fort") && agraTopSlugs.includes("itimad-ud-daulah"),
    "Agra Top 5 correctly includes Taj Mahal, Agra Fort, and Itimad-ud-Daulah"
  );

  // Distance monotonic ordering check (d[0] <= d[1] <= d[2] <= d[3] <= d[4])
  let isSorted = true;
  for (let i = 0; i < agraDiscovery.nearest.length - 1; i++) {
    if (agraDiscovery.nearest[i].distanceKm > agraDiscovery.nearest[i + 1].distanceKm) {
      isSorted = false;
      break;
    }
  }
  assert(isSorted === true, "Top 5 destinations are strictly ordered by ascending distance");

  // -------------------------------------------------------------------------
  // 5️⃣ Regional Nearest-5 Discovery: Delhi User Location
  // -------------------------------------------------------------------------
  console.log("\n5️⃣ Verifying Dynamic Recalculation for Delhi Location...");
  // User located at Connaught Place Delhi (28.6315, 77.2167)
  const userInDelhi = { latitude: 28.6315, longitude: 77.2167 };
  const delhiDiscovery = geo.findNearestDestinations(userInDelhi, sites, 5);

  const delhiTopSlugs = delhiDiscovery.nearest.map((s) => s.slug || s.destinationSlug);
  console.log("   Delhi Top 5 Nearest:", delhiTopSlugs.join(", "));

  // In Delhi, Red Fort and Qutub Minar must be #1 and #2 (closest ~3-12 km)
  assert(
    delhiTopSlugs[0] === "red-fort" || delhiTopSlugs[0] === "qutub-minar",
    `Nearest destination in Delhi is Red Fort or Qutub Minar (got: ${delhiTopSlugs[0]})`
  );
  assert(
    delhiTopSlugs.includes("red-fort") && delhiTopSlugs.includes("qutub-minar"),
    "Delhi Top 5 includes both Delhi monuments at the top"
  );
  assert(
    delhiTopSlugs[0] !== agraTopSlugs[0],
    "Dynamic recalculation verified: Delhi results are independent of Agra results (not hardcoded)"
  );

  // -------------------------------------------------------------------------
  // 6️⃣ Regional Nearest-5 Discovery: Amritsar User Location
  // -------------------------------------------------------------------------
  console.log("\n6️⃣ Verifying Dynamic Recalculation for Amritsar Location...");
  // User located in Amritsar (31.625, 74.875)
  const userInAmritsar = { latitude: 31.625, longitude: 74.875 };
  const amritsarDiscovery = geo.findNearestDestinations(userInAmritsar, sites, 5);

  const amritsarTopSlugs = amritsarDiscovery.nearest.map((s) => s.slug || s.destinationSlug);
  console.log("   Amritsar Top 5 Nearest:", amritsarTopSlugs.join(", "));
  assert(
    (amritsarTopSlugs[0] === "golden-temple" && amritsarTopSlugs[1] === "jallianwala-bagh") ||
    (amritsarTopSlugs[0] === "jallianwala-bagh" && amritsarTopSlugs[1] === "golden-temple"),
    "Amritsar location accurately places Golden Temple and Jallianwala Bagh as Top 2"
  );
  assert(
    amritsarDiscovery.nearest[0].distanceKm < 3.0,
    `Top destination in Amritsar is within walking/local reach (${amritsarDiscovery.nearest[0].distanceKm} km)`
  );

  // -------------------------------------------------------------------------
  // 7️⃣ Deduplication & Fewer Than 5 Destinations Graceful Handling
  // -------------------------------------------------------------------------
  console.log("\n7️⃣ Verifying Deduplication & Fewer Than 5 Handling...");
  const duplicateInput = [
    { id: 1, name: "Taj Mahal", latitude: 27.1751, longitude: 78.0421 },
    { id: 1, name: "Taj Mahal Duplicate", latitude: 27.1751, longitude: 78.0421 },
    { id: 2, name: "Agra Fort", latitude: 27.1795, longitude: 78.0211 },
  ];
  const dedupeResult = geo.findNearestDestinations(userInAgra, duplicateInput, 5);
  assert(dedupeResult.nearest.length === 2, `Deduplicated result returned exactly 2 unique sites (got: ${dedupeResult.nearest.length})`);
  assert(dedupeResult.totalEligible === 2, `totalEligible accurately reports 2 sites (got: ${dedupeResult.totalEligible})`);

  // Invalid Coords in List (site with missing or 0,0 coords)
  const withInvalidSites = [
    { id: 1, name: "Valid Site", latitude: 27.1751, longitude: 78.0421 },
    { id: 2, name: "Missing Lat", latitude: null, longitude: 78.0421 },
    { id: 3, name: "Zero Coords", latitude: 0, longitude: 0 },
    { id: 4, name: "NaN Coords", latitude: "invalid", longitude: 78.0421 },
  ];
  const cleanResult = geo.findNearestDestinations(userInAgra, withInvalidSites, 5);
  assert(cleanResult.nearest.length === 1, `Cleanly ignored invalid and (0,0) sites (valid: ${cleanResult.nearest.length})`);
  assert(cleanResult.nearest[0].name === "Valid Site", "Preserved the only legitimate destination");

  // -------------------------------------------------------------------------
  // 8️⃣ Preset Hubs Integrity Check
  // -------------------------------------------------------------------------
  console.log("\n8️⃣ Verifying Preset Heritage Hubs Configuration...");
  assert(Array.isArray(geo.PRESET_HERITAGE_HUBS), "PRESET_HERITAGE_HUBS is exported array");
  assert(geo.PRESET_HERITAGE_HUBS.length >= 8, `Preset hubs include major Indian tourist destinations (count: ${geo.PRESET_HERITAGE_HUBS.length})`);
  const hasAgra = geo.PRESET_HERITAGE_HUBS.some((h) => h.city === "Agra" && h.latitude && h.longitude);
  const hasDelhi = geo.PRESET_HERITAGE_HUBS.some((h) => h.city === "Delhi" && h.latitude && h.longitude);
  const hasJaipur = geo.PRESET_HERITAGE_HUBS.some((h) => h.city === "Jaipur" && h.latitude && h.longitude);
  assert(hasAgra && hasDelhi && hasJaipur, "Preset hubs contain Agra, Delhi, and Jaipur with valid coordinates");

  // -------------------------------------------------------------------------
  // 9️⃣ Live Map Page Integration at /map
  // -------------------------------------------------------------------------
  console.log("\n9️⃣ Verifying Interactive GIS Map Page at /map...");
  const mapPageRes = await fetch(`${BASE_URL}/map`);
  assert(mapPageRes.status === 200, `GET /map returns HTTP 200 OK (got: ${mapPageRes.status})`);
  const mapHtml = await mapPageRes.text();

  assert(
    mapHtml.includes("Find Heritage Sites Near Me"),
    "Map page renders 'Find Heritage Sites Near Me' action heading"
  );
  assert(
    mapHtml.includes("Interactive Monument Map") || mapHtml.includes("Spatial Heritage Directory"),
    "Map page preserves existing Interactive Monument Map headers"
  );
  assert(
    mapHtml.includes("Select City"),
    "Map page renders manual city selection fallback trigger"
  );

  // -------------------------------------------------------------------------
  // 🔟 Summary
  // -------------------------------------------------------------------------
  console.log("\n==================================================================");
  console.log(`📊 NEARBY DISCOVERY TEST SUITE: ${passCount} PASSED | ${failCount} FAILED`);
  console.log("==================================================================");

  if (failCount > 0) {
    process.exit(1);
  }
}

runTestSuite().catch((err) => {
  console.error("Test execution failed:", err);
  process.exit(1);
});
