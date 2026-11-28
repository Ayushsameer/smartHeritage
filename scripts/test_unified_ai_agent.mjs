// scripts/test_unified_ai_agent.mjs
// Comprehensive Verification Suite for HeritageSmart Unified AI Assistant & Website Navigation Agent

import fs from "fs";
import { processTouristGuideTurn } from "../frontend/src/lib/touristGuideEngine.js";

// Load local environment variables
if (fs.existsSync("frontend/.env.local")) {
  const env = fs.readFileSync("frontend/.env.local", "utf8");
  for (const line of env.split("\n")) {
    const parts = line.split("=");
    if (parts.length >= 2) {
      const k = parts[0].trim();
      const v = parts.slice(1).join("=").trim().replace(/^"|"$/g, "");
      process.env[k] = v;
    }
  }
}

async function runTestSuite() {
  console.log("==================================================================");
  console.log("HERITAGESMART — UNIFIED AI ASSISTANT & NAVIGATION AGENT TEST SUITE");
  console.log("==================================================================\n");

  const results = [];

  // Scenario 1: Tell me about Ludhiana
  {
    const res = await processTouristGuideTurn({ message: "Tell me about Ludhiana." });
    const pass = res.intent === "CITY_INFORMATION" &&
      res.reply.toLowerCase().includes("ludhiana") &&
      res.action &&
      res.action.href === "/sites";
    results.push({ name: "1. Tell me about Ludhiana", pass, intent: res.intent, action: res.action?.href });
    console.log(`[${pass ? "PASS" : "FAIL"}] Scenario 1: Tell me about Ludhiana`);
    console.log(`       Intent: ${res.intent} | Action: ${res.action?.label} -> ${res.action?.href}`);
    console.log(`       Preview: ${res.reply.slice(0, 140)}...\n`);
  }

  // Scenario 2: Tell me a joke
  {
    const res = await processTouristGuideTurn({ message: "Tell me a joke." });
    const pass = res.intent === "GENERAL_CONVERSATION" && res.reply.length > 20;
    results.push({ name: "2. Tell me a joke", pass, intent: res.intent, action: res.action?.href || "None" });
    console.log(`[${pass ? "PASS" : "FAIL"}] Scenario 2: Tell me a joke`);
    console.log(`       Intent: ${res.intent}`);
    console.log(`       Preview: ${res.reply.slice(0, 140)}...\n`);
  }

  // Scenario 3: Explain Indian history in simple words
  {
    const res = await processTouristGuideTurn({ message: "Explain Indian history in simple words." });
    const pass = res.intent === "GENERAL_KNOWLEDGE" &&
      res.reply.toLowerCase().includes("indus") &&
      res.reply.toLowerCase().includes("ancient");
    results.push({ name: "3. Explain Indian history in simple words", pass, intent: res.intent, action: res.action?.href });
    console.log(`[${pass ? "PASS" : "FAIL"}] Scenario 3: Explain Indian history in simple words`);
    console.log(`       Intent: ${res.intent}`);
    console.log(`       Preview: ${res.reply.slice(0, 140)}...\n`);
  }

  // Scenario 4: What can you do for me?
  {
    const res = await processTouristGuideTurn({ message: "What can you do for me?" });
    const pass = res.intent === "PLATFORM_CAPABILITIES" &&
      (res.reply.includes("Explore Heritage") || res.reply.includes("धरोहर"));
    results.push({ name: "4. What can you do for me?", pass, intent: res.intent, action: res.action?.href });
    console.log(`[${pass ? "PASS" : "FAIL"}] Scenario 4: What can you do for me?`);
    console.log(`       Intent: ${res.intent} | Action: ${res.action?.label} -> ${res.action?.href}\n`);
  }

  // Scenario 5: Tell me about Taj Mahal
  {
    const res = await processTouristGuideTurn({ message: "Tell me about Taj Mahal." });
    const pass = res.intent === "HERITAGE_INFORMATION" &&
      res.destination === "Taj Mahal" &&
      res.action?.href === "/sites/taj-mahal";
    results.push({ name: "5. Tell me about Taj Mahal", pass, intent: res.intent, action: res.action?.href });
    console.log(`[${pass ? "PASS" : "FAIL"}] Scenario 5: Tell me about Taj Mahal`);
    console.log(`       Intent: ${res.intent} | Dest: ${res.destination} | Action: ${res.action?.href}\n`);
  }

  // Scenario 6: I want to book Taj Mahal tickets
  {
    const res = await processTouristGuideTurn({ message: "I want to book Taj Mahal tickets." });
    const pass = res.intent === "TICKET_BOOKING" &&
      res.destination === "Taj Mahal" &&
      res.action?.href.includes("/booking/68");
    results.push({ name: "6. I want to book Taj Mahal tickets", pass, intent: res.intent, action: res.action?.href });
    console.log(`[${pass ? "PASS" : "FAIL"}] Scenario 6: I want to book Taj Mahal tickets`);
    console.log(`       Intent: ${res.intent} | Action: ${res.action?.href} | Secondary: ${res.secondaryAction?.href}\n`);
  }

  // Scenario 7: Show live crowd at Hampi
  {
    const res = await processTouristGuideTurn({ message: "Show live crowd at Hampi." });
    const pass = res.intent === "LIVE_CROWD" &&
      res.siteSlug === "hampi" &&
      res.action?.href.includes("/live-crowd?site=hampi");
    results.push({ name: "7. Show live crowd at Hampi", pass, intent: res.intent, action: res.action?.href });
    console.log(`[${pass ? "PASS" : "FAIL"}] Scenario 7: Show live crowd at Hampi`);
    console.log(`       Intent: ${res.intent} | Dest: ${res.destination} | Action: ${res.action?.href}\n`);
  }

  // Scenario 8: When is the best time to visit Red Fort?
  {
    const res = await processTouristGuideTurn({ message: "When is the best time to visit Red Fort?" });
    const pass = res.intent === "BEST_VISITING_TIME" &&
      res.siteSlug === "red-fort" &&
      res.action?.href.includes("/best-time?site=red-fort");
    results.push({ name: "8. Best time to visit Red Fort", pass, intent: res.intent, action: res.action?.href });
    console.log(`[${pass ? "PASS" : "FAIL"}] Scenario 8: Best time to visit Red Fort`);
    console.log(`       Intent: ${res.intent} | Dest: ${res.destination} | Action: ${res.action?.href}\n`);
  }

  // Scenario 9: Show all destinations on the map
  {
    const res = await processTouristGuideTurn({ message: "Show all destinations on the map." });
    const pass = res.intent === "MAP_DISCOVERY" &&
      res.action?.href === "/map";
    results.push({ name: "9. Show all destinations on the map", pass, intent: res.intent, action: res.action?.href });
    console.log(`[${pass ? "PASS" : "FAIL"}] Scenario 9: Show all destinations on the map`);
    console.log(`       Intent: ${res.intent} | Action: ${res.action?.href}\n`);
  }

  // Scenario 10: Compare Taj Mahal and Agra Fort
  {
    const res = await processTouristGuideTurn({ message: "Compare Taj Mahal and Agra Fort." });
    const pass = res.intent === "DESTINATION_COMPARISON" &&
      res.action?.href.includes("/compare?siteA=");
    results.push({ name: "10. Compare Taj Mahal and Agra Fort", pass, intent: res.intent, action: res.action?.href });
    console.log(`[${pass ? "PASS" : "FAIL"}] Scenario 10: Compare Taj Mahal and Agra Fort`);
    console.log(`       Intent: ${res.intent} | Action: ${res.action?.href}\n`);
  }

  // Scenario 11: Show my bookings
  {
    const res = await processTouristGuideTurn({ message: "Show my bookings." });
    const pass = res.intent === "USER_BOOKINGS" &&
      res.action?.href === "/my-bookings";
    results.push({ name: "11. Show my bookings", pass, intent: res.intent, action: res.action?.href });
    console.log(`[${pass ? "PASS" : "FAIL"}] Scenario 11: Show my bookings`);
    console.log(`       Intent: ${res.intent} | Action: ${res.action?.href}\n`);
  }

  // Scenario 12: Find a less crowded heritage destination
  {
    const res = await processTouristGuideTurn({ message: "Find a less crowded heritage destination." });
    const pass = res.intent === "ALTERNATIVE_DESTINATIONS" &&
      res.action?.href.includes("/live-crowd");
    results.push({ name: "12. Less crowded alternative", pass, intent: res.intent, action: res.action?.href });
    console.log(`[${pass ? "PASS" : "FAIL"}] Scenario 12: Less crowded alternative`);
    console.log(`       Intent: ${res.intent} | Action: ${res.action?.href}\n`);
  }

  // Scenario 13: Explain the architecture of Konark Sun Temple
  let multiTurnHistory = [];
  {
    const res = await processTouristGuideTurn({
      message: "Explain the architecture of Konark Sun Temple.",
      history: multiTurnHistory,
    });
    const pass = res.intent === "HISTORY_AND_ARCHITECTURE" &&
      res.destination === "Konark Sun Temple" &&
      res.action?.href === "/sites/konark-sun-temple";
    results.push({ name: "13. Architecture of Konark Sun Temple", pass, intent: res.intent, action: res.action?.href });
    console.log(`[${pass ? "PASS" : "FAIL"}] Scenario 13: Architecture of Konark Sun Temple`);
    console.log(`       Intent: ${res.intent} | Dest: ${res.destination} | Action: ${res.action?.href}\n`);

    multiTurnHistory.push({ sender: "user", text: "Explain the architecture of Konark Sun Temple." });
    multiTurnHistory.push({ sender: "bot", text: res.reply });
  }

  // Scenario 14: Multi-turn Turn 2: "I want to visit it tomorrow."
  {
    const res = await processTouristGuideTurn({
      message: "I want to visit it tomorrow.",
      history: multiTurnHistory,
    });
    const pass = (res.intent === "TICKET_BOOKING" || res.intent === "BEST_VISITING_TIME") &&
      res.destination === "Konark Sun Temple" &&
      res.action?.href.includes("/booking/75");
    results.push({ name: "14. Multi-turn: 'I want to visit it tomorrow'", pass, intent: res.intent, dest: res.destination });
    console.log(`[${pass ? "PASS" : "FAIL"}] Scenario 14: Multi-turn: 'I want to visit it tomorrow'`);
    console.log(`       Resolved Pronoun 'it' -> ${res.destination} | Intent: ${res.intent} | Action: ${res.action?.href}\n`);

    multiTurnHistory.push({ sender: "user", text: "I want to visit it tomorrow." });
    multiTurnHistory.push({ sender: "bot", text: res.reply });
  }

  // Scenario 15: Multi-turn Turn 3: "Show me its location."
  {
    const res = await processTouristGuideTurn({
      message: "Show me its location.",
      history: multiTurnHistory,
    });
    const pass = res.intent === "MAP_DISCOVERY" &&
      res.destination === "Konark Sun Temple" &&
      res.action?.href.includes("/map?site=konark-sun-temple");
    results.push({ name: "15. Multi-turn: 'Show me its location'", pass, intent: res.intent, dest: res.destination });
    console.log(`[${pass ? "PASS" : "FAIL"}] Scenario 15: Multi-turn: 'Show me its location'`);
    console.log(`       Resolved Pronoun 'its' -> ${res.destination} | Intent: ${res.intent} | Action: ${res.action?.href}\n`);
  }

  // Multilingual Test 1: Hindi City Query
  {
    const res = await processTouristGuideTurn({ message: "लुधियाना के बारे में बताएं।" });
    const pass = res.intent === "CITY_INFORMATION" && res.language === "hi" && res.reply.includes("लुधियाना");
    results.push({ name: "16. Hindi: लुधियाना के बारे में बताएं", pass, lang: res.language });
    console.log(`[${pass ? "PASS" : "FAIL"}] Scenario 16: Hindi: लुधियाना के बारे में बताएं (Language: ${res.language})`);
    console.log(`       Preview: ${res.reply.slice(0, 100)}...\n`);
  }

  // Multilingual Test 2: Hindi Joke
  {
    const res = await processTouristGuideTurn({ message: "एक चुटकुला सुनाओ।" });
    const pass = res.intent === "GENERAL_CONVERSATION" && res.language === "hi";
    results.push({ name: "17. Hindi Joke: एक चुटकुला सुनाओ", pass, lang: res.language });
    console.log(`[${pass ? "PASS" : "FAIL"}] Scenario 17: Hindi Joke (Language: ${res.language})\n`);
  }

  // Multilingual Test 3: Hinglish History
  {
    const res = await processTouristGuideTurn({ message: "Indian history simple words mein samjhao" });
    const pass = res.intent === "GENERAL_KNOWLEDGE" && res.language === "hinglish";
    results.push({ name: "18. Hinglish: Indian history simple words", pass, lang: res.language });
    console.log(`[${pass ? "PASS" : "FAIL"}] Scenario 18: Hinglish History (Language: ${res.language})\n`);
  }

  // Multilingual Test 4: Hinglish Crowd
  {
    const res = await processTouristGuideTurn({ message: "Hampi ki live crowd dikhao" });
    const pass = res.intent === "LIVE_CROWD" && res.siteSlug === "hampi" && res.action?.href.includes("/live-crowd?site=hampi");
    results.push({ name: "19. Hinglish: Hampi ki live crowd dikhao", pass, dest: res.destination });
    console.log(`[${pass ? "PASS" : "FAIL"}] Scenario 19: Hinglish Crowd (Dest: ${res.destination} -> ${res.action?.href})\n`);
  }

  // Summary
  const total = results.length;
  const passed = results.filter((r) => r.pass).length;
  console.log("==================================================================");
  console.log(`TEST SUITE COMPLETE: ${passed} / ${total} SCENARIOS PASSED`);
  console.log("==================================================================");

  if (passed !== total) {
    process.exit(1);
  }
}

runTestSuite().catch((err) => {
  console.error("Test execution failed:", err);
  process.exit(1);
});
