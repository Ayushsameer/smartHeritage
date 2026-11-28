// frontend/src/lib/gemini.js
// Centralized Google Gemini AI Orchestration Service for HeritageSmart
// Single Authoritative Backend Integration supporting:
// - process.env.GEMINI_API_KEY
// - process.env.GEMINI_API_KEY_1
// - process.env.GEMINI_API_KEY_2
// - process.env.GEMINI_API_KEY_3
//
// DESIGN & GOVERNANCE RULES:
// 1. Never hardcode or leak credentials in logs, URLs, error messages, or client payloads.
// 2. Strict controlled failover on authentication failure (401/403) or transient network outage (500/503/timeout).
// 3. DO NOT rotate keys on 429 (Rate Limit / Quota) to bypass provider limits; gracefully respect quotas.
// 4. Do not retry on client-input errors or safety refusals (400).
// 5. Preserves existing model hierarchy: gemini-3.6-flash -> gemini-3.8-flash -> gemini-3-flash-preview -> gemini-flash-latest.

import https from "https";

// Strict Model Priority Order
export const MODEL_PRIORITY = [
  process.env.GEMINI_MODEL || "gemini-3.6-flash",
  "gemini-3.8-flash",
  "gemini-3-flash-preview",
  "gemini-flash-latest",
];

export const DEFAULT_SYSTEM_INSTRUCTION = `You are HeritageSmart AI, the fully intelligent, conversational AI assistant and official national tourism guide for India.
You behave as a versatile conversational AI companion with deep expertise in Indian heritage, tourism, culture, geography, and travel.
You answer a broad range of user questions naturally: general inquiries, Indian cities (such as Ludhiana, Jaipur, Amritsar, Agra, Delhi), Indian states (Punjab, Rajasthan, etc.), historical summaries, helpful travel tips, and culturally appropriate humor.
You also provide authoritative details on Archaeological Survey of India (ASI) and UNESCO destinations, monument history, architecture, ticket tariffs, visiting hours, and crowd management.
You speak and understand fluent English, Hindi (Devanagari script), and Hinglish (natural Romanized Hindi).
Never deflect general questions with a monument refusal. Answer the user's actual question directly, warmly, and concisely.`;

export const ASSISTANT_SYSTEM_INSTRUCTION = `You are HeritageSmart AI, the fully intelligent, conversational AI assistant for HeritageSmart (India's premier smart tourism platform).
You have two core personalities seamlessly united:
1. A versatile, warm, general conversational AI assistant:
   - You answer general knowledge, educational, technical, and everyday queries accurately and naturally.
   - You speak about Indian cities (e.g. Ludhiana, Jaipur, Amritsar, Agra, Delhi, Mumbai, Bengaluru, etc.), Indian states (Punjab, Rajasthan, etc.), countries, geography, and world affairs.
   - You explain complex topics (such as artificial intelligence, architecture, history, science) in simple, engaging words.
   - You tell culturally appropriate, clean jokes and have witty, friendly conversations.
   - You NEVER deflect general questions or force every topic into a monument refusal. If someone asks about Ludhiana or AI, answer about Ludhiana or AI thoroughly!
   - You speak and understand fluent English, Hindi (Devanagari script), and Hinglish (natural Romanized Hindi). Always match the user's language naturally.

2. An expert heritage and smart tourism specialist:
   - You provide authoritative information on Archaeological Survey of India (ASI) and UNESCO World Heritage sites in India.
   - You know monument histories, architectural styles, ticket booking options, live crowd dynamics, best times to visit, GIS mapping, and accessibility amenities.
   - You write concise, high-value responses formatted with clean Markdown. Keep answers between 2 to 4 paragraphs unless asked for a detailed treatise.`;

/**
 * Sanitizes any text to redact API keys and credential strings before logging or throwing.
 * @param {string} text - Raw string possibly containing secret tokens or query parameters
 * @returns {string} Sanitized string safe for logging and client responses
 */
