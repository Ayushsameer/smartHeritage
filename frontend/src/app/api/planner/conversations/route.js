// frontend/src/app/api/planner/conversations/route.js
// REST Endpoint: Manage User's AI Concierge Conversations

import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import {
  listUserConversations,
  createConversation,
} from "@/lib/conciergeStorageService";
import { generateConversationTitle } from "@/lib/conciergeTitleGenerator";

export async function GET(request) {
  try {
    const user = getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: "Unauthorized. Please log in." }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || "";
    const limit = parseInt(searchParams.get("limit") || "30", 10);
    const offset = parseInt(searchParams.get("offset") || "0", 10);

    const conversations = await listUserConversations({
      userId: user.id,
      limit,
      offset,
      search,
    });

    return NextResponse.json({
      success: true,
      conversations,
    });
  } catch (error) {
    console.error("GET /api/planner/conversations Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const user = getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: "Unauthorized. Please log in." }, { status: 401 });
    }

    const body = await request.json().catch(() => ({}));
    const {
      id = null,
      title = null,
      state = null,
      initialMessage = null,
      bookingStatus = "IN_PROGRESS",
    } = body;

    const resolvedTitle =
      title && title !== "New Planning Session" && title !== "New Chat"
        ? title
        : generateConversationTitle(initialMessage?.text || "", state?.destination);

    const conversation = await createConversation({
      id,
      userId: user.id,
      title: resolvedTitle,
      state,
      initialMessage,
      bookingStatus,
      relatedSiteId: state?.destinationId || null,
    });

    return NextResponse.json({
      success: true,
      conversation,
    });
  } catch (error) {
    console.error("POST /api/planner/conversations Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
