// backend/tests/test_tts_audio.js
// Verification suite for Studio Hindi and English Text-To-Speech (TTS) Engine

const http = require("http");

async function runTest() {
  console.log("======================================================================");
  console.log("🚀 TESTING HERITAGESMART TEXT-TO-SPEECH (TTS) AUDIO ENGINE");
  console.log("======================================================================");

  let passed = 0;
  let failed = 0;

  function assert(cond, msg) {
    if (cond) {
      console.log(`  ✅ PASS: ${msg}`);
      passed++;
    } else {
      console.error(`  ❌ FAIL: ${msg}`);
      failed++;
    }
  }

  // Helper POST request
  function postJson(path, payload) {
    return new Promise((resolve, reject) => {
      const body = JSON.stringify(payload);
      const req = http.request(
        {
          hostname: "localhost",
          port: 3000,
          path,
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Content-Length": Buffer.byteLength(body),
          },
        },
        (res) => {
          const chunks = [];
          res.on("data", (c) => chunks.push(c));
          res.on("end", () => {
            const buf = Buffer.concat(chunks);
            resolve({ status: res.statusCode, headers: res.headers, buffer: buf });
          });
        }
      );
      req.on("error", reject);
      req.write(body);
      req.end();
    });
  }

  // 1. Test Hindi TTS audio generation
  console.log("\n1️⃣ Testing Native Hindi Speech Generation (POST /api/assistant/tts)...");
  const hindiRes = await postJson("/api/assistant/tts", {
    text: "लाल किला (क़िला-ए-मुबारक) पुरानी दिल्ली में यमुना नदी के तट पर स्थित भारतीय संप्रभुता और स्वाभिमान का जीवंत प्रतीक है।",
    lang: "hi",
  });

  assert(hindiRes.status === 200, `Hindi TTS returned HTTP 200 (Got: ${hindiRes.status})`);
  assert(
    hindiRes.headers["content-type"] === "audio/mpeg",
    `Content-Type is audio/mpeg (Got: ${hindiRes.headers["content-type"]})`
  );
  assert(
    hindiRes.buffer.length > 10000,
    `Received valid MP3 audio stream (${hindiRes.buffer.length} bytes)`
  );

  // 2. Test English TTS audio generation
  console.log("\n2️⃣ Testing English Speech Generation (POST /api/assistant/tts)...");
  const englishRes = await postJson("/api/assistant/tts", {
    text: "The Red Fort is an immortal symbol of Mughal majesty and Indian heritage.",
    lang: "en",
  });

  assert(englishRes.status === 200, `English TTS returned HTTP 200 (Got: ${englishRes.status})`);
  assert(
    englishRes.headers["content-type"] === "audio/mpeg",
    `Content-Type is audio/mpeg (Got: ${englishRes.headers["content-type"]})`
  );
  assert(
    englishRes.buffer.length > 5000,
    `Received valid English MP3 audio stream (${englishRes.buffer.length} bytes)`
  );

  // 3. Test Invalid / Empty text rejection
  console.log("\n3️⃣ Testing Validation & Error Guards...");
  const emptyRes = await postJson("/api/assistant/tts", { text: "" });
  assert(emptyRes.status === 400, `Rejects empty text with HTTP 400 (Got: ${emptyRes.status})`);

  console.log("\n======================================================================");
  console.log(`📊 TTS TEST SUITE RESULT: ${passed} PASSED | ${failed} FAILED`);
  console.log("======================================================================");

  if (failed > 0) process.exit(1);
}

runTest().catch((err) => {
  console.error("Test execution error:", err);
  process.exit(1);
});