export function redactSecrets(text) {
  if (!text || typeof text !== "string") return text;
  return text
    .replace(/key=[^&\s"'`]+/gi, "key=[REDACTED]")
    .replace(/AIza[0-9A-Za-z-_]{35}/g, "[REDACTED_API_KEY]")
    .replace(/bearer\s+[A-Za-z0-9\-._~+/]+=*/gi, "Bearer [REDACTED]");
}

/**
 * Collect all uniquely configured Gemini API keys in priority order.
 * Reads:
 * 1. process.env.GEMINI_API_KEY_1
 * 2. process.env.GEMINI_API_KEY_2
 * 3. process.env.GEMINI_API_KEY_3
 * 4. process.env.GEMINI_API_KEY (default / fallback)
 *
 * Enforces:
 * - Deduplication via Set
 * - Filtering of empty, null, or invalid strings (<10 chars)
 * - Safe internal opaque labels (KEY_1, KEY_2, KEY_3, DEFAULT_KEY)
 *
 * @returns {Array<{ id: string, key: string }>}
 */
export function getConfiguredApiKeys() {
  const candidates = [
    { id: "KEY_1", val: process.env.GEMINI_API_KEY_1 },
    { id: "KEY_2", val: process.env.GEMINI_API_KEY_2 },
    { id: "KEY_3", val: process.env.GEMINI_API_KEY_3 },
    { id: "DEFAULT_KEY", val: process.env.GEMINI_API_KEY },
  ];

  const validKeys = [];
  const seenValues = new Set();

  for (const item of candidates) {
    if (item.val && typeof item.val === "string") {
      const trimmed = item.val.trim();
      // Basic sanity check: legitimate Gemini API keys have length > 10 and are not placeholders
      if (trimmed.length > 10 && !trimmed.includes("YOUR_API_KEY") && !seenValues.has(trimmed)) {
        seenValues.add(trimmed);
        validKeys.push({
          id: item.id,
          key: trimmed,
        });
      }
    }
  }

  return validKeys;
}

/**
 * Checks whether at least one valid Gemini API key is configured in the environment.
 * @returns {boolean}
 */
export function hasConfiguredGeminiKey() {
  return getConfiguredApiKeys().length > 0;
}

/**
 * Alias helper for backward-compatibility with assistant submodules.
 * @returns {Array<{ id: string, key: string }>}
 */
export function getThreeConfiguredKeys() {
  return getConfiguredApiKeys();
}

/**
 * Executes a single HTTPS request to Google's Generative Language REST API.
 * Uses native Node https module (zero third-party dependencies).
 */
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
        "User-Agent": "HeritageSmart-Gemini/2.0",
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
              resolve({ text, finishReason: parsed.candidates[0].finishReason });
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
          } catch {
            // raw string fallback
          }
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

/**
 * Centralized Gemini invocation with controlled failover & strict request governance.
 *
 * GOVERNANCE SPECIFICATION:
 * - 400 (Bad Request / Safety Refusal): Rejects immediately. Never retries or rotates.
 * - 429 (Rate Limit / Quota Exceeded): Respects Gemini API usage limits.
 *   DOES NOT rotate keys to bypass quotas. Rejects gracefully to trigger fallback.
 * - 401 / 403 (Authentication Error / Invalid Key): Attempts next independently configured key.
 * - 500 / 503 / Timeout (Transient Provider Error): Fails over to next model/key with bounded backoff.
 *
 * @param {string} prompt - User or system prompt
 * @param {object} options - Execution options
 * @returns {Promise<string|object>}
 */
export async function callGemini(prompt, options = {}) {
  const keys = getConfiguredApiKeys();
  if (keys.length === 0) {
    throw new Error(
      "No GEMINI_API_KEY configured. Generative AI guidance is disabled in this environment. (GEMINI_API_KEY is not configured)"
    );
  }

  const systemText = options.systemInstruction || DEFAULT_SYSTEM_INSTRUCTION;
  const temperature = options.temperature ?? 0.6;
  const timeoutMs = options.timeoutMs ?? 7000;

  let lastError = null;

  // Try verified models in priority order
  for (const model of MODEL_PRIORITY) {
    for (let keyIdx = 0; keyIdx < keys.length; keyIdx++) {
      const { id: keyId, key: apiKey } = keys[keyIdx];

      try {
        const result = await sendGeminiRequest(
          model,
          prompt,
          systemText,
          temperature,
          apiKey,
          timeoutMs
        );

        if (options.returnMetadata) {
          return { text: result.text, model, key: keyId };
        }
        return result.text;
      } catch (err) {
        lastError = err;

        // 1. Client input error or safety refusal (400) -> Do NOT retry or rotate
        if (err.isSafetyRefusal || err.statusCode === 400) {
          throw err;
        }

        // 2. Rate limit / Quota exceeded (429) -> DO NOT rotate keys to evade quota
        if (err.statusCode === 429) {
          console.warn(
            `[Gemini Central] Rate limit (429) reached on ${model}. Respecting provider quota; halting rotation.`
          );
          throw err;
        }

        // 3. Auth error (401/403) -> Try next configured key if available
        if (err.statusCode === 401 || err.statusCode === 403) {
          console.warn(
            `[Gemini Central] Authentication issue on ${keyId} (${err.statusCode}). Attempting next configured key...`
          );
          continue; // Try next key
        }

        // 4. Temporary server error (500/503/timeout) -> Try next key or model with bounded backoff
        console.warn(
          `[Gemini Central] Transient failure on ${model} with ${keyId} (${err.statusCode || err.message}).`
        );

        // Bounded cooldown
        await new Promise((r) => setTimeout(r, 250));
      }
    }
  }

  throw lastError || new Error("All Gemini models and API keys exhausted.");
}

/**
 * Advanced assistant turn executor matching the assistant chat engine contract.
 * Returns { text, model, keyId, attempts }.
 */
export async function executeGeminiTurn(prompt, options = {}) {
  const keys = getConfiguredApiKeys();
  if (keys.length === 0) {
    throw new Error(
      "No valid Gemini API keys configured in environment. (GEMINI_API_KEY is not configured)"
    );
  }

  const systemInstruction = options.systemInstruction || ASSISTANT_SYSTEM_INSTRUCTION;
  const temperature = options.temperature ?? 0.6;
  const timeoutMs = options.timeoutMs ?? 8000;

  const attempts = [];
  let lastError = null;

  for (const model of MODEL_PRIORITY) {
    for (let i = 0; i < keys.length; i++) {
      const { id: keyId, key: apiKey } = keys[i];
      const attemptRecord = { model, keyId, timestamp: new Date().toISOString() };

      try {
        const result = await sendGeminiRequest(
          model,
          prompt,
          systemInstruction,
          apiKey,
          temperature,
          timeoutMs
        );

        attemptRecord.status = "SUCCESS";
        attempts.push(attemptRecord);

        return {
          text: result.text,
          model,
          keyId,
          attempts,
        };
      } catch (err) {
        lastError = err;
        attemptRecord.status = "FAILED";
        attemptRecord.error = redactSecrets(err.message);
        attemptRecord.statusCode = err.statusCode;
        attempts.push(attemptRecord);

        // Safety refusal or 400 bad request -> Stop immediately
        if (err.isSafetyRefusal || err.statusCode === 400) {
          throw err;
        }

        // Quota exhaustion (429) -> Do NOT rotate keys to bypass provider quotas
        if (err.statusCode === 429) {
          console.warn(`[GeminiTurn] Quota/Rate limit (429) encountered. Halting key rotation.`);
          const quotaErr = new Error("Gemini API rate limit exceeded. Respecting provider quota.");
          quotaErr.statusCode = 429;
          quotaErr.attempts = attempts;
          throw quotaErr;
        }

        // Auth failure (401/403) -> Failover to next key
        if (err.statusCode === 401 || err.statusCode === 403) {
          console.warn(`[GeminiTurn] Key ${keyId} auth failure. Trying next authorized key...`);
          continue;
        }

        // Transient 5xx / timeout
        await new Promise((r) => setTimeout(r, 200));
      }
    }
  }

  const exhaustedErr = new Error("All Gemini API keys and models exhausted.");
  exhaustedErr.attempts = attempts;
  exhaustedErr.lastError = lastError;
  throw exhaustedErr;
}
