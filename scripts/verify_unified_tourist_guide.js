// scripts/verify_unified_tourist_guide.js
// Automated End-to-End Verification Suite for HeritageSmart Unified AI Tourist Guide
// Tests all 20 scenarios specified in Section 12 of the requirements.

const BASE_URL = process.env.BASE_URL || "http://localhost:3000";

const SCENARIOS = [
  {
    id: 1,
    name: "General Historical Question",
    payload: { message: "Who built the Taj Mahal and why?", language: "en" },
    validate: (res) => {
      const ok = res.reply.toLowerCase().includes("shah jahan") || res.reply.toLowerCase().includes("mumtaz");
      return { pass: ok, detail: `Found Shah Jahan / Mumtaz: ${ok}` };
    },
  },
  {
    id: 2,
    name: "Architecture Question",
    payload: { message: "Explain the architecture and materials of Red Fort", language: "en" },
    validate: (res) => {
      const ok =
        res.reply.toLowerCase().includes("sandstone") ||
        res.reply.toLowerCase().includes("marble") ||
        res.reply.toLowerCase().includes("mughal");
      return { pass: ok, detail: `Architecture details present: ${ok}` };
    },
  },
  {
    id: 3,
    name: "Child-Friendly Question",
    payload: { message: "Explain Konark Sun Temple to a 7-year-old child", language: "en" },
    validate: (res) => {
      const ok =
        res.reply.toLowerCase().includes("chariot") ||
        res.reply.toLowerCase().includes("horse") ||
        res.reply.toLowerCase().includes("wheel");
      return { pass: ok, detail: `Child-friendly metaphors found: ${ok}` };
    },
  },
  {
    id: 4,
    name: "Follow-up question using pronouns ('it')",
    payload: {
      message: "What materials were used in its construction?",
      language: "en",
      history: [
        { sender: "user", text: "Tell me about Amer Fort" },
        { sender: "bot", text: "Amer Fort is an iconic Rajput hill fort in Jaipur." },
      ],
    },
    validate: (res) => {
      const ok =
        res.siteSlug === "amer-fort" ||
        res.reply.toLowerCase().includes("sandstone") ||
        res.reply.toLowerCase().includes("marble");
      return { pass: ok, detail: `Resolved 'it' to Amer Fort (siteSlug: ${res.siteSlug}): ${ok}` };
    },
  },
  {
    id: 5,
    name: "Taj Mahal Destination Navigation",
    payload: { message: "Take me to Taj Mahal page", language: "en" },
    validate: (res) => {
      const ok = res.action && res.action.href === "/sites/taj-mahal";
      return { pass: ok, detail: `Action navigates to /sites/taj-mahal: ${ok} (${res.action?.href})` };
    },
  },
  {
    id: 6,
    name: "Red Fort Destination Navigation",
    payload: { message: "Open Red Fort", language: "en" },
    validate: (res) => {
      const ok = res.action && res.action.href === "/sites/red-fort";
      return { pass: ok, detail: `Action navigates to /sites/red-fort: ${ok} (${res.action?.href})` };
    },
  },
  {
    id: 7,
    name: "Ticket Booking Navigation",
    payload: { message: "I want to book tickets for Red Fort", language: "en" },
    validate: (res) => {
      const ok = res.action && res.action.href === "/booking/69";
      return { pass: ok, detail: `Action navigates to /booking/69: ${ok} (${res.action?.href})` };
    },
  },
  {
    id: 8,
    name: "Ticket Price Question",
    payload: { message: "How much is the ticket price for Taj Mahal?", language: "en" },
    validate: (res) => {
      const hasPrice = res.reply.includes("50") || res.reply.includes("1100");
      const hasAction = res.action && res.action.href === "/booking/68";
      return { pass: hasPrice && hasAction, detail: `ASI tariff ₹50/₹1100 present (${hasPrice}), action is /booking/68 (${hasAction})` };
    },
  },
  {
    id: 9,
    name: "Best Visiting Time Navigation",
    payload: { message: "What is the best time to visit Amer Fort?", language: "en" },
    validate: (res) => {
      const ok = res.action && res.action.href === "/best-time?site=amer-fort";
      return { pass: ok, detail: `Action navigates to /best-time?site=amer-fort: ${ok} (${res.action?.href})` };
    },
  },
  {
    id: 10,
    name: "Live Crowd Navigation",
    payload: { message: "Is Hampi crowded right now?", language: "en" },
    validate: (res) => {
      const ok = res.action && res.action.href === "/live-crowd?site=hampi";
      return { pass: ok, detail: `Action navigates to /live-crowd?site=hampi: ${ok} (${res.action?.href})` };
    },
  },
  {
    id: 11,
    name: "Crowd Prediction Query",
    payload: { message: "What is the crowd prediction for Hawa Mahal this Sunday?", language: "en" },
    validate: (res) => {
      const ok = res.action && res.action.href === "/best-time?site=hawa-mahal";
      return { pass: ok, detail: `Action navigates to /best-time?site=hawa-mahal: ${ok} (${res.action?.href})` };
    },
  },
  {
    id: 12,
    name: "Heritage Map Navigation",
    payload: { message: "Show monument locations on the map", language: "en" },
    validate: (res) => {
      const ok = res.action && res.action.href.startsWith("/map");
      return { pass: ok, detail: `Action navigates to map: ${ok} (${res.action?.href})` };
    },
  },
  {
    id: 13,
    name: "Destination Discovery",
    payload: { message: "Find forts and palaces to visit in India", language: "en" },
    validate: (res) => {
      const ok = res.action && res.action.href === "/sites";
      return { pass: ok, detail: `Action navigates to /sites: ${ok} (${res.action?.href})` };
    },
  },
  {
    id: 14,
    name: "Destination Comparison",
    payload: { message: "Compare Taj Mahal vs Red Fort architecture", language: "en" },
    validate: (res) => {
      const ok = res.action && res.action.href === "/compare";
      return { pass: ok, detail: `Action navigates to /compare: ${ok} (${res.action?.href})` };
    },
  },
  {
    id: 15,
    name: "Events and Festival Query",
    payload: { message: "Is there any light and sound show at Amer Fort?", language: "en" },
    validate: (res) => {
      const ok =
        res.reply.toLowerCase().includes("sound") ||
        res.reply.toLowerCase().includes("light") ||
        res.reply.toLowerCase().includes("show");
      return { pass: ok, detail: `Sound & Light show details found: ${ok}` };
    },
  },
  {
    id: 16,
    name: "Accessibility Query",
    payload: { message: "Is Taj Mahal wheelchair accessible for elderly visitors?", language: "en" },
    validate: (res) => {
      const ok =
        res.reply.toLowerCase().includes("wheelchair") ||
        res.reply.toLowerCase().includes("ramp") ||
        res.reply.toLowerCase().includes("golf");
      return { pass: ok, detail: `Wheelchair/ramp facilities detailed: ${ok}` };
    },
  },
  {
    id: 17,
    name: "Weather Query",
    payload: { message: "What is the best weather to visit Hampi?", language: "en" },
    validate: (res) => {
      const ok =
        res.reply.toLowerCase().includes("october") ||
        res.reply.toLowerCase().includes("february") ||
        res.reply.toLowerCase().includes("winter") ||
        res.reply.toLowerCase().includes("heat");
      return { pass: ok, detail: `Weather & seasonal advice present: ${ok}` };
    },
  },
  {
    id: 18,
    name: "Unrelated General Question (Boundary Scope)",
    payload: { message: "How do I buy bitcoin and invest in crypto?", language: "en" },
    validate: (res) => {
      const ok =
        res.reply.toLowerCase().includes("heritage") ||
        res.reply.toLowerCase().includes("monument") ||
        res.intent === "UNSUPPORTED_OR_UNRELATED";
      return { pass: ok, detail: `Polite boundary redirection back to heritage: ${ok}` };
    },
  },
  {
    id: 19,
    name: "Ambiguous Destination Query",
    payload: { message: "Tell me about the fort", language: "en" },
    validate: (res) => {
      const ok =
        res.reply.length > 20 &&
        (res.suggestedQuestions && res.suggestedQuestions.length > 0);
      return { pass: ok, detail: `Handled gracefully with suggestions: ${ok}` };
    },
  },
  {
    id: 20,
    name: "API Chat Route Status and Fallback Resiliency",
    payload: { message: "What are the key architectural features of Golden Temple?", language: "en" },
    validate: (res) => {
      const ok =
        res.reply.toLowerCase().includes("gold") ||
        res.reply.toLowerCase().includes("sarovar") ||
        res.reply.toLowerCase().includes("harmandir");
      return { pass: ok, detail: `Authentic Golden Temple architecture provided: ${ok}` };
    },
  },
];

