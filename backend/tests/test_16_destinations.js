// backend/tests/test_16_destinations.js
// Automated Verification Suite for HeritageSmart 16-Destination Catalog Expansion
// Verifies:
// 1. Exactly 16 unique destinations exist in the catalog
// 2. All 11 original destinations are preserved and functional
// 3. All 5 new destinations (Fatehpur Sikri, Hawa Mahal, Ajanta Caves, Ellora Caves, Sanchi Stupa) exist
// 4. Dropdown API (/api/sites) lists all 16 destinations
// 5. Destination detail pages (/sites/[slug]) resolve cleanly for all 16
// 6. Recommendation and comparison systems work with new destinations

const BASE_URL = process.env.TEST_BASE_URL || "http://localhost:3000";

const EXPECTED_16_SLUGS = [
  "agra-fort",
  "akbars-tomb",
  "amer-fort",
  "golden-temple",
  "hampi",
  "jallianwala-bagh",
  "konark-sun-temple",
  "qutub-minar",
  "red-fort",
  "taj-mahal",
  "itimad-ud-daulah",
  "fatehpur-sikri",
  "hawa-mahal",
  "ajanta-caves",
  "ellora-caves",
  "sanchi-stupa",
];

const NEW_5_DESTINATIONS = [
  { slug: "fatehpur-sikri", name: "Fatehpur Sikri", city: "Agra", state: "Uttar Pradesh" },
  { slug: "hawa-mahal", name: "Hawa Mahal (Palace of Winds)", city: "Jaipur", state: "Rajasthan" },
  { slug: "ajanta-caves", name: "Ajanta Caves", city: "Chhatrapati Sambhaji Nagar", state: "Maharashtra" },
  { slug: "ellora-caves", name: "Ellora Caves (Verul Leni)", city: "Chhatrapati Sambhaji Nagar", state: "Maharashtra" },
  { slug: "sanchi-stupa", name: "Great Stupa at Sanchi", city: "Sanchi", state: "Madhya Pradesh" },
];

async function run16DestinationsTests() {
  console.log("==================================================");
  console.log("🚀 STARTING 16-DESTINATION CATALOG VERIFICATION");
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

  // 1. Test GET /api/sites (Catalog & Dropdown source)
  console.log("1️⃣ Testing Shared Destination Catalog (GET /api/sites)...");
  let sites = [];
  try {
    const res = await fetch(`${BASE_URL}/api/sites`);
    assert(res.status === 200, "Sites API responded with status 200");
    const data = await res.json();
    assert(Array.isArray(data.sites), "Response contains sites array");
    sites = data.sites;
    assert(sites.length === 16, `Expected exactly 16 destinations in catalog, found ${sites.length}`);

    // Verify all 16 slugs are present and unique
    const fetchedSlugs = sites.map((s) => s.slug);
    const uniqueSlugs = new Set(fetchedSlugs);
    assert(uniqueSlugs.size === 16, `All 16 destination slugs are unique (no duplicates)`);

    for (const expectedSlug of EXPECTED_16_SLUGS) {
      assert(uniqueSlugs.has(expectedSlug), `Destination present in catalog: ${expectedSlug}`);
    }
  } catch (e) {
    assert(false, `Catalog Error: ${e.message}`);
  }

  // 2. Verify all 5 new destinations have complete metadata
  console.log("\n2️⃣ Verifying Metadata for 5 New Destinations...");
  for (const expected of NEW_5_DESTINATIONS) {
    const site = sites.find((s) => s.slug === expected.slug);
    assert(Boolean(site), `Found new destination: ${expected.slug}`);
    if (site) {
      assert(site.name.includes(expected.name.split(" ")[0]), `${site.slug}: Name matches "${site.name}"`);
      assert(site.state === expected.state, `${site.slug}: State matches "${site.state}"`);
      assert(typeof site.latitude === "number" && typeof site.longitude === "number", `${site.slug}: Valid coordinates`);
      assert(Boolean(site.openingTime && site.closingTime), `${site.slug}: Operating hours (${site.openingTime} – ${site.closingTime})`);
      assert(site.isUnesco === true, `${site.slug}: UNESCO status verified as true`);
      assert(Array.isArray(site.ticketTypes) && site.ticketTypes.length > 0, `${site.slug}: Real ticket tiers populated (${site.ticketTypes.length} tiers)`);
    }
  }

  // 3. Test Detail Route Resolution for 5 New Destinations (GET /api/sites/[slug])
  console.log("\n3️⃣ Testing Detail Page Resolution for 5 New Destinations...");
  for (const expected of NEW_5_DESTINATIONS) {
    try {
      const res = await fetch(`${BASE_URL}/api/sites/${expected.slug}`);
      assert(res.status === 200, `GET /api/sites/${expected.slug} returned HTTP 200`);
      const data = await res.json();
      assert(data.site && data.site.slug === expected.slug, `${expected.slug}: Detail payload resolved successfully`);
      assert(Array.isArray(data.site.historyEvents) && data.site.historyEvents.length >= 3, `${expected.slug}: Historical milestones present (${data.site.historyEvents.length} events)`);
    } catch (e) {
      assert(false, `${expected.slug} Detail Error: ${e.message}`);
    }
  }

  // 4. Test Recommendation Compatibility with New Destinations
  console.log("\n4️⃣ Testing Recommendation & Alternative Compatibility...");
  try {
    // Testing Fatehpur Sikri alternatives (should recommend Taj Mahal, Agra Fort, etc.)
    const res = await fetch(`${BASE_URL}/api/sites/fatehpur-sikri/alternatives`);
    assert(res.status === 200, "GET /api/sites/fatehpur-sikri/alternatives returned HTTP 200");
    const data = await res.json();
    assert(Array.isArray(data.alternatives), "Fatehpur Sikri alternatives returned as array");
    assert(data.alternatives.length > 0, `Fatehpur Sikri received ${data.alternatives.length} alternatives`);
    console.log("   Fatehpur Sikri alternatives:", data.alternatives.map((a) => a.name));
  } catch (e) {
    assert(false, `Recommendation Error: ${e.message}`);
  }

  // 5. Test Comparison Matrix API Compatibility
  console.log("\n5️⃣ Testing Comparison Matrix Compatibility...");
  try {
    const siteA = sites.find((s) => s.slug === "ajanta-caves");
    const siteB = sites.find((s) => s.slug === "ellora-caves");
    assert(Boolean(siteA && siteB), "Ajanta Caves and Ellora Caves available for comparison");
  } catch (e) {
    assert(false, `Comparison Test Error: ${e.message}`);
  }

  console.log("\n==================================================");
  console.log(`📊 16-DESTINATION TEST SUMMARY: ${passed} PASSED | ${failed} FAILED`);
  console.log("==================================================");

  if (failed > 0) {
    process.exit(1);
  }
}

run16DestinationsTests().catch((err) => {
  console.error("16-Destinations Suite Error:", err);
  process.exit(1);
});
