// frontend/src/app/api/planner/conversations/[id]/route.js
// REST Endpoint: Manage a Single Conversation (Fetch, Rename, Delete)

import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import {
  getConversationById,
  renameConversation,
  deleteConversation,
} from "@/lib/conciergeStorageService";

export async function GET(request, { params }) {
  try {
    const user = getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: "Unauthorized. Please log in." }, { status: 401 });
    }

    const { id } = params;
    const conversation = await getConversationById({ conversationId: id, userId: user.id });

    if (!conversation) {
      return NextResponse.json({ success: false, error: "Conversation not found." }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      conversation,
    });
  } catch (error) {
    console.error("GET /api/planner/conversations/[id] Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PATCH(request, { params }) {
  try {
    const user = getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: "Unauthorized. Please log in." }, { status: 401 });
    }

    const { id } = params;
    const body = await request.json();
    const { title } = body;

    if (!title || !title.trim()) {
      return NextResponse.json({ success: false, error: "Title is required." }, { status: 400 });
    }

    const result = await renameConversation({
      conversationId: id,
      userId: user.id,
      newTitle: title.trim(),
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("PATCH /api/planner/conversations/[id] Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const user = getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: "Unauthorized. Please log in." }, { status: 401 });
    }

    const { id } = params;
    const result = await deleteConversation({
      conversationId: id,
      userId: user.id,
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("DELETE /api/planner/conversations/[id] Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