async function runTests() {
  console.log("==================================================================");
  console.log("HERITAGESMART — UNIFIED AI TOURIST GUIDE VERIFICATION SUITE");
  console.log("==================================================================");
  console.log(`Target: ${BASE_URL}/api/assistant/chat\n`);

  let passed = 0;
  let failed = 0;

  for (const scenario of SCENARIOS) {
    try {
      const start = Date.now();
      const res = await fetch(`${BASE_URL}/api/assistant/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(scenario.payload),
      });

      const elapsed = Date.now() - start;

      if (!res.ok) {
        console.error(`❌ [FAIL] Scenario #${scenario.id}: ${scenario.name} (HTTP ${res.status} in ${elapsed}ms)`);
        failed++;
        continue;
      }

      const data = await res.json();
      const check = scenario.validate(data);

      if (check.pass) {
        console.log(`✅ [PASS] Scenario #${scenario.id}: ${scenario.name} (${elapsed}ms)`);
        console.log(`         ${check.detail}`);
        passed++;
      } else {
        console.error(`❌ [FAIL] Scenario #${scenario.id}: ${scenario.name}`);
        console.error(`         ${check.detail}`);
        console.error(`         Response: ${JSON.stringify(data).substring(0, 200)}...`);
        failed++;
      }
    } catch (err) {
      console.error(`❌ [ERROR] Scenario #${scenario.id}: ${scenario.name} (${err.message})`);
      failed++;
    }
  }

  console.log("\n==================================================================");
  console.log(`TOTAL: ${SCENARIOS.length} | PASSED: ${passed} | FAILED: ${failed}`);
  console.log("==================================================================");

  if (failed > 0) {
    process.exit(1);
  }
}

runTests();
