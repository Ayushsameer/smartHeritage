// frontend/src/app/api/assistant/tts/route.js
// Dedicated High-Fidelity Text-to-Speech (TTS) API Route
// Provides authentic, studio-quality speech audio in Hindi and English.
// Overcomes client-side browser/OS limitations where Hindi language packs are not installed.

import { NextResponse } from "next/server";
import https from "https";

// Helper to fetch a single TTS audio chunk as a Buffer
function fetchTtsChunk(text, lang) {
  return new Promise((resolve, reject) => {
    const encodedText = encodeURIComponent(text);
    const url = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodedText}&tl=${lang}&client=tw-ob`;

    const req = https.get(
      url,
      {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
          Referer: "https://translate.google.com/",
        },
      },
      (res) => {
        if (res.statusCode !== 200) {
          return reject(new Error(`TTS service returned status code ${res.statusCode}`));
        }
        const data = [];
        res.on("data", (chunk) => data.push(chunk));
        res.on("end", () => resolve(Buffer.concat(data)));
      }
    );

    req.on("error", (err) => reject(err));
    req.setTimeout(8000, () => {
      req.destroy();
      reject(new Error("TTS request timed out"));
    });
  });
}

// Clean text for optimal speech synthesis
function cleanTextForSpeech(text) {
  if (!text) return "";
  return text
    .replace(/[*_#`~]/g, "") // Remove markdown formatting
    .replace(/[•●■]/g, " ") // Remove bullet points
    .replace(/\s+/g, " ") // Normalize whitespace
    .trim();
}

// Split text into natural sentence chunks within the TTS service character limit (~180 chars)
function splitIntoChunks(text, maxLen = 175) {
  const sentences = text.split(/([।\.\n!\?]+)/).filter(Boolean);
  const chunks = [];
  let cur = "";

  for (let i = 0; i < sentences.length; i++) {
    const s = sentences[i];
    if ((cur + s).length <= maxLen) {
      cur += s;
    } else {
      if (cur.trim()) chunks.push(cur.trim());
      if (s.length > maxLen) {
        const words = s.split(/([,;\s]+)/);
        let sub = "";
        for (const w of words) {
          if ((sub + w).length <= maxLen) {
            sub += w;
          } else {
            if (sub.trim()) chunks.push(sub.trim());
            sub = w;
          }
        }
        cur = sub;
      } else {
        cur = s;
      }
    }
  }
  if (cur.trim()) chunks.push(cur.trim());
  return chunks;
}

export async function POST(request) {
  try {
    const body = await request.json();
    const rawText = body.text || "";
    let lang = body.lang || "hi";

    if (!rawText.trim()) {
      return NextResponse.json({ error: "Text is required for TTS." }, { status: 400 });
    }

    // Auto-detect Hindi if Devanagari Unicode characters are present
    const hasHindiChars = /[\u0900-\u097F]/.test(rawText);
    if (hasHindiChars) {
      lang = "hi";
    }

    const cleanedText = cleanTextForSpeech(rawText);
    const chunks = splitIntoChunks(cleanedText, 175);

    if (chunks.length === 0) {
      return NextResponse.json({ error: "No speakable text provided." }, { status: 400 });
    }

    // Fetch all audio chunks in sequence with concurrency limit
    const audioBuffers = [];
    for (const chunk of chunks) {
      try {
        const buf = await fetchTtsChunk(chunk, lang);
        if (buf && buf.length > 0) {
          audioBuffers.push(buf);
        }
      } catch (err) {
        console.warn(`[TTS Route] Failed chunk for "${chunk.slice(0, 30)}...":`, err.message);
      }
    }

    if (audioBuffers.length === 0) {
      return NextResponse.json({ error: "Failed to synthesize audio." }, { status: 502 });
    }

    const fullAudioBuffer = Buffer.concat(audioBuffers);

    return new Response(fullAudioBuffer, {
      status: 200,
      headers: {
        "Content-Type": "audio/mpeg",
        "Content-Length": fullAudioBuffer.length.toString(),
        "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
      },
    });
  } catch (error) {
    console.error("POST /api/assistant/tts Error:", error);
    return NextResponse.json({ error: "TTS generation failed." }, { status: 500 });
  }
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const rawText = searchParams.get("text") || "";
    let lang = searchParams.get("lang") || "hi";

    if (!rawText.trim()) {
      return NextResponse.json({ error: "Text query param is required." }, { status: 400 });
    }

    const hasHindiChars = /[\u0900-\u097F]/.test(rawText);
    if (hasHindiChars) {
      lang = "hi";
    }

    const cleanedText = cleanTextForSpeech(rawText);
    const chunks = splitIntoChunks(cleanedText, 175);

    const audioBuffers = [];
    for (const chunk of chunks) {
      try {
        const buf = await fetchTtsChunk(chunk, lang);
        if (buf && buf.length > 0) {
          audioBuffers.push(buf);
        }
      } catch (err) {
        console.warn(`[TTS GET Route] Failed chunk:`, err.message);
      }
    }

    if (audioBuffers.length === 0) {
      return NextResponse.json({ error: "Failed to synthesize audio." }, { status: 502 });
    }

    const fullAudioBuffer = Buffer.concat(audioBuffers);

    return new Response(fullAudioBuffer, {
      status: 200,
      headers: {
        "Content-Type": "audio/mpeg",
        "Content-Length": fullAudioBuffer.length.toString(),
        "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
      },
    });
  } catch (error) {
    console.error("GET /api/assistant/tts Error:", error);
    return NextResponse.json({ error: "TTS generation failed." }, { status: 500 });
  }
}
