// frontend/src/lib/conciergeStorageService.js
// HERITAGESMART — PERSISTENT CONVERSATION HISTORY & SAVED HERITAGE PLANS SERVICE
// 100% MongoDB Atlas native persistence with zero SQLite / Prisma dependencies.

import crypto from "crypto";
import { getMongoCollection } from "./mongodb.js";

/**
 * Initializes tables for backward compatibility.
 * Since all persistence is natively handled in MongoDB Atlas, this is an idempotent no-op.
 */
export async function initConciergeTables() {
  return Promise.resolve();
}

// ==========================================
// 1. CONVERSATIONS CRUD (MongoDB Atlas Native)
// ==========================================

export async function listUserConversations({ userId, limit = 30, offset = 0, search = "" }) {
  try {
    const convColl = await getMongoCollection("chat_conversations");
    if (!convColl) return [];

    const numUserId = Number(userId);
    const query = {
      $or: [{ userId: numUserId }, { userId: String(userId) }],
    };

    if (search && search.trim()) {
      query.title = { $regex: search.trim(), $options: "i" };
    }

    const docs = await convColl
      .find(query)
      .sort({ updatedAt: -1 })
      .skip(Number(offset))
      .limit(Number(limit))
      .toArray();

    return docs.map((doc) => ({
      id: doc.id || doc._id,
      userId: doc.userId,
      title: doc.title,
      relatedSiteId: doc.relatedSiteId || null,
      relatedBookingRef: doc.relatedBookingRef || null,
      bookingStatus: doc.bookingStatus || "IN_PROGRESS",
      createdAt: doc.createdAt,
      updatedAt: doc.updatedAt,
      messageCount: doc.messageCount || 0,
      lastMessage: doc.lastMessage || "",
    }));
  } catch (err) {
    console.error("[MongoDB Atlas] listUserConversations Error:", err.message);
    return [];
  }
}

export async function getConversationById({ conversationId, userId }) {
  try {
    const convColl = await getMongoCollection("chat_conversations");
    const msgColl = await getMongoCollection("chat_messages");
    if (!convColl || !msgColl) return null;

    const numUserId = Number(userId);
    const conv = await convColl.findOne({
      $or: [{ _id: conversationId }, { id: conversationId }],
      userId: { $in: [numUserId, String(userId)] },
    });

    if (!conv) {
      return null;
    }

    const convKey = conv.id || conv._id;
    const messages = await msgColl
      .find({
        $or: [{ conversationId: convKey }, { conversationId: conversationId }],
      })
      .sort({ timestamp: 1 })
      .toArray();

    let parsedState = conv.state;
    if (typeof parsedState === "string") {
      try {
        parsedState = JSON.parse(parsedState);
      } catch (e) {}
    }

    let bookingStatus = conv.bookingStatus;
    if (!bookingStatus || bookingStatus === "UNKNOWN") {
      if (conv.relatedBookingRef || parsedState?.step === "BOOKED") {
        bookingStatus = "COMPLETED";
      } else {
        bookingStatus = "IN_PROGRESS";
      }
    }

    return {
      id: conv.id || conv._id,
      userId: conv.userId,
      title: conv.title,
      state: parsedState,
      relatedSiteId: conv.relatedSiteId || null,
      relatedBookingRef: conv.relatedBookingRef || null,
      bookingStatus,
      createdAt: conv.createdAt,
      updatedAt: conv.updatedAt,
      messages: messages.map((m) => {
        let widgets = m.widgets || {};
        if (typeof widgets === "string") {
          try {
            widgets = JSON.parse(widgets);
          } catch (e) {
            widgets = {};
          }
        }
        let quickReplies = m.quickReplies || [];
        if (typeof quickReplies === "string") {
          try {
            quickReplies = JSON.parse(quickReplies);
          } catch (e) {
            quickReplies = [];
          }
        }

        let formattedTime = "";
        try {
          formattedTime = new Date(m.timestamp).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          });
        } catch (e) {
          formattedTime = String(m.timestamp || "");
        }

        return {
          id: m.id || m._id,
          sender: m.sender,
          text: m.text,
          widgets,
          quickReplies,
          timestamp: formattedTime,
        };
      }),
    };
  } catch (err) {
    console.error("[MongoDB Atlas] getConversationById Error:", err.message);
    return null;
  }
}

