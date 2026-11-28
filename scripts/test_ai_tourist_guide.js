// scripts/test_ai_tourist_guide.js
// Automated Verification Suite for HeritageSmart Intelligent AI Tourist Guide
// Tests 10 core questions across 4 core monuments (Red Fort, Taj Mahal, Amer Fort, Konark Sun Temple),
// conversational context continuity, mode switches, language/Hinglish support, and API resilience.

import http from "http";

const API_URL = "http://localhost:3000/api/assistant/chat";

async function postChat(payload) {
  const bodyStr = JSON.stringify(payload);
  return new Promise((resolve, reject) => {
    const req = http.request(
      API_URL,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Content-Length": Buffer.byteLength(bodyStr),
        },
        timeout: 120000,
      },
      (res) => {
        let rawData = "";
        res.on("data", (chunk) => (rawData += chunk));
        res.on("end", () => {
          try {
            const parsed = JSON.parse(rawData);
            resolve({ status: res.statusCode, data: parsed });
          } catch (e) {
            resolve({ status: res.statusCode, raw: rawData, error: e.message });
          }
        });
      }
    );
    req.on("error", reject);
    req.on("timeout", () => {
      req.destroy();
      reject(new Error("Request timed out"));
    });
    req.write(bodyStr);
    req.end();
  });
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

let totalTests = 0;
let passedTests = 0;
let failedTests = 0;

function assert(condition, testName, details = "") {
  totalTests++;
  if (condition) {
    passedTests++;
    console.log(`  ✅ [PASS] ${testName}`);
  } else {
    failedTests++;
    console.error(`  ❌ [FAIL] ${testName} - ${details}`);
  }
}

async function waitForServer(retries = 10) {
  console.log("Checking if Next.js server is ready at http://localhost:3000 ...");
  for (let i = 0; i < retries; i++) {
    try {
      const res = await new Promise((resolve, reject) => {
        const req = http.get("http://localhost:3000/", { timeout: 3000 }, (r) => {
          resolve(r.statusCode);
        });
        req.on("error", reject);
      });
      if (res) {
        console.log(`Server responded with status ${res}. Ready!`);
        return true;
      }
    } catch (e) {
      console.log(`Server not ready yet (${e.message}), retrying in 2s...`);
      await sleep(2000);
    }
  }
  throw new Error("Server failed to respond within retry window.");
}

