// scripts/test_booking_conversations.js
// Verification suite for HeritageSmart Instant AI Booking Chat Creation & Dynamic Titles

const jwt = require("jsonwebtoken");

const JWT_SECRET = "heritage_smart_super_secret_jwt_key_2026";
const BASE_URL = "http://localhost:3000";

function makeToken(user) {
  return jwt.sign(user, JWT_SECRET, { algorithm: "HS256", expiresIn: "7d" });
}

const userA = { id: 29, email: "tourist@heritagesmart.in", name: "Rohan Verma", role: "USER" };
const userB = { id: 99, email: "priya@heritagesmart.in", name: "Priya Sharma", role: "USER" };

const tokenA = makeToken(userA);
const tokenB = makeToken(userB);

async function postConcierge({ message, conversationId, action, actionPayload, state, token = tokenA }) {
  const res = await fetch(`${BASE_URL}/api/planner/concierge`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: `heritage_token=${token}`,
    },
    body: JSON.stringify({
      message,
      conversationId,
      action,
      actionPayload,
      state,
      language: "en",
    }),
  });
  const data = await res.json();
  return { status: res.status, ok: res.ok, data };
}

async function getConversations(token = tokenA) {
  const res = await fetch(`${BASE_URL}/api/planner/conversations`, {
    headers: {
      Cookie: `heritage_token=${token}`,
    },
  });
  const data = await res.json();
  return { status: res.status, ok: res.ok, data };
}

async function getSingleConversation(convId, token = tokenA) {
  const res = await fetch(`${BASE_URL}/api/planner/conversations/${convId}`, {
    headers: {
      Cookie: `heritage_token=${token}`,
    },
  });
  const data = await res.json();
  return { status: res.status, ok: res.ok, data };
}

function assert(scenario, condition, details = "") {
  if (condition) {
    console.log(`  ✅ [PASS] ${scenario}`);
  } else {
    console.error(`  ❌ [FAIL] ${scenario} ${details ? `(${details})` : ""}`);
    process.exitCode = 1;
  }
}