export async function createConversation({
  id = null,
  userId,
  title = "Heritage Visit Planning",
  state = null,
  initialMessage = null,
  bookingStatus = "IN_PROGRESS",
  relatedSiteId = null,
  relatedBookingRef = null,
}) {
  const convId = id || `conv_${crypto.randomUUID()}`;
  const now = new Date().toISOString();
  const numUserId = Number(userId);

  try {
    const convColl = await getMongoCollection("chat_conversations");
    const msgColl = await getMongoCollection("chat_messages");

    if (convColl) {
      await convColl.updateOne(
        { $or: [{ _id: convId }, { id: convId }] },
        {
          $set: {
            _id: convId,
            id: convId,
            userId: numUserId,
            title,
            state: state || null,
            relatedSiteId: relatedSiteId ? Number(relatedSiteId) : null,
            relatedBookingRef: relatedBookingRef || null,
            bookingStatus,
            messageCount: initialMessage ? 1 : 0,
            lastMessage: initialMessage?.text || "",
            createdAt: now,
            updatedAt: now,
          },
        },
        { upsert: true }
      );

      if (initialMessage && initialMessage.text && msgColl) {
        const msgId = `msg_${crypto.randomUUID()}`;
        await msgColl.insertOne({
          _id: msgId,
          id: msgId,
          conversationId: convId,
          sender: initialMessage.sender || "user",
          text: initialMessage.text || "",
          widgets: initialMessage.widgets || {},
          quickReplies: initialMessage.quickReplies || [],
          timestamp: now,
        });
      }
    }
  } catch (mongoErr) {
    console.error("[MongoDB Atlas] createConversation Error:", mongoErr.message);
    throw mongoErr;
  }

  return {
    id: convId,
    userId: numUserId,
    title,
    state,
    bookingStatus,
    createdAt: now,
    updatedAt: now,
  };
}

export async function saveConversationMessages({
  conversationId,
  userId,
  userMessage = null,
  conciergeReply = null,
  state = null,
  title = null,
  relatedSiteId = null,
  relatedBookingRef = null,
  bookingStatus = null,
}) {
  const now = new Date().toISOString();
  const numUserId = Number(userId);

  const convColl = await getMongoCollection("chat_conversations");
  const msgColl = await getMongoCollection("chat_messages");

  if (!convColl || !msgColl) {
    throw new Error("MongoDB collections unavailable");
  }

  const existing = await convColl.findOne({
    $or: [{ _id: conversationId }, { id: conversationId }],
    userId: { $in: [numUserId, String(userId)] },
  });

  if (!existing) {
    throw new Error("Conversation not found or unauthorized.");
  }

  let addedMessagesCount = 0;

  if (userMessage && userMessage.text) {
    const userMsgId = `msg_${crypto.randomUUID()}`;
    await msgColl.insertOne({
      _id: userMsgId,
      id: userMsgId,
      conversationId,
      sender: "user",
      text: userMessage.text,
      widgets: {},
      quickReplies: [],
      timestamp: now,
    });
    addedMessagesCount++;
  }

  if (conciergeReply && conciergeReply.text) {
    const replyMsgId = `msg_${crypto.randomUUID()}`;
    await msgColl.insertOne({
      _id: replyMsgId,
      id: replyMsgId,
      conversationId,
      sender: "concierge",
      text: conciergeReply.text,
      widgets: conciergeReply.widgets || {},
      quickReplies: conciergeReply.quickReplies || [],
      timestamp: now,
    });
    addedMessagesCount++;
  }

  let resolvedBookingStatus = bookingStatus;
  if (!resolvedBookingStatus) {
    if (relatedBookingRef || state?.step === "BOOKED") {
      resolvedBookingStatus = "COMPLETED";
    } else {
      resolvedBookingStatus = existing.bookingStatus || "IN_PROGRESS";
    }
  }

  let updateTitle = title;
  const currentTitle = existing.title;
  const isGenericTitle =
    !currentTitle ||
    currentTitle === "New Planning Session" ||
    currentTitle === "Heritage Exploration Planning" ||
    currentTitle === "New Chat" ||
    currentTitle === "Untitled Conversation";

  if (!updateTitle && isGenericTitle && state && state.destination) {
    const destName = state.destination.name || "Heritage Destination";
    updateTitle = `${destName} Visit Planning`;
  }

  const mongoUpdate = {
    updatedAt: now,
    bookingStatus: resolvedBookingStatus,
  };
  if (state) mongoUpdate.state = state;
  if (updateTitle) mongoUpdate.title = updateTitle;
  if (relatedSiteId) mongoUpdate.relatedSiteId = Number(relatedSiteId);
  if (relatedBookingRef) mongoUpdate.relatedBookingRef = relatedBookingRef;
  if (conciergeReply?.text) mongoUpdate.lastMessage = conciergeReply.text.substring(0, 120);

  await convColl.updateOne(
    { $or: [{ _id: conversationId }, { id: conversationId }] },
    {
      $set: mongoUpdate,
      $inc: { messageCount: addedMessagesCount },
    }
  );

  return { success: true, bookingStatus: resolvedBookingStatus };
}

