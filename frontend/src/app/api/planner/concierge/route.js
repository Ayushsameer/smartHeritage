// app/api/planner/concierge/route.js
// REST Endpoint: HeritageSmart Intelligent Conversational Tourism Concierge
// Combines authentic ASI catalog, crowd intelligence engine, geospatial distance,
// conversational state management, and persistent session storage.

import { NextResponse } from "next/server";
import { processConciergeTurn, getInitialState } from "@/lib/conciergeEngine";
import { getCurrentUser } from "@/lib/auth";
import {
  createConversation,
  saveConversationMessages,
  getConversationById,
} from "@/lib/conciergeStorageService";
import { generateConversationTitle } from "@/lib/conciergeTitleGenerator";

export async function POST(request) {
  try {
    const body = await request.json();
    const {
      message = "",
      state = null,
      location = null,
      action = null,
      actionPayload = null,
      conversationId = null,
      language = "en",
      title = null,
    } = body;

    const currentUser = getCurrentUser();
    let activeConversationId = conversationId;
    let generatedTitle = title;
    let initialBookingStatus = "IN_PROGRESS";
    let resolvedState = state;

    // AI CONTEXT RESTORATION FROM PERSISTENT DATABASE / MONGODB
    // If conversationId is provided but client state is empty (e.g. after refresh or navigation),
    // restore the conversation's saved destination, date, slot, and visitor choices from the database.
    if (currentUser && activeConversationId) {
      try {
        const existingConv = await getConversationById({
          conversationId: activeConversationId,
          userId: currentUser.id,
        });
        if (existingConv) {
          if (!generatedTitle) generatedTitle = existingConv.title;
          if (!resolvedState && existingConv.state) {
            resolvedState = existingConv.state;
          } else if (resolvedState && existingConv.state) {
            // Merge existing destination/date if missing from current turn
            resolvedState = {
              ...existingConv.state,
              ...resolvedState,
            };
          }
        }
      } catch (convLookupErr) {
        // Continue gracefully
      }
    }

    // 1. INSTANT CONVERSATION CREATION BEFORE ENGINE PROCESSING
    // Guarantee that if the user starts interacting or leaves midway, the conversation is already stored
    if (currentUser) {
      if (!activeConversationId) {
        generatedTitle =
          title ||
          generateConversationTitle(message, resolvedState?.destination);

        const newConv = await createConversation({
          id: conversationId,
          userId: currentUser.id,
          title: generatedTitle,
          state: resolvedState,
          initialMessage: message ? { sender: "user", text: message } : null,
          bookingStatus: initialBookingStatus,
          relatedSiteId: resolvedState?.destinationId || null,
        });
        activeConversationId = newConv.id;
      } else if (!generatedTitle) {
        // If title is currently generic, generate a better one
        generatedTitle = generateConversationTitle(message, resolvedState?.destination);
      }
    }

    // 2. Process the conversational turn with the Concierge Engine
    const result = await processConciergeTurn({
      message,
      state: resolvedState,
      location,
      action,
      actionPayload,
      language,
    });

    // Determine booking status
    const isBooked =
      action === "CONFIRM_BOOKING" ||
      result.state?.step === "BOOKED" ||
      Boolean(result.state?.bookingReference);

    const bookingStatus = isBooked ? "COMPLETED" : "IN_PROGRESS";

    // 3. PERSIST CONCIERGE REPLY AND UPDATED CONVERSATION STATE
    if (currentUser && activeConversationId) {
      try {
        await saveConversationMessages({
          conversationId: activeConversationId,
          userId: currentUser.id,
          // Only pass userMessage if it wasn't already stored during initial conversation creation
          userMessage: conversationId ? (message ? { text: message } : null) : null,
          conciergeReply: {
            text: result.reply,
            widgets: result.widgets,
            quickReplies: result.quickReplies,
          },
          state: result.state,
          title: generatedTitle,
          relatedSiteId: result.state?.destinationId || null,
          relatedBookingRef: result.state?.bookingReference || null,
          bookingStatus,
        });
      } catch (storageErr) {
        console.warn("Notice: Failed to persist concierge turn:", storageErr.message);
      }
    }

    return NextResponse.json({
      success: true,
      conversationId: activeConversationId,
      title: generatedTitle,
      bookingStatus,
      currentUser: currentUser
        ? { id: currentUser.id, name: currentUser.name, email: currentUser.email, role: currentUser.role }
        : null,
      ...result,
    });
  } catch (error) {
    console.error("POST /api/planner/concierge Error:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to process concierge request.",
        details: error.message,
        reply: "I encountered a brief connection issue. Please tell me which monument you'd like to visit or choose one of the options below.",
        state: getInitialState(),
        quickReplies: ["Taj Mahal", "Red Fort", "Amer Fort", "Golden Temple"],
      },
      { status: 500 }
    );
  }
}
