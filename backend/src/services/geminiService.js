// backend/src/services/geminiService.js
// Centralized Gemini AI Service for HeritageSmart Backend
// Provides server-side Gemini request management, safe multi-key failover,
// credential redaction, and strict rate-limit protection.

const https = require("https");
const config = require("../config");

const MODEL_PRIORITY = [
  process.env.GEMINI_MODEL || "gemini-3.6-flash",
  "gemini-3.8-flash",
  "gemini-3-flash-preview",
  "gemini-flash-latest",
];

const DEFAULT_SYSTEM_INSTRUCTION =
  "You are HeritageSmart AI, the authoritative conversational assistant and national tourism guide for India. Answer factually, warmly, and concisely.";

function redactSecrets(text) {
  if (!text || typeof text !== "string") return text;
  return text
    .replace(/key=[^&\s"'`]+/gi, "key=[REDACTED]")
    .replace(/AIza[0-9A-Za-z-_]{35}/g, "[REDACTED_API_KEY]")
    .replace(/bearer\s+[A-Za-z0-9\-._~+/]+=*/gi, "Bearer [REDACTED]");
}

function getConfiguredGeminiKeys() {
  const keys = config.geminiApiKeys || [];
  return keys.map((key, idx) => ({
    id: `KEY_${idx + 1}`,
    key,
  }));
}

function hasConfiguredGeminiKey() {
  return (config.geminiApiKeys || []).length > 0;
}

function sendGeminiRequest(modelName, prompt, systemText, temperature, apiKey, timeoutMs = 8000) {
  const postData = JSON.stringify({
    systemInstruction: {
      parts: [{ text: systemText }],
    },
    contents: [
      {
        parts: [{ text: prompt }],
      },
    ],
    generationConfig: {
      temperature,
      maxOutputTokens: 4096,
    },
  });

  return new Promise((resolve, reject) => {
    const reqOptions = {
      hostname: "generativelanguage.googleapis.com",
      port: 443,
      path: `/v1beta/models/${modelName}:generateContent?key=${apiKey}`,
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Content-Length": Buffer.byteLength(postData),
        "User-Agent": "HeritageSmart-Backend/2.0",
      },
      timeout: timeoutMs,
    };

    const req = https.request(reqOptions, (res) => {
      let data = "";
      res.on("data", (chunk) => (data += chunk));
      res.on("end", () => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          try {
            const parsed = JSON.parse(data);
            const text = parsed.candidates?.[0]?.content?.parts?.[0]?.text;
            if (text) {
              resolve(text);
            } else if (parsed.candidates?.[0]?.finishReason === "SAFETY") {
              const err = new Error("Safety refusal by Gemini AI model.");
              err.isSafetyRefusal = true;
              err.statusCode = 400;
              reject(err);
            } else {
              reject(new Error("No candidate content in Gemini response"));
            }
          } catch (err) {
            reject(new Error(`Failed to parse Gemini response: ${redactSecrets(err.message)}`));
          }
        } else {
          let message = `Gemini API HTTP ${res.statusCode}`;
          try {
            const errObj = JSON.parse(data);
            message = errObj.error?.message || message;
          } catch (_) {}
          const err = new Error(redactSecrets(message));
          err.statusCode = res.statusCode;
          reject(err);
        }
      });
    });

    req.on("error", (e) => {
      const err = new Error(redactSecrets(e.message));
      reject(err);
    });

    req.on("timeout", () => {
      req.destroy();
      const err = new Error(`Gemini API request to ${modelName} timed out after ${timeoutMs}ms`);
      err.isTimeout = true;
      err.statusCode = 408;
      reject(err);
    });

    req.write(postData);
    req.end();
  });
}

async function callGemini(prompt, options = {}) {
  const keys = getConfiguredGeminiKeys();
  if (keys.length === 0) {
    throw new Error(
      "No GEMINI_API_KEY configured. Generative AI guidance is disabled in this environment. (GEMINI_API_KEY is not configured)"
    );
  }

  const systemText = options.systemInstruction || DEFAULT_SYSTEM_INSTRUCTION;
  const temperature = options.temperature ?? 0.6;
  const timeoutMs = options.timeoutMs ?? 7000;

  let lastError = null;

  for (const model of MODEL_PRIORITY) {
    for (let keyIdx = 0; keyIdx < keys.length; keyIdx++) {
      const { id: keyId, key: apiKey } = keys[keyIdx];

      try {
        const text = await sendGeminiRequest(
          model,
          prompt,
          systemText,
          temperature,
          apiKey,
          timeoutMs
        );

        if (options.returnMetadata) {
          return { text, model, key: keyId };
        }
        return text;
      } catch (err) {
        lastError = err;

        // 1. Safety refusal / bad request -> Do not retry
        if (err.isSafetyRefusal || err.statusCode === 400) {
          throw err;
        }

        // 2. Rate limit (429) -> Do not rotate keys to evade quota
        if (err.statusCode === 429) {
          console.warn(
            `[Backend Gemini] Rate limit (429) reached on ${model}. Respecting provider quota; halting rotation.`
          );
          throw err;
        }

        // 3. Auth error (401/403) -> Try next key if available
        if (err.statusCode === 401 || err.statusCode === 403) {
          console.warn(
            `[Backend Gemini] Authentication issue on ${keyId} (${err.statusCode}). Attempting next configured key...`
          );
          continue;
        }

        // 4. Temporary server error (500/503/timeout) -> Cooldown
        await new Promise((r) => setTimeout(r, 250));
      }
    }
  }

  throw lastError || new Error("All Gemini models and API keys exhausted.");
}

module.exports = {
  callGemini,
  getConfiguredGeminiKeys,
  hasConfiguredGeminiKey,
  redactSecrets,
  MODEL_PRIORITY,
  DEFAULT_SYSTEM_INSTRUCTION,
};