export async function renameConversation({ conversationId, userId, newTitle }) {
  const title = (newTitle || "").trim() || "Untitled Conversation";
  const now = new Date().toISOString();
  const numUserId = Number(userId);

  const convColl = await getMongoCollection("chat_conversations");
  if (convColl) {
    await convColl.updateOne(
      {
        $or: [{ _id: conversationId }, { id: conversationId }],
        userId: { $in: [numUserId, String(userId)] },
      },
      { $set: { title, updatedAt: now } }
    );
  }

  return { success: true, conversationId, title };
}

export async function deleteConversation({ conversationId, userId }) {
  const numUserId = Number(userId);
  const convColl = await getMongoCollection("chat_conversations");
  const msgColl = await getMongoCollection("chat_messages");

  if (convColl) {
    await convColl.deleteOne({
      $or: [{ _id: conversationId }, { id: conversationId }],
      userId: { $in: [numUserId, String(userId)] },
    });
  }
  if (msgColl) {
    await msgColl.deleteMany({
      $or: [{ conversationId }, { conversationId: String(conversationId) }],
    });
  }

  return { success: true, conversationId };
}

// ==========================================
// 2. SAVED HERITAGE PLANS CRUD (MongoDB Atlas Native)
// ==========================================

export async function listUserSavedPlans({ userId }) {
  try {
    const planColl = await getMongoCollection("saved_plans");
    if (!planColl) return [];

    const numUserId = Number(userId);
    const plans = await planColl
      .find({ userId: { $in: [numUserId, String(userId)] } })
      .sort({ updatedAt: -1 })
      .toArray();

    return plans.map((p) => {
      let visitorSummary = p.visitorSummary;
      if (typeof visitorSummary === "string") {
        try {
          visitorSummary = JSON.parse(visitorSummary);
        } catch (e) {}
      }
      let crowdRecommendation = p.crowdRecommendation;
      if (typeof crowdRecommendation === "string") {
        try {
          crowdRecommendation = JSON.parse(crowdRecommendation);
        } catch (e) {}
      }

      return {
        id: p.id || p._id,
        userId: p.userId,
        conversationId: p.conversationId,
        title: p.title,
        siteSlug: p.siteSlug,
        siteName: p.siteName,
        category: p.category,
        targetDate: p.targetDate,
        timeSlot: p.timeSlot,
        visitorSummary,
        crowdRecommendation,
        relatedBookingCode: p.relatedBookingCode,
        createdAt: p.createdAt,
        updatedAt: p.updatedAt,
      };
    });
  } catch (err) {
    console.error("[MongoDB Atlas] listUserSavedPlans Error:", err.message);
    return [];
  }
}