async function runTests() {
  console.log("==================================================================");
  console.log("HERITAGESMART — INSTANT AI BOOKING CHAT & DYNAMIC TITLES TEST SUITE");
  console.log("==================================================================");

  // -------------------------------------------------------------
  // Scenario 1: User clicks suggested Taj Mahal booking prompt -> instant chat & dynamic title
  // -------------------------------------------------------------
  console.log("\n--- Scenario 1: Immediate Creation on Suggested Prompt Click ---");
  const turn1 = await postConcierge({ message: "Book tickets for Taj Mahal" });
  assert("API returns success and conversationId immediately", turn1.ok && turn1.data.conversationId);
  const convId1 = turn1.data.conversationId;
  assert("Conversation title is 'Taj Mahal Ticket Booking'", turn1.data.title === "Taj Mahal Ticket Booking", `got: ${turn1.data.title}`);
  assert("Initial booking status is IN_PROGRESS", turn1.data.bookingStatus === "IN_PROGRESS", `got: ${turn1.data.bookingStatus}`);

  // Check that the conversation is immediately visible in Chat History
  const history1 = await getConversations();
  const found1 = history1.data.conversations.find((c) => c.id === convId1);
  assert("Conversation immediately appears in Chat History list", Boolean(found1));
  assert("History list displays 'Taj Mahal Ticket Booking' with IN_PROGRESS", found1 && found1.title === "Taj Mahal Ticket Booking" && found1.bookingStatus === "IN_PROGRESS");

  // -------------------------------------------------------------
  // Scenario 2: Custom booking query -> dynamic title
  // -------------------------------------------------------------
  console.log("\n--- Scenario 2: Custom Booking Query & Dynamic Title ---");
  const turn2 = await postConcierge({ message: "Show ticket prices for Red Fort" });
  assert("Custom query creates conversation with title 'Red Fort Ticket Enquiry'", turn2.data.title === "Red Fort Ticket Enquiry", `got: ${turn2.data.title}`);
  const convId2 = turn2.data.conversationId;

  // -------------------------------------------------------------
  // Scenario 3: User leaves midway before selecting tickets -> remains IN_PROGRESS in history
  // -------------------------------------------------------------
  console.log("\n--- Scenario 3: Incomplete Booking Preserved In History ---");
  const history3 = await getConversations();
  const incompleteConv = history3.data.conversations.find((c) => c.id === convId1);
  assert("Incomplete conversation is saved in Chat History", Boolean(incompleteConv));
  assert("Incomplete booking is NEVER marked as confirmed (status is IN_PROGRESS)", incompleteConv && incompleteConv.bookingStatus === "IN_PROGRESS");

  // -------------------------------------------------------------
  // Scenario 4: User completes booking -> same chat retained & updated to COMPLETED
  // -------------------------------------------------------------
  console.log("\n--- Scenario 4: Booking Completion Updates Status to COMPLETED ---");
  const completionTurn = await postConcierge({
    action: "CONFIRM_BOOKING",
    conversationId: convId1,
    state: {
      ...turn1.data.state,
      destination: turn1.data.state?.destination || { name: "Taj Mahal", id: 68 },
      slot: { id: 1, startTime: "09:00 AM", endTime: "11:00 AM" },
      visitors: [{ ticketTypeId: 1, quantity: 2, price: 50 }],
      totalAmount: 100,
      step: "BOOKED",
      bookingReference: "HS-TEST-8842",
    },
  });
  assert("Same conversation ID retained upon booking completion", completionTurn.data.conversationId === convId1);
  assert("Conversation status updated to COMPLETED", completionTurn.data.bookingStatus === "COMPLETED");

  const history4 = await getConversations();
  const completedConv = history4.data.conversations.find((c) => c.id === convId1);
  assert("Chat history reflects COMPLETED status with related booking reference", completedConv && completedConv.bookingStatus === "COMPLETED" && completedConv.relatedBookingRef === "HS-TEST-8842");

  // -------------------------------------------------------------
  // Scenario 5: Multiple messages in session -> single conversation, no duplicates
  // -------------------------------------------------------------
  console.log("\n--- Scenario 5: Multi-Turn Single Conversation Continuity ---");
  const followUpTurn1 = await postConcierge({
    conversationId: convId2,
    message: "What is the best time to visit Red Fort?",
    state: turn2.data.state,
  });
  const followUpTurn2 = await postConcierge({
    conversationId: convId2,
    message: "Is wheelchair accessibility available there?",
    state: followUpTurn1.data.state,
  });
  assert("Turn 2 reuses exact same conversation ID", followUpTurn1.data.conversationId === convId2);
  assert("Turn 3 reuses exact same conversation ID", followUpTurn2.data.conversationId === convId2);

  const history5 = await getConversations();
  const matchingConv2 = history5.data.conversations.filter((c) => c.id === convId2);
  assert("No duplicate conversations created for multi-turn thread (count = 1)", matchingConv2.length === 1);
  assert("Message count increased progressively", matchingConv2[0].messageCount >= 3, `count: ${matchingConv2[0].messageCount}`);

  // -------------------------------------------------------------
  // Scenario 6: Page refresh -> conversation remains available in history
  // -------------------------------------------------------------
  console.log("\n--- Scenario 6: Persistence Across Refreshes ---");
  const refreshHistory = await getConversations();
  assert("All created conversations persist in database across fetch", refreshHistory.ok && refreshHistory.data.conversations.length >= 2);

  // -------------------------------------------------------------
  // Scenario 7: Reopening incomplete conversation restores messages and state
  // -------------------------------------------------------------
  console.log("\n--- Scenario 7: Reopen Incomplete Conversation ---");
  const loaded = await getSingleConversation(convId2);
  assert("Single conversation fetched successfully", loaded.ok && loaded.data.conversation);
  assert("Previous messages restored in order", loaded.data.conversation.messages && loaded.data.conversation.messages.length >= 3);
  assert("Saved state restored", loaded.data.conversation.state !== undefined);

  // -------------------------------------------------------------
  // Scenario 8: Starting completely new booking creates distinct conversation
  // -------------------------------------------------------------
  console.log("\n--- Scenario 8: New Planning Chat Creates Distinct Conversation ---");
  const newBookingTurn = await postConcierge({
    conversationId: null, // Fresh session
    message: "Check available slots at Hampi",
  });
  const convId3 = newBookingTurn.data.conversationId;
  assert("New chat has distinct conversationId", convId3 && convId3 !== convId1 && convId3 !== convId2);
  assert("Title is 'Hampi Slot Availability'", newBookingTurn.data.title === "Hampi Slot Availability", `got: ${newBookingTurn.data.title}`);

  // -------------------------------------------------------------
  // Scenario 9: Two different users -> conversation isolation
  // -------------------------------------------------------------
  console.log("\n--- Scenario 9: User Isolation ---");
  const userAHistory = await getConversations(tokenA);
  const userBHistory = await getConversations(tokenB);

  const userAHasB = userAHistory.data.conversations.some((c) => c.userId === userB.id);
  const userBHasA = userBHistory.data.conversations.some((c) => c.userId === userA.id);
  assert("User A cannot see User B's conversations", !userAHasB);
  assert("User B cannot see User A's conversations", !userBHasA);

  const crossFetch = await getSingleConversation(convId1, tokenB);
  assert("User B cannot fetch User A's conversation (returns 404/unauthorized)", crossFetch.status === 404 || !crossFetch.ok);

  // -------------------------------------------------------------
  // Scenario 10: Hindi and Hinglish First Messages -> Meaningful Titles
  // -------------------------------------------------------------
  console.log("\n--- Scenario 10: Hindi & Hinglish Dynamic Titles ---");
  const hindiTurn = await postConcierge({
    conversationId: null,
    message: "ताजमहल के लिए टिकट बुक करें",
  });
  assert("Hindi prompt generates 'Taj Mahal Ticket Booking'", hindiTurn.data.title === "Taj Mahal Ticket Booking", `got: ${hindiTurn.data.title}`);

  const hinglishTurn1 = await postConcierge({
    conversationId: null,
    message: "Red Fort ki ticket kitne ki hai",
  });
  assert("Hinglish price inquiry generates 'Red Fort Ticket Enquiry'", hinglishTurn1.data.title === "Red Fort Ticket Enquiry", `got: ${hinglishTurn1.data.title}`);

  const hinglishTurn2 = await postConcierge({
    conversationId: null,
    message: "Amer Fort ghoomna hai",
  });
  assert("Hinglish visit inquiry generates 'Amer Fort Visit Planning'", hinglishTurn2.data.title === "Amer Fort Visit Planning", `got: ${hinglishTurn2.data.title}`);

  console.log("\n==================================================================");
  console.log("TEST RUN COMPLETE");
  console.log("==================================================================");
}

runTests().catch((err) => {
  console.error("Test execution failed:", err);
  process.exit(1);
});
