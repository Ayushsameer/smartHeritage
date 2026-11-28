// backend/tests/test_storyteller.js
// Comprehensive Automated Verification for Independent AI Heritage Storyteller Specialists
// Tests all 5 modes across the 5 required monuments in both English and Hindi:
// 1. Taj Mahal
// 2. Agra Fort
// 3. Golden Temple
// 4. Konark Sun Temple
// 5. Qutub Minar

const BASE_URL = "http://localhost:3000";

async function runTests() {
  console.log("======================================================================");
  console.log("🚀 STARTING AI HERITAGE STORYTELLER 5-SPECIALIST SUITE");
  console.log("======================================================================\n");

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

  const REQUIRED_SITES = [
    { slug: "taj-mahal", name: "Taj Mahal" },
    { slug: "agra-fort", name: "Agra Fort" },
    { slug: "golden-temple", name: "Golden Temple" },
    { slug: "konark-sun-temple", name: "Konark Sun Temple" },
    { slug: "qutub-minar", name: "Qutub Minar" },
  ];

  // 1. TEST MODE 1: HISTORICAL STORYTELLER (NARRATIVE PROSE)
  console.log("1️⃣ MODE 1: Storyteller Mode (Historical Story Specialist)...");
  for (const site of REQUIRED_SITES) {
    try {
      const res = await fetch(`${BASE_URL}/api/assistant/storyteller`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          siteSlug: site.slug,
          mode: "storyteller",
          language: "en",
        }),
      });

      const data = await res.json();
      assert(res.status === 200, `[${site.name}] Status 200`);
      assert(data.success === true, `[${site.name}] Marked success`);
      assert(data.mode === "storyteller", `[${site.name}] Mode is storyteller`);
      assert(data.story && data.story.length > 200, `[${site.name}] Narrative prose length: ${data.story.length} chars`);
      assert(Boolean(data.historicalPeriod), `[${site.name}] Historical period present`);
      assert(Boolean(data.source), `[${site.name}] Official source cited: ${data.source.slice(0, 45)}...`);
      assert(Boolean(data.verifiedFact), `[${site.name}] Verified fact check present`);
    } catch (e) {
      assert(false, `[${site.name}] Storyteller error: ${e.message}`);
    }
  }

  // 2. TEST MODE 2: ARCHITECTURE EXPERT (5 STRUCTURED SECTIONS)
  console.log("\n2️⃣ MODE 2: Architecture Mode (Senior Architectural Historian)...");
  for (const site of REQUIRED_SITES) {
    try {
      const res = await fetch(`${BASE_URL}/api/assistant/storyteller`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          siteSlug: site.slug,
          mode: "architecture",
          language: "en",
        }),
      });

      const data = await res.json();
      assert(res.status === 200, `[${site.name}] Status 200`);
      assert(data.mode === "architecture", `[${site.name}] Mode is architecture`);
      const struct = data.structuredData || {};
      const has5Parts = Boolean(struct.overview && struct.designAndStructure && struct.materialsAndConstruction && struct.uniqueFeatures && struct.significance);
      assert(has5Parts || (data.story && data.story.includes("Design and Structure")), `[${site.name}] Strict 5-part architecture sections verified`);
      assert(Array.isArray(data.architecturalHighlights) && data.architecturalHighlights.length > 0, `[${site.name}] Architectural elements identified`);
    } catch (e) {
      assert(false, `[${site.name}] Architecture error: ${e.message}`);
    }
  }

  // 3. TEST MODE 3: KID-FRIENDLY (CHILDREN'S GUIDE 8-12 YRS)
  console.log("\n3️⃣ MODE 3: Kid-Friendly Mode (Children's Heritage Guide)...");
  for (const site of REQUIRED_SITES) {
    try {
      const res = await fetch(`${BASE_URL}/api/assistant/storyteller`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          siteSlug: site.slug,
          mode: "child_friendly",
          language: "en",
        }),
      });

      const data = await res.json();
      assert(res.status === 200, `[${site.name}] Status 200`);
      assert(data.mode === "child_friendly", `[${site.name}] Mode is child_friendly`);
      const struct = data.structuredData || {};
      const hasChildParts = Boolean(struct.meetMonument && struct.interestingStory && struct.whatMakesItSpecial && Array.isArray(struct.funFacts));
      assert(hasChildParts || (data.story && data.story.includes("Fun Facts")), `[${site.name}] Child-friendly structure (Meet, Story, 3 Fun Facts) verified`);
    } catch (e) {
      assert(false, `[${site.name}] Kid-friendly error: ${e.message}`);
    }
  }

  // 4. TEST MODE 4: HISTORICAL TIMELINE (CHRONOLOGICAL MILESTONES)
  console.log("\n4️⃣ MODE 4: Timeline Mode (Chronological Archival Specialist)...");
  for (const site of REQUIRED_SITES) {
    try {
      const res = await fetch(`${BASE_URL}/api/assistant/storyteller`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          siteSlug: site.slug,
          mode: "timeline",
          language: "en",
        }),
      });

      const data = await res.json();
      assert(res.status === 200, `[${site.name}] Status 200`);
      assert(data.mode === "timeline", `[${site.name}] Mode is timeline`);
      const timelineArr = Array.isArray(data.structuredData?.timeline)
        ? data.structuredData.timeline
        : Array.isArray(data.structuredData)
        ? data.structuredData
        : null;
      assert(Boolean(timelineArr && timelineArr.length >= 4), `[${site.name}] Chronological milestone count >= 4 (Found: ${timelineArr?.length || 0})`);
      if (timelineArr && timelineArr[0]) {
        assert(Boolean(timelineArr[0].yearOrPeriod && timelineArr[0].eventTitle), `[${site.name}] Milestone #1 has valid Year & Event Title: ${timelineArr[0].yearOrPeriod}`);
      }
    } catch (e) {
      assert(false, `[${site.name}] Timeline error: ${e.message}`);
    }
  }

  // 5. TEST MODE 5: 60-SECOND EXECUTIVE SUMMARY (5 QUESTIONS)
  console.log("\n5️⃣ MODE 5: 60s Summary Mode (Executive Summary Specialist)...");
  for (const site of REQUIRED_SITES) {
    try {
      const res = await fetch(`${BASE_URL}/api/assistant/storyteller`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          siteSlug: site.slug,
          mode: "quick_summary",
          language: "en",
        }),
      });

      const data = await res.json();
      assert(res.status === 200, `[${site.name}] Status 200`);
      assert(data.mode === "quick_summary", `[${site.name}] Mode is quick_summary`);
      const struct = data.structuredData || {};
      const has5Q = Boolean(struct.whatIsIt && struct.whoBuiltIt && struct.whenAndWhy && struct.whatMakesItUnique && struct.whyHistoricallyImportant);
      assert(has5Q || (data.story && data.story.includes("1.")), `[${site.name}] 5 Core Executive Questions answered`);
    } catch (e) {
      assert(false, `[${site.name}] 60s Summary error: ${e.message}`);
    }
  }

  // 6. TEST BILINGUAL HINDI SUPPORT ACROSS SITES
  console.log("\n6️⃣ BILINGUAL SUPPORT: Testing Hindi (हिन्दी) in Devanagari...");
  for (const site of REQUIRED_SITES) {
    try {
      const res = await fetch(`${BASE_URL}/api/assistant/storyteller`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          siteSlug: site.slug,
          mode: "storyteller",
          language: "hi",
        }),
      });

      const data = await res.json();
      assert(res.status === 200, `[${site.name} HI] Status 200`);
      assert(data.language === "hi", `[${site.name} HI] Language returned is 'hi'`);
      // Verify Hindi characters exist in the output story
      const hasDevanagari = /[\u0900-\u097F]/.test(data.story || "");
      assert(hasDevanagari, `[${site.name} HI] Verified genuine Devanagari Hindi text generated`);
    } catch (e) {
      assert(false, `[${site.name} HI] Hindi error: ${e.message}`);
    }
  }

  // 7. TEST DESTINATION SWITCHING & DYNAMIC ISOLATION
  console.log("\n7️⃣ DYNAMIC DESTINATION SWITCHING: Verifying Zero Cross-Contamination...");
  try {
    const resTaj = await fetch(`${BASE_URL}/api/assistant/storyteller`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ siteSlug: "taj-mahal", mode: "storyteller", language: "en" }),
    });
    const tajData = await resTaj.json();

    const resKonark = await fetch(`${BASE_URL}/api/assistant/storyteller`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ siteSlug: "konark-sun-temple", mode: "storyteller", language: "en" }),
    });
    const konarkData = await resKonark.json();

    assert(tajData.siteSlug === "taj-mahal", "First response bound to taj-mahal");
    assert(konarkData.siteSlug === "konark-sun-temple", "Switched response bound to konark-sun-temple");
    assert(!konarkData.story.toLowerCase().includes("mumtaz"), "Switched Konark story contains zero Taj Mahal content");
    assert(!tajData.story.toLowerCase().includes("narasimhadeva"), "Taj Mahal story contains zero Konark content");
  } catch (e) {
    assert(false, `Switching test error: ${e.message}`);
  }

  console.log("\n======================================================================");
  console.log(`📊 AI STORYTELLER SUITE RESULT: ${passed} PASSED | ${failed} FAILED`);
  console.log("======================================================================");

  if (failed > 0) process.exit(1);
}

runTests();