export async function getSavedPlanById({ planId, userId }) {
  try {
    const planColl = await getMongoCollection("saved_plans");
    if (!planColl) return null;

    const numUserId = Number(userId);
    const p = await planColl.findOne({
      $or: [{ _id: planId }, { id: planId }],
      userId: { $in: [numUserId, String(userId)] },
    });

    if (!p) return null;

    let visitorSummary = p.visitorSummary;
    if (typeof visitorSummary === "string") {
      try {
        visitorSummary = JSON.parse(visitorSummary);
      } catch (e) {}
    }
    let crowdRecommendation = p.crowdRecommendation;
    if (typeof crowdRecommendation === "string") {
      try {
        crowdRecommendation = JSON.parse(crowdRecommendation);
      } catch (e) {}
    }

    return {
      id: p.id || p._id,
      userId: p.userId,
      conversationId: p.conversationId,
      title: p.title,
      siteSlug: p.siteSlug,
      siteName: p.siteName,
      category: p.category,
      targetDate: p.targetDate,
      timeSlot: p.timeSlot,
      visitorSummary,
      crowdRecommendation,
      relatedBookingCode: p.relatedBookingCode,
      createdAt: p.createdAt,
      updatedAt: p.updatedAt,
    };
  } catch (err) {
    console.error("[MongoDB Atlas] getSavedPlanById Error:", err.message);
    return null;
  }
}

export async function createSavedPlan({
  userId,
  conversationId = null,
  title,
  siteSlug,
  siteName,
  category = null,
  targetDate,
  timeSlot = null,
  visitorSummary = null,
  crowdRecommendation = null,
  relatedBookingCode = null,
}) {
  const id = `plan_${crypto.randomUUID()}`;
  const now = new Date().toISOString();
  const planTitle = title || `${siteName || "Heritage"} Tour Plan (${targetDate})`;
  const numUserId = Number(userId);

  try {
    const planColl = await getMongoCollection("saved_plans");
    if (planColl) {
      await planColl.insertOne({
        _id: id,
        id,
        userId: numUserId,
        conversationId,
        title: planTitle,
        siteSlug,
        siteName,
        category,
        targetDate,
        timeSlot,
        visitorSummary,
        crowdRecommendation,
        relatedBookingCode,
        createdAt: now,
        updatedAt: now,
      });
    }
  } catch (mongoErr) {
    console.error("[MongoDB Atlas] createSavedPlan Error:", mongoErr.message);
    throw mongoErr;
  }

  return {
    id,
    userId: numUserId,
    conversationId,
    title: planTitle,
    siteSlug,
    siteName,
    category,
    targetDate,
    timeSlot,
    visitorSummary,
    crowdRecommendation,
    relatedBookingCode,
    createdAt: now,
    updatedAt: now,
  };
}

export async function updateSavedPlan({
  planId,
  userId,
  title = null,
  targetDate = null,
  timeSlot = null,
  visitorSummary = null,
  crowdRecommendation = null,
}) {
  const now = new Date().toISOString();
  const numUserId = Number(userId);

  try {
    const planColl = await getMongoCollection("saved_plans");
    if (planColl) {
      const updateObj = { updatedAt: now };
      if (title !== null) updateObj.title = title;
      if (targetDate !== null) updateObj.targetDate = targetDate;
      if (timeSlot !== null) updateObj.timeSlot = timeSlot;
      if (visitorSummary !== null) updateObj.visitorSummary = visitorSummary;
      if (crowdRecommendation !== null) updateObj.crowdRecommendation = crowdRecommendation;

      await planColl.updateOne(
        {
          $or: [{ _id: planId }, { id: planId }],
          userId: { $in: [numUserId, String(userId)] },
        },
        { $set: updateObj }
      );
    }
  } catch (mongoErr) {
    console.error("[MongoDB Atlas] updateSavedPlan Error:", mongoErr.message);
    throw mongoErr;
  }

  return { success: true, planId };
}

export async function deleteSavedPlan({ planId, userId }) {
  const numUserId = Number(userId);

  try {
    const planColl = await getMongoCollection("saved_plans");
    if (planColl) {
      await planColl.deleteOne({
        $or: [{ _id: planId }, { id: planId }],
        userId: { $in: [numUserId, String(userId)] },
      });
    }
  } catch (mongoErr) {
    console.error("[MongoDB Atlas] deleteSavedPlan Error:", mongoErr.message);
    throw mongoErr;
  }

  return { success: true, planId };
}
