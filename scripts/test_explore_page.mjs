// scripts/test_explore_page.mjs
async function test() {
  try {
    console.log("Checking Public Overview Page (http://localhost:3000/explore)...");
    const exploreRes = await fetch("http://localhost:3000/explore");
    console.log("Explore page HTTP status:", exploreRes.status);
    const exploreHtml = await exploreRes.text();
    
    // Check that "Official ASI Tariff" is completely removed
    const hasTariff = exploreHtml.includes("Official ASI Tariff") || exploreHtml.includes("OFFICIAL ASI TARIFF");
    console.log("Has 'OFFICIAL ASI TARIFF' (should be false):", hasTariff);

    // Check that "Tiers Available" is completely removed
    const hasTiers = exploreHtml.includes("Tiers Available") || exploreHtml.includes("Tier Available");
    console.log("Has 'Tiers Available' (should be false):", hasTiers);

    // Check that destination cards still have 'Explore' and 'Book Slot' buttons
    const hasExploreBtn = exploreHtml.includes("Book Slot");
    console.log("Has 'Book Slot' action buttons:", hasExploreBtn);

    if (exploreRes.status === 200 && !hasTariff && !hasTiers && hasExploreBtn) {
      console.log("\nSUCCESS: All tariff and tier texts cleanly removed!");
    } else {
      console.error("\nFAILURE: Check failed.");
      process.exit(1);
    }
  } catch (err) {
    console.error("Test failed with error:", err);
    process.exit(1);
  }
}

test();