async function runTestSuite() {
  console.log("==================================================================");
  console.log("HERITAGESMART — INTELLIGENT AI TOURIST GUIDE VERIFICATION SUITE");
  console.log("==================================================================\n");

  await waitForServer();

  // ============================================================================
  // TEST GROUP 1: The Core Problem Fix (Red Fort Architecture vs Generic Fallback)
  // ============================================================================
  console.log("\n--- TEST GROUP 1: Core Problem Fix (Specific Answer vs Generic Fallback) ---");
  {
    const res = await postChat({
      message: "Explain the architecture of Red Fort.",
      mode: "architecture",
      language: "en",
    });

    assert(res.status === 200, "HTTP 200 returned for Red Fort query");
    const reply = res.data?.reply || "";
    const mentionsSandstoneOrMughal =
      /sandstone|makrana|marble|lahori|diwan|mughal|octagonal|ramparts|pietra dura/i.test(reply);
    const mentionsDroneBanAsMain =
      /drone|commercial drones are strictly barred|online time-slot reservations are required at all/i.test(reply);

    assert(
      mentionsSandstoneOrMughal,
      "Red Fort response discusses authentic architecture",
      `Snippet: ${reply.slice(0, 150)}...`
    );
    assert(
      !mentionsDroneBanAsMain,
      "Red Fort response does NOT output generic drone disclaimer",
      `Response: ${reply.slice(0, 150)}`
    );
    assert(
      res.data?.siteSlug === "red-fort",
      "Site correctly identified as red-fort",
      `Got siteSlug: ${res.data?.siteSlug}`
    );
    assert(
      Array.isArray(res.data?.suggestedQuestions) && res.data.suggestedQuestions.length >= 2,
      "Dynamic suggested questions generated",
      `Count: ${res.data?.suggestedQuestions?.length}`
    );
  }

  // ============================================================================
  // TEST GROUP 2: 10 Core Questions Across 4 Core Monuments
  // (Red Fort, Taj Mahal, Amer Fort, Konark Sun Temple)
  // ============================================================================
  console.log("\n--- TEST GROUP 2: 10 Core Questions Across 4 Core Monuments ---");

  // Question 1: Who constructed this monument? (Taj Mahal)
  {
    const res = await postChat({
      message: "Who constructed the Taj Mahal and when was it built?",
      mode: "storyteller",
      language: "en",
    });
    const reply = res.data?.reply || "";
    assert(
      /shah jahan|lahori|1631|1648/i.test(reply),
      "Q1: Builder & Year accurately identified for Taj Mahal",
      `Snippet: ${reply.slice(0, 120)}`
    );
    assert(res.data?.siteSlug === "taj-mahal", "Q1: Destination is taj-mahal");
  }

  // Question 2: Explain its architecture (Amer Fort)
  {
    const res = await postChat({
      message: "Explain the architecture and layout of Amer Fort.",
      mode: "architecture",
      language: "en",
    });
    const reply = res.data?.reply || "";
    assert(
      /rajput|mughal|courtyard|sheesh mahal|amber|diwan|maota/i.test(reply),
      "Q2: Architectural elements of Amer Fort detailed",
      `Snippet: ${reply.slice(0, 120)}`
    );
    assert(res.data?.siteSlug === "amer-fort", "Q2: Destination is amer-fort");
  }

  // Question 3: What materials were used? (Konark Sun Temple)
  {
    const res = await postChat({
      message: "What materials were used to build Konark Sun Temple?",
      mode: "storyteller",
      language: "en",
    });
    const reply = res.data?.reply || "";
    assert(
      /chlorite|khondalite|laterite|stone|iron/i.test(reply),
      "Q3: Authentic stone materials of Konark Sun Temple identified",
      `Snippet: ${reply.slice(0, 120)}`
    );
    assert(res.data?.siteSlug === "konark-sun-temple", "Q3: Destination is konark-sun-temple");
  }

  // Question 4: Why is it historically important? (Red Fort)
  {
    const res = await postChat({
      message: "Why is the Red Fort historically important for India?",
      mode: "storyteller",
      language: "en",
    });
    const reply = res.data?.reply || "";
    assert(
      /independence|prime minister|tricolour|flag|mughal|unesco|1947/i.test(reply),
      "Q4: Historical significance and Independence Day importance detailed",
      `Snippet: ${reply.slice(0, 120)}`
    );
  }

  // Question 5: Tell me an interesting story about it (Amer Fort)
  {
    const res = await postChat({
      message: "Tell me an interesting story about Amer Fort's Sheesh Mahal.",
      mode: "storyteller",
      language: "en",
    });
    const reply = res.data?.reply || "";
    assert(
      /candle|mirror|belgium|starry|queen|reflection/i.test(reply),
      "Q5: Storyteller Mode narrates Sheesh Mahal candle reflection legend",
      `Snippet: ${reply.slice(0, 120)}`
    );
  }

  // Question 6: Explain it to a child (Konark Sun Temple)
  {
    const res = await postChat({
      message: "Explain the Konark Sun Temple to a 7-year-old child.",
      mode: "child_friendly",
      language: "en",
    });
    const reply = res.data?.reply || "";
    assert(
      /chariot|horses|wheels|giant|sundial|sun god|fun|clock/i.test(reply),
      "Q6: Kids Mode uses accessible, engaging metaphors (giant chariot, sundial clock)",
      `Snippet: ${reply.slice(0, 120)}`
    );
  }

  // Question 7: Give me five facts in 60 seconds (Taj Mahal)
  {
    const res = await postChat({
      message: "Give me five facts about the Taj Mahal in 60 seconds.",
      mode: "quick_summary",
      language: "en",
    });
    const reply = res.data?.reply || "";
    assert(
      reply.length > 50 && (reply.includes("1.") || reply.includes("•") || reply.includes("-") || reply.includes("1")),
      "Q7: 60-Second Facts Mode provides concise bulleted/numbered facts",
      `Snippet: ${reply.slice(0, 120)}`
    );
  }

  // Question 8: What should I explore next? (Amer Fort)
  {
    const res = await postChat({
      message: "After visiting Amer Fort, what should I explore next nearby?",
      mode: "storyteller",
      language: "en",
    });
    const reply = res.data?.reply || "";
    assert(
      /jaigarh|nahargarh|jal mahal|hawa mahal|city palace/i.test(reply),
      "Q8: Recommended nearby sites around Amer Fort (Jaigarh, Nahargarh, Jal Mahal)",
      `Snippet: ${reply.slice(0, 120)}`
    );
  }

  // Question 9: Compare its architecture with another monument (Taj Mahal vs Red Fort)
  {
    const res = await postChat({
      message: "Compare the architecture of Taj Mahal with the Red Fort.",
      mode: "architecture",
      language: "en",
    });
    const reply = res.data?.reply || "";
    assert(
      /marble|sandstone|shah jahan|pietra dura|symmetry|palace|mausoleum/i.test(reply),
      "Q9: Architectural comparison between marble mausoleum and sandstone fortress",
      `Snippet: ${reply.slice(0, 120)}`
    );
  }

  // Question 10: Follow-up question using "it", "there", "this" (Pronoun & Memory Continuity)
  {
    // Step A: Mention Red Fort first
    const turn1 = await postChat({
      message: "I am planning to visit Red Fort tomorrow morning.",
      mode: "storyteller",
      language: "en",
    });

    // Step B: Follow-up query asking "Who built it and what materials were used in it?"
    const turn2 = await postChat({
      message: "Who built it and what materials were used?",
      mode: "storyteller",
      language: "en",
      history: [
        { sender: "user", text: "I am planning to visit Red Fort tomorrow morning." },
        { sender: "bot", text: turn1.data?.reply || "Red Fort is open from sunrise to sunset." },
      ],
    });

    const reply2 = turn2.data?.reply || "";
    assert(
      turn2.data?.siteSlug === "red-fort",
      "Q10: Memory continuity resolved 'it' to Red Fort",
      `Resolved to: ${turn2.data?.siteSlug}`
    );
    assert(
      /shah jahan|sandstone/i.test(reply2),
      "Q10: Follow-up answered builder and materials of Red Fort accurately",
      `Snippet: ${reply2.slice(0, 120)}`
    );
  }

  // ============================================================================
  // TEST GROUP 3: 4 Specialized Modes Verification
  // ============================================================================
  console.log("\n--- TEST GROUP 3: 4 Specialized Modes Verification ---");
  {
    // Mode 1: Storyteller Mode
    const m1 = await postChat({
      message: "Tell me about Taj Mahal.",
      mode: "storyteller",
      language: "en",
    });
    assert(
      m1.data?.reply?.length > 100,
      "Mode 1 (Storyteller): Delivers narrative immersion",
      `Snippet: ${m1.data?.reply?.slice(0, 100)}...`
    );

    // Mode 2: Architecture Mode
    const m2 = await postChat({
      message: "Tell me about Taj Mahal.",
      mode: "architecture",
      language: "en",
    });
    assert(
      /dome|minaret|pietra dura|marble|symmetry|proportions|arch/i.test(m2.data?.reply || ""),
      "Mode 2 (Architecture): Focuses on engineering, masonry, and architectural features",
      `Snippet: ${m2.data?.reply?.slice(0, 100)}...`
    );

    // Mode 3: Kids Mode
    const m3 = await postChat({
      message: "Tell me about Taj Mahal.",
      mode: "child_friendly",
      language: "en",
    });
    assert(
      /magic|white|princess|wonder|palace|puzzle|cloud|fairytale/i.test(m3.data?.reply || ""),
      "Mode 3 (Kids Mode): Uses accessible, imaginative storytelling",
      `Snippet: ${m3.data?.reply?.slice(0, 100)}...`
    );

    // Mode 4: 60-Second Facts Mode
    const m4 = await postChat({
      message: "Tell me about Taj Mahal.",
      mode: "quick_summary",
      language: "en",
    });
    assert(
      (m4.data?.reply?.includes("1.") || m4.data?.reply?.includes("•") || m4.data?.reply?.includes("-") || m4.data?.reply?.length < 750),
      "Mode 4 (60s Facts): Returns fast, high-density bullet points",
      `Snippet: ${m4.data?.reply?.slice(0, 100)}...`
    );
  }

  // ============================================================================
  // TEST GROUP 4: Bilingual (Hindi, Hinglish & English) Support
  // ============================================================================
  console.log("\n--- TEST GROUP 4: Bilingual & Hinglish Support ---");
  {
    // Pure Hindi
    const hiRes = await postChat({
      message: "लाल किले का इतिहास और वास्तुकला समझाइए।",
      mode: "architecture",
      language: "hi",
    });
    const hiReply = hiRes.data?.reply || "";
    assert(
      /[\u0900-\u097F]/.test(hiReply),
      "Hindi query returns authentic Hindi response (Devanagari script)",
      `Snippet: ${hiReply.slice(0, 80)}`
    );
    assert(
      /शाहजहाँ|बलुआ पत्थर|दीवान-ए-खास|दीवान-ए-आम|मुगल|वास्तुकला|इंजीनियरिंग/i.test(hiReply),
      "Hindi response contains specific historical and architectural terminology",
      `Snippet: ${hiReply.slice(0, 80)}`
    );

    // Hinglish query
    const hinglishRes = await postChat({
      message: "Red Fort ko kisne banwaya tha aur ye kab bana tha?",
      mode: "storyteller",
      language: "en",
    });
    const hinglishReply = hinglishRes.data?.reply || "";
    assert(
      /shah jahan|1638|1648/i.test(hinglishReply),
      "Hinglish query accurately detects intent (builder + year) and answers correctly",
      `Snippet: ${hinglishReply.slice(0, 100)}`
    );
  }

  // ============================================================================
  // TEST GROUP 5: Non-Heritage Redirection & Destination Switching
  // ============================================================================
  console.log("\n--- TEST GROUP 5: Non-Heritage Redirection & Destination Switching ---");
  {
    // Non-heritage question
    const offTopicRes = await postChat({
      message: "Can you write a binary search tree in python?",
      mode: "storyteller",
      language: "en",
    });
    const offTopicReply = offTopicRes.data?.reply || "";
    assert(
      /heritage|cultural|monuments|tourist guide|indian heritage/i.test(offTopicReply),
      "Off-topic question gracefully redirected back to Indian heritage tourism",
      `Snippet: ${offTopicReply.slice(0, 100)}`
    );

    // Destination switching
    const turnA = await postChat({
      message: "Tell me about Qutub Minar.",
      mode: "storyteller",
      language: "en",
    });
    assert(turnA.data?.siteSlug === "qutub-minar", "First query focused on Qutub Minar");

    const turnB = await postChat({
      message: "Now tell me about Golden Temple.",
      mode: "storyteller",
      language: "en",
      history: [
        { sender: "user", text: "Tell me about Qutub Minar." },
        { sender: "bot", text: turnA.data?.reply || "" },
      ],
    });
    assert(turnB.data?.siteSlug === "golden-temple", "Switched destination focus cleanly to Golden Temple");
    assert(
      /amritsar|gold|harmandir|langar/i.test(turnB.data?.reply || ""),
      "Golden Temple response includes authentic attributes (Harmandir, Langar, Gold)",
      `Snippet: ${turnB.data?.reply?.slice(0, 100)}`
    );
  }

  console.log("\n==================================================================");
  console.log(`TEST RESULTS: ${passedTests}/${totalTests} Passed (${failedTests} Failed)`);
  console.log("==================================================================\n");

  if (failedTests > 0) {
    process.exit(1);
  }
}

runTestSuite().catch((err) => {
  console.error("Test execution failed with error:", err);
  process.exit(1);
});
