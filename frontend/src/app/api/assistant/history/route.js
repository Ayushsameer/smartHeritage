// frontend/src/app/api/assistant/history/route.js
// REST Endpoint: Persistent Storage for Floating Heritage Assistant Conversations

import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getMongoDb, isMongoConfigured } from "@/lib/mongodb";

export async function GET(request) {
  try {
    const user = getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: true, chats: [] });
    }

    if (isMongoConfigured()) {
      const db = await getMongoDb();
      if (db) {
        const chats = await db
          .collection("assistant_chats")
          .find({ userId: user.id })
          .sort({ updatedAt: -1 })
          .limit(20)
          .toArray();

        return NextResponse.json({
          success: true,
          chats: chats.map((c) => ({
            id: c.chatId || c._id,
            title: c.title,
            updatedAt: c.updatedAt,
            language: c.language || "en",
            activeSite: c.activeSite || null,
            messages: c.messages || [],
          })),
        });
      }
    }

    return NextResponse.json({ success: true, chats: [] });
  } catch (error) {
    console.error("GET /api/assistant/history Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const user = getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: "Authentication required" }, { status: 401 });
    }

    const body = await request.json();
    const { chatId, title, messages, activeSite, language } = body;

    if (!chatId || !Array.isArray(messages)) {
      return NextResponse.json({ success: false, error: "chatId and messages array are required" }, { status: 400 });
    }

    if (isMongoConfigured()) {
      const db = await getMongoDb();
      if (db) {
        await db.collection("assistant_chats").updateOne(
          { chatId, userId: user.id },
          {
            $set: {
              chatId,
              userId: user.id,
              title: title || "Heritage Assistant Chat",
              messages,
              activeSite: activeSite || null,
              language: language || "en",
              updatedAt: new Date(),
            },
            $setOnInsert: {
              createdAt: new Date(),
            },
          },
          { upsert: true }
        );
      }
    }

    return NextResponse.json({ success: true, chatId });
  } catch (error) {
    console.error("POST /api/assistant/history Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
