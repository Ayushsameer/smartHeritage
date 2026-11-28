// frontend/src/app/api/assistant/chat/route.js
// Centralized REST Endpoint for Rebuilt AI Assistant
// Backed by 3-Key Gemini Failover, Authoritative Dossiers & Strict Navigation Allowlist.

import { NextResponse } from "next/server";
import { processAssistantMessage } from "@/lib/assistant/chatEngine";

export async function POST(request) {
  try {
    const body = await request.json();
    const { message, siteId, language = "en", history = [], activeSite = null } = body;

    if (!message || typeof message !== "string" || !message.trim()) {
      return NextResponse.json(
        { error: "Query message is required." },
        { status: 400 }
      );
    }

    const result = await processAssistantMessage({
      message: message.trim(),
      siteId: siteId || null,
      language: language === "hi" ? "hi" : language === "hinglish" ? "hinglish" : "en",
      history: Array.isArray(history) ? history : [],
      activeSite: activeSite || null,
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("POST /api/assistant/chat error:", error);
    return NextResponse.json(
      { error: "Failed to process assistant question." },
      { status: 500 }
    );
  }
}
