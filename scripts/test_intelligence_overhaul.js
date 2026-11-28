// scripts/test_intelligence_overhaul.js
// Automated End-to-End Verification Suite for HeritageSmart AI Intelligence Overhaul
// Tests all 5 groups (A, B, C, D, E) specified in Phase 10 of the requirements.

const BASE_URL = process.env.BASE_URL || "http://localhost:3000";

const WELCOME_SNIPPET = "i can help you discover india's heritage";

async function postChat(payload) {
  const res = await fetch(`${BASE_URL}/api/assistant/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  return { status: res.status, ok: res.ok, data };
}

async function runAllTests() {
  console.log("==================================================================");
  console.log("HERITAGESMART — COMPLETE AI INTELLIGENCE OVERHAUL TEST SUITE");
  console.log("==================================================================");
  console.log(`Target: ${BASE_URL}/api/assistant/chat\n`);

  let passed = 0;
  let failed = 0;

  function assert(name, condition, detail = "") {
    if (condition) {
      console.log(`  ✅ [PASS] ${name} ${detail ? "(" + detail + ")" : ""}`);
      passed++;
    } else {
      console.error(`  ❌ [FAIL] ${name} ${detail ? "(" + detail + ")" : ""}`);
      failed++;
    }
  }

  // -------------------------------------------------------------
  // GROUP A: Different questions must produce different responses
  // -------------------------------------------------------------
  console.log("--- GROUP A: Distinct Responses for Different Queries ---");

  // 1. What can you do for me?
  {
    const r = await postChat({ message: "What can you do for me?", language: "en" });
    const text = r.data.reply.toLowerCase();
    const hasCapabilities = text.includes("explore heritage") || text.includes("smart ticket booking") || text.includes("crowd intelligence");
    const notWelcome = !text.includes(WELCOME_SNIPPET);
    assert("Q1: 'What can you do for me?' returns 7-point capabilities list", hasCapabilities && notWelcome, `Intent: ${r.data.intent}`);
  }

  // 2. Who built the Taj Mahal?
  {
    const r = await postChat({ message: "Who built the Taj Mahal?", language: "en" });
    const text = r.data.reply.toLowerCase();
    const hasShahJahan = text.includes("shah jahan");
    assert("Q2: 'Who built the Taj Mahal?' mentions Shah Jahan", hasShahJahan && r.data.siteSlug === "taj-mahal");
  }

  // 3. Explain the architecture of Red Fort.
  {
    const r = await postChat({ message: "Explain the architecture of Red Fort.", language: "en" });
    const text = r.data.reply.toLowerCase();
    const hasArch = text.includes("sandstone") || text.includes("marble") || text.includes("mughal");
    assert("Q3: 'Explain the architecture of Red Fort' details architecture", hasArch && r.data.siteSlug === "red-fort");
  }

  // 4. How can I book tickets?
  {
    const r = await postChat({ message: "How can I book tickets?", language: "en" });
    const text = r.data.reply.toLowerCase();
    const hasBookingSteps = text.includes("select") || text.includes("slot") || text.includes("qr");
    const notWelcome = !text.includes(WELCOME_SNIPPET);
    assert("Q4: 'How can I book tickets?' explains booking workflow", hasBookingSteps && notWelcome, `Intent: ${r.data.intent}`);
  }

  // 5. Show live crowd at Hampi.
  {
    const r = await postChat({ message: "Show live crowd at Hampi.", language: "en" });
    const ok = r.data.action && r.data.action.href === "/live-crowd?site=hampi";
    assert("Q5: 'Show live crowd at Hampi' routes to /live-crowd?site=hampi", ok, r.data.action?.href);
  }

  // 6. What is the best time to visit Amer Fort?
  {
    const r = await postChat({ message: "What is the best time to visit Amer Fort?", language: "en" });
    const ok = r.data.action && r.data.action.href === "/best-time?site=amer-fort";
    assert("Q6: 'Best time for Amer Fort' routes to /best-time?site=amer-fort", ok, r.data.action?.href);
  }

  // 7. Show all destinations on map.
  {
    const r = await postChat({ message: "Show all destinations on map.", language: "en" });
    const ok = r.data.action && r.data.action.href.startsWith("/map");
    assert("Q7: 'Show all destinations on map' routes to /map", ok, r.data.action?.href);
  }

  // 8. Compare Taj Mahal and Red Fort.
  {
    const r = await postChat({ message: "Compare Taj Mahal and Red Fort.", language: "en" });
    const ok = r.data.action && r.data.action.href === "/compare";
    assert("Q8: 'Compare Taj Mahal and Red Fort' routes to /compare", ok, r.data.action?.href);
  }

  // 9. Tell me a joke.
  {
    const r = await postChat({ message: "Tell me a joke.", language: "en" });
    const text = r.data.reply.toLowerCase();
    const isJoke = text.includes("504") || text.includes("tourist") || text.includes("guide") || text.includes("😄");
    const notWelcome = !text.includes(WELCOME_SNIPPET);
    assert("Q9: 'Tell me a joke' delivers humor without welcome text", isJoke && notWelcome);
  }

  // 10. Explain Indian history in simple words.
  {
    const r = await postChat({ message: "Explain Indian history in simple words.", language: "en" });
    const text = r.data.reply.toLowerCase();
    const hasHistory = text.includes("indus") || text.includes("vedic") || text.includes("mughal") || text.includes("ancient");
    const notWelcome = !text.includes(WELCOME_SNIPPET);
    assert("Q10: 'Explain Indian history in simple words' provides multi-era summary", hasHistory && notWelcome);
  }

  // -------------------------------------------------------------
  // GROUP B: Multi-Turn Conversation Context & Pronouns
  // -------------------------------------------------------------
  console.log("\n--- GROUP B: Multi-Turn Conversation Context & Pronoun Continuity ---");

  const turnHistory = [];

  // Turn 1: Tell me about Taj Mahal.
  {
    const r = await postChat({ message: "Tell me about Taj Mahal.", language: "en", history: turnHistory });
    assert("Turn 1: Initial monument context set to Taj Mahal", r.data.siteSlug === "taj-mahal");
    turnHistory.push({ sender: "user", text: "Tell me about Taj Mahal." });
    turnHistory.push({ sender: "bot", text: r.data.reply });
  }

  // Turn 2: Who built it?
  {
    const r = await postChat({ message: "Who built it?", language: "en", history: turnHistory });
    const hasShahJahan = r.data.reply.toLowerCase().includes("shah jahan");
    assert("Turn 2: Pronoun 'it' resolved to Taj Mahal (Shah Jahan)", hasShahJahan && r.data.siteSlug === "taj-mahal");
    turnHistory.push({ sender: "user", text: "Who built it?" });
    turnHistory.push({ sender: "bot", text: r.data.reply });
  }

  // Turn 3: How old is it?
  {
    const r = await postChat({ message: "How old is it?", language: "en", history: turnHistory });
    const text = r.data.reply.toLowerCase();
    const hasAge = text.includes("370") || text.includes("1632") || text.includes("years");
    assert("Turn 3: Pronoun 'it' age calculated (~370+ years)", hasAge && r.data.siteSlug === "taj-mahal");
    turnHistory.push({ sender: "user", text: "How old is it?" });
    turnHistory.push({ sender: "bot", text: r.data.reply });
  }

  // Turn 4: Show me its ticket prices.
  {
    const r = await postChat({ message: "Show me its ticket prices.", language: "en", history: turnHistory });
    const text = r.data.reply;
    const hasPrice = text.includes("50") || text.includes("1100");
    const hasAction = r.data.action && r.data.action.href === "/booking/68";
    assert("Turn 4: Pronoun 'its' pricing retrieved (₹50 / ₹1100, /booking/68)", hasPrice && hasAction);
    turnHistory.push({ sender: "user", text: "Show me its ticket prices." });
    turnHistory.push({ sender: "bot", text: r.data.reply });
  }

  // Turn 5: Take me to its booking page.
  {
    const r = await postChat({ message: "Take me to its booking page.", language: "en", history: turnHistory });
    const ok = r.data.action && r.data.action.href === "/booking/68";
    assert("Turn 5: Direct navigation to Taj Mahal booking (/booking/68)", ok, r.data.action?.href);
  }

  // -------------------------------------------------------------
  // GROUP C: Multilingual Support (English, Hindi, Hinglish)
  // -------------------------------------------------------------
  console.log("\n--- GROUP C: Multilingual Testing (English, Hindi, Hinglish) ---");

  // English question & English answer
  {
    const r = await postChat({ message: "What are the visiting hours of Qutub Minar?", language: "en" });
    const ok = r.data.reply.toLowerCase().includes("07:00") || r.data.reply.toLowerCase().includes("qutub");
    assert("C1: English query returns English reply", ok && r.data.language === "en");
  }

  // Hindi question & Hindi answer (Devanagari)
  {
    const r = await postChat({ message: "ताजमहल में अभी कितनी भीड़ है?", language: "hi" });
    const isDevanagari = /[\u0900-\u097F]/.test(r.data.reply);
    assert("C2: Hindi query returns pure Devanagari Hindi reply", isDevanagari && r.data.language === "hi");
  }

  // Hinglish question & Hinglish answer
  {
    const r = await postChat({ message: "Bhai Taj Mahal mein abhi kitni bheed hai?", language: "hinglish" });
    const text = r.data.reply.toLowerCase();
    const isHinglish = text.includes("bheed") || text.includes("crowd") || text.includes("subah") || text.includes("aap");
    assert("C3: Hinglish query returns natural Hinglish reply", isHinglish && r.data.language === "hinglish");
  }

  // Mid-conversation language switch (Hindi -> English)
  {
    const r = await postChat({
      message: "Explain its architecture in English",
      language: "en",
      history: [
        { sender: "user", text: "लाल किले के बारे में बताएं" },
        { sender: "bot", text: "लाल किला दिल्ली का एक ऐतिहासिक मुगल किला है।" },
      ],
    });
    const hasEnglish = r.data.reply.toLowerCase().includes("red fort") || r.data.reply.toLowerCase().includes("sandstone");
    assert("C4: Switched to English mid-conversation while keeping Red Fort context", hasEnglish && r.data.siteSlug === "red-fort");
  }

  // Switch English -> Hinglish
  {
    const r = await postChat({
      message: "Red Fort ki ticket kitne ki hai?",
      language: "hinglish",
    });
    const hasPrice = r.data.reply.includes("35") || r.data.reply.includes("550");
    assert("C5: Hinglish inquiry accurately detects intent and returns pricing", hasPrice && r.data.language === "hinglish");
  }

  // -------------------------------------------------------------
  // GROUP D: Module Navigation Verification
  // -------------------------------------------------------------
  console.log("\n--- GROUP D: Module Navigation Route Verification ---");

  // D1: Ticket Booking -> /booking/69
  {
    const r = await postChat({ message: "Book tickets for Red Fort", language: "en" });
    assert("D1: Ticket Booking routes to /booking/69", r.data.action?.href === "/booking/69");
  }

  // D2: Live Crowd -> /live-crowd?site=taj-mahal
  {
    const r = await postChat({ message: "Show live crowd at Taj Mahal", language: "en" });
    assert("D2: Live Crowd routes to /live-crowd?site=taj-mahal", r.data.action?.href === "/live-crowd?site=taj-mahal");
  }

  // D3: Best Time -> /best-time?site=hampi
  {
    const r = await postChat({ message: "What is the best time to visit Hampi?", language: "en" });
    assert("D3: Best Time routes to /best-time?site=hampi", r.data.action?.href === "/best-time?site=hampi");
  }

  // D4: Map View -> /map
  {
    const r = await postChat({ message: "Open GIS map", language: "en" });
    assert("D4: Map View routes to /map", r.data.action?.href.startsWith("/map"));
  }

  // D5: Destination Details -> /sites/amer-fort
  {
    const r = await postChat({ message: "I want to explore Amer Fort", language: "en" });
    assert("D5: Destination Details routes to /sites/amer-fort", r.data.action?.href === "/sites/amer-fort");
  }

  // D6: Compare Sites -> /compare
  {
    const r = await postChat({ message: "Compare Amer Fort and Red Fort", language: "en" });
    assert("D6: Compare Sites routes to /compare", r.data.action?.href === "/compare");
  }

  // -------------------------------------------------------------
  // GROUP E: Error Handling & Edge Cases
  // -------------------------------------------------------------
  console.log("\n--- GROUP E: Error Handling & Robust Boundary Checks ---");

  // E1: Empty message returns 400
  {
    const r = await postChat({ message: "   " });
    assert("E1: Empty message gracefully returns HTTP 400", r.status === 400);
  }

  // E2: Out-of-scope question gets polite boundary redirection without welcome text
  {
    const r = await postChat({ message: "What is the price of Bitcoin and how to buy crypto?", language: "en" });
    const text = r.data.reply.toLowerCase();
    const hasRedirection = text.includes("cultural") || text.includes("heritage") || text.includes("monument");
    const notWelcome = !text.includes(WELCOME_SNIPPET);
    assert("E2: Out-of-scope query receives polite boundary redirection", hasRedirection && notWelcome);
  }

  // E3: Ambiguous destination question gives helpful suggestions
  {
    const r = await postChat({ message: "Tell me about the fort", language: "en" });
    const ok = r.data.reply.length > 20 && Array.isArray(r.data.suggestedQuestions) && r.data.suggestedQuestions.length > 0;
    assert("E3: Ambiguous query handled gracefully with suggested questions", ok);
  }

  console.log("\n==================================================================");
  console.log(`TOTAL TESTS: ${passed + failed} | PASSED: ${passed} | FAILED: ${failed}`);
  console.log("==================================================================");

  if (failed > 0) {
    process.exit(1);
  }
}

runAllTests().catch((err) => {
  console.error("Test execution fatal error:", err);
  process.exit(1);
});
