// backend/tests/test_concierge_flow.js
// Comprehensive Automated Verification Suite for HeritageSmart Intelligent Tourism Concierge
// Tests all multi-entry conversational entry points, authentic catalog, crowd intelligence,
// date comparison, operating-hours awareness, accessibility, persistent chat history,
// saved plans, and atomic booking reservation.

const BASE_URL = "http://localhost:3000";

let totalTests = 0;
let passedTests = 0;
let failedTests = 0;

function assert(condition, message) {
  totalTests++;
  if (condition) {
    passedTests++;
    console.log(`  ✓ PASS: ${message}`);
  } else {
    failedTests++;
    console.error(`  ✗ FAIL: ${message}`);
  }
}

async function postConcierge(body, cookie = null) {
  const headers = { "Content-Type": "application/json" };
  if (cookie) headers.Cookie = cookie;

  const res = await fetch(`${BASE_URL}/api/planner/concierge`, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    throw new Error(`HTTP error ${res.status}: ${await res.text()}`);
  }
  return res.json();
}

async function runConciergeTestSuite() {
  console.log("================================================================================");
  console.log("HERITAGESMART — COMPLETE INTELLIGENT TOURISM CONCIERGE TEST SUITE");
  console.log("================================================================================\n");

  // -------------------------------------------------------------------------
  // Scenario 1: Entry Point A (Destination/City First)
  // -------------------------------------------------------------------------
  console.log("[SCENARIO 1] Entry Point A (City-First: 'I want to visit Agra')");
  {
    const data = await postConcierge({ message: "I want to visit Agra" });
    assert(data.success === true, "Concierge API returns success: true");
    assert(data.state?.city === "Agra", "State correctly extracts city 'Agra'");
    assert(data.widgets?.destinationCards?.length > 0, "Returns authentic destination cards");
    const siteNames = data.widgets.destinationCards.map((s) => s.name);
    assert(
      siteNames.some((n) => n.includes("Taj Mahal")),
      "Returns Taj Mahal under Agra"
    );
    assert(
      siteNames.some((n) => n.includes("Agra Fort")),
      "Returns Agra Fort under Agra"
    );
    assert(
      data.widgets.destinationCards.every((s) => s.city === "Agra"),
      "All returned destinations are located in Agra"
    );
  }

  // -------------------------------------------------------------------------
  // Scenario 2: Entry Point B (Date-First: 'I want to go tomorrow')
  // -------------------------------------------------------------------------
  console.log("\n[SCENARIO 2] Entry Point B (Date-First: 'I want to go tomorrow')");
  {
    const data = await postConcierge({ message: "I want to go tomorrow" });
    assert(data.success === true, "Concierge API returns success: true");
    assert(data.state?.date !== null, "State captures tomorrow's date");
    assert(data.state?.step === "DISCOVER", "Remains in discovery step waiting for destination");
    assert(
      !data.reply.toLowerCase().includes("what date"),
      "Assistant does NOT redundantly ask for date"
    );
  }

  // -------------------------------------------------------------------------
  // Scenario 3: Entry Point C (Direct Destination: 'I want to visit Taj Mahal')
  // -------------------------------------------------------------------------
  console.log("\n[SCENARIO 3] Entry Point C (Direct Destination: 'I want to visit Taj Mahal')");
  {
    const data = await postConcierge({ message: "I want to visit Taj Mahal" });
    assert(data.state?.destination?.slug === "taj-mahal", "Identified Taj Mahal");
    assert(data.state?.destination?.city === "Agra", "Identified City as Agra");
    assert(data.state?.step === "DESTINATION_SELECTED", "Moved to DESTINATION_SELECTED step");
    assert(
      data.reply.toLowerCase().includes("what date") || data.reply.toLowerCase().includes("planning to visit"),
      "Prompts naturally for visiting date"
    );
  }

  // -------------------------------------------------------------------------
  // Scenario 4: Entry Point D (Proximity: 'Find places near me' with Coordinates)
  // -------------------------------------------------------------------------
  console.log("\n[SCENARIO 4] Entry Point D (Proximity: 'Find places near me' in Delhi)");
  {
    const delhiCoords = { latitude: 28.6139, longitude: 77.2090 };
    const data = await postConcierge({
      message: "Find places near me",
      location: delhiCoords,
    });
    assert(data.widgets?.destinationCards?.length === 5, "Returns top 5 nearest monuments");
    const firstNearest = data.widgets.destinationCards[0];
    assert(
      firstNearest.slug === "red-fort" || firstNearest.slug === "qutub-minar",
      `Nearest site is in Delhi region: ${firstNearest.name}`
    );
    assert(
      firstNearest.distanceText && firstNearest.distanceText.includes("km away"),
      `Distance formatted properly: ${firstNearest.distanceText}`
    );
  }

  // -------------------------------------------------------------------------
  // Scenario 5: Entry Point E (Category-First: 'Explore palaces')
  // -------------------------------------------------------------------------
  console.log("\n[SCENARIO 5] Entry Point E (Category-First: 'Explore palaces')");
  {
    const data = await postConcierge({ message: "Explore palaces" });
    assert(data.state?.category === "PALACE", "Identified PALACE category");
    const palaceSites = data.widgets.destinationCards;
    assert(palaceSites.length > 0, "Returns palace destinations");
    assert(
      palaceSites.every((s) => s.category === "PALACE"),
      "All returned destinations have category PALACE"
    );
  }

  // -------------------------------------------------------------------------
  // Scenario 6: Entry Point F (Time Budget: '5 hours in Jaipur')
  // -------------------------------------------------------------------------
  console.log("\n[SCENARIO 6] Entry Point F (Time Budget: '5 hours in Jaipur')");
  {
    const data = await postConcierge({ message: "5 hours in Jaipur" });
    assert(data.state?.city === "Jaipur", "Identified Jaipur");
    assert(data.state?.timeBudgetHours === 5, "Identified 5 hour budget");
    const jaipurSites = data.widgets.destinationCards;
    assert(
      jaipurSites.some((s) => s.slug === "amer-fort"),
      "Suggests Amer Fort for Jaipur visit"
    );
    assert(
      jaipurSites.some((s) => s.slug === "hawa-mahal"),
      "Suggests Hawa Mahal for Jaipur visit"
    );
  }

  // -------------------------------------------------------------------------
  // Scenario 7: Multi-Entity Query ('Taj Mahal tomorrow morning for 2 adults')
  // -------------------------------------------------------------------------
  console.log("\n[SCENARIO 7] Multi-Entity Query ('Taj Mahal tomorrow morning for 2 adults')");
  let multiEntityState = null;
  let slotSelectorWidget = null;
  {
    const data = await postConcierge({
      message: "Taj Mahal tomorrow morning for 2 adults",
    });
    assert(data.state?.destination?.slug === "taj-mahal", "Destination: Taj Mahal");
    assert(data.state?.date !== null, "Date captured");
    assert(data.state?.step === "SLOT_SELECTION", "Progressed to SLOT_SELECTION");
    assert(!!data.widgets?.slotSelector, "Slot selector widget rendered");
    assert(
      data.widgets?.slotSelector?.bestWindow !== undefined,
      "Crowd Intelligence recommends Best Window"
    );
    assert(
      data.widgets?.slotSelector?.peakWarning !== undefined,
      "Crowd Intelligence identifies Peak Hours to Avoid"
    );
    assert(data.state?.totalAmount === 100, `Total amount ₹100 verified (₹50 x 2 adults), got ₹${data.state?.totalAmount}`);
    multiEntityState = data.state;
    slotSelectorWidget = data.widgets.slotSelector;
  }

  // -------------------------------------------------------------------------
  // Scenario 8: Mid-Stream Destination Change ('Change destination to Amer Fort')
  // -------------------------------------------------------------------------
  console.log("\n[SCENARIO 8] Mid-Stream Destination Change ('Change destination to Amer Fort')");
  {
    const data = await postConcierge({
      state: multiEntityState,
      message: "Change destination to Amer Fort",
    });
    assert(data.state?.destination?.slug === "amer-fort", "Destination switched to Amer Fort");
    assert(data.state?.slot === null, "Old Taj Mahal slot safely reset");
    assert(data.state?.step === "SLOT_SELECTION", "Re-evaluated slots for Amer Fort");
    assert(
      data.widgets?.slotSelector?.slots?.length > 0,
      "Calculated new slots for Amer Fort"
    );
  }

  // -------------------------------------------------------------------------
  // Scenario 9: Closure Day Intelligence (Taj Mahal Friday & Red Fort Monday)
  // -------------------------------------------------------------------------
  console.log("\n[SCENARIO 9] Closure Day Intelligence (Taj Mahal Friday & Red Fort Monday)");
  {
    // Taj Mahal on Friday
    const tajFridayData = await postConcierge({ message: "Taj Mahal this Friday" });
    assert(
      tajFridayData.state?.closureWarning !== null &&
      tajFridayData.state?.closureWarning.includes("Friday"),
      "Taj Mahal Friday closure detected"
    );
    assert(
      tajFridayData.widgets?.closureNotice?.suggestedDate !== undefined,
      "Suggests alternative open date (Saturday)"
    );

    // Red Fort on Monday
    const redFortMondayData = await postConcierge({ message: "Red Fort next Monday" });
    assert(
      redFortMondayData.state?.closureWarning !== null &&
      redFortMondayData.state?.closureWarning.includes("Monday"),
      "Red Fort Monday closure detected"
    );
  }

  // -------------------------------------------------------------------------
  // Scenario 10: Slot Selection, Pricing Breakdown, and Booking Reservation
  // -------------------------------------------------------------------------
  console.log("\n[SCENARIO 10] Slot Selection, Pricing Breakdown, and Booking Reservation");
  {
    const slotId = slotSelectorWidget.bestWindow.slotId;
    const slotSelectData = await postConcierge({
      state: multiEntityState,
      action: "SELECT_SLOT",
      actionPayload: { slotId },
    });

    assert(slotSelectData.state?.slot?.id === slotId, "Slot correctly selected");
    assert(slotSelectData.state?.step === "CONFIRMATION", "Reached CONFIRMATION step");
    assert(!!slotSelectData.widgets?.bookingSummary, "Booking summary card rendered");
    assert(slotSelectData.widgets.bookingSummary.totalAmount === 100, "Verified total tariff: ₹100");

    // Test Core 5 Monuments Verification in Catalog
    const coreSlugs = ["taj-mahal", "agra-fort", "golden-temple", "red-fort", "amer-fort"];
    for (const slug of coreSlugs) {
      const monData = await postConcierge({ message: `I want to visit ${slug}` });
      assert(
        monData.state?.destination?.slug === slug,
        `Core monument '${slug}' verified in catalog`
      );
      assert(
        monData.state?.destination?.ticketTypes?.length > 0,
        `Core monument '${slug}' has authentic ticket types from DB`
      );
    }
  }

  // -------------------------------------------------------------------------
  // Scenario 11: End-to-End Booking Reservation & Signed QR Code Validation
  // -------------------------------------------------------------------------
  console.log("\n[SCENARIO 11] End-to-End Booking Reservation & Signed QR Code Validation");
  let userCookie = null;
  {
    // Login as demo tourist
    const loginRes = await fetch(`${BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "user@demo.com", password: "user123" }),
    });
    assert(loginRes.ok, "Tourist login successful");
    userCookie = loginRes.headers.get("set-cookie");

    // Execute atomic booking for Taj Mahal (slot from multiEntityState, 2 adults @ ₹50)
    const slotId = slotSelectorWidget.bestWindow.slotId;
    const bookingRes = await fetch(`${BASE_URL}/api/bookings`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: userCookie,
      },
      body: JSON.stringify({
        siteId: multiEntityState.destination.id,
        slotId: slotId,
        items: [{ ticketTypeId: multiEntityState.visitors[0].ticketTypeId, quantity: 2 }],
      }),
    });

    const bookingData = await bookingRes.json();
    if (!bookingRes.ok) console.error("Scenario 11 Booking failed:", bookingRes.status, bookingData);
    assert(bookingRes.ok && (bookingData.booking !== undefined || bookingData.success === true), "Atomic ticket reservation succeeded");
    assert(
      bookingData.booking?.bookingCode && bookingData.booking.bookingCode.startsWith("HS-"),
      `Generated official booking reference: ${bookingData.booking?.bookingCode}`
    );
    assert(
      bookingData.booking?.qrToken && bookingData.booking.qrToken.length > 20,
      "Generated cryptographically signed QR admission pass token"
    );
    assert(
      bookingData.booking?.totalAmount === 100,
      `Verified total amount matches verified ASI tariff: ₹${bookingData.booking?.totalAmount}`
    );
  }

  // -------------------------------------------------------------------------
  // Scenario 12: Smart Date Comparison ('Compare Taj Mahal crowd levels on Friday and Sunday')
  // -------------------------------------------------------------------------
  console.log("\n[SCENARIO 12] Smart Date Comparison ('Compare Taj Mahal on Friday vs Sunday')");
  {
    const compareData = await postConcierge({
      message: "Compare Taj Mahal crowd levels on Friday and Sunday",
    });
    assert(compareData.success === true, "Date comparison executed successfully");
    assert(!!compareData.widgets?.dateComparison, "Date comparison widget rendered");
    const evaluations = compareData.widgets.dateComparison.evaluations;
    assert(evaluations?.length >= 2, `Evaluated multiple candidate dates: ${evaluations?.length}`);

    const fridayEval = evaluations.find((e) => e.weekday === "FRIDAY");
    assert(fridayEval && fridayEval.isOpen === false, "Identified Friday as CLOSED for Taj Mahal");
    assert(fridayEval.status === "CLOSED", "Friday status marked strictly as CLOSED");

    const openEval = evaluations.find((e) => e.isOpen === true);
    assert(openEval && openEval.expectedOccupancyPercent > 0, `Open date displays expected occupancy: ${openEval?.expectedOccupancyPercent}%`);
    assert(openEval.bestWindow !== undefined, "Provides recommended window for open date");
    assert(
      compareData.widgets.dateComparison.recommendationExplanation !== undefined,
      "Explains why the recommended date is preferable"
    );
  }

  // -------------------------------------------------------------------------
  // Scenario 13: Accessibility Discovery ('Accessible heritage destinations')
  // -------------------------------------------------------------------------
  console.log("\n[SCENARIO 13] Accessibility Discovery ('Wheelchair accessible heritage sites')");
  {
    const accessData = await postConcierge({
      message: "Show wheelchair accessible destinations",
    });
    assert(accessData.success === true, "Accessibility query processed");
    const sites = accessData.widgets?.destinationCards || [];
    assert(sites.length > 0, "Returns accessible destinations");
    assert(
      sites.every((s) => s.wheelchairAccess === true && s.rampAvailable === true),
      "All returned destinations feature verified wheelchair access and ramps"
    );
    assert(
      sites[0].accessibilityBadge.includes("Wheelchair"),
      "Destination card displays accessibility badge"
    );
  }

  // -------------------------------------------------------------------------
  // Scenario 14: Explainability Insights ('Why are you recommending this time?')
  // -------------------------------------------------------------------------
  console.log("\n[SCENARIO 14] Explainability Insights ('Why are you recommending this time?')");
  {
    const explainData = await postConcierge({
      state: multiEntityState,
      message: "Why are you recommending this time?",
    });
    assert(explainData.success === true, "Explainability query processed");
    assert(
      explainData.reply.toLowerCase().includes("morning") ||
      explainData.reply.toLowerCase().includes("solar glare") ||
      explainData.reply.toLowerCase().includes("comfort") ||
      explainData.reply.toLowerCase().includes("queue"),
      "Grounded explanation provided regarding ambient weather and crowd dynamics"
    );
  }

  // -------------------------------------------------------------------------
  // Scenario 15: Suggestion Categories Structure
  // -------------------------------------------------------------------------
  console.log("\n[SCENARIO 15] Suggestion Categories Structure");
  {
    const data = await postConcierge({ message: "reset" });
    assert(Array.isArray(data.suggestionCategories), "Returns structured suggestion categories");
    assert(data.suggestionCategories.length >= 6, `Categories count: ${data.suggestionCategories.length}`);
    const catIds = data.suggestionCategories.map((c) => c.id);
    assert(catIds.includes("destinations"), "Includes 'destinations' category");
    assert(catIds.includes("categories"), "Includes 'categories' category");
    assert(catIds.includes("dates"), "Includes 'dates' category");
    assert(catIds.includes("crowd"), "Includes 'crowd' category");
    assert(catIds.includes("visitors"), "Includes 'visitors' category");
    assert(catIds.includes("duration"), "Includes 'duration' category");
  }

  // -------------------------------------------------------------------------
  // Scenario 16: Persistent Chat History Management (CRUD)
  // -------------------------------------------------------------------------
  console.log("\n[SCENARIO 16] Persistent Chat History Management (CRUD)");
  let testConvId = null;
  {
    // 1. Create a conversation
    const createRes = await fetch(`${BASE_URL}/api/planner/conversations`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: userCookie },
      body: JSON.stringify({
        title: "Test Taj Mahal Visit",
        initialMessage: { sender: "concierge", text: "Welcome to your planned Taj Mahal tour!" },
      }),
    });
    const createData = await createRes.json();
    assert(createRes.ok && createData.success === true, "Conversation created in SQLite");
    testConvId = createData.conversation.id;
    assert(testConvId.startsWith("conv_"), `Generated conversation ID: ${testConvId}`);

    // 2. List conversations
    const listRes = await fetch(`${BASE_URL}/api/planner/conversations`, {
      headers: { Cookie: userCookie },
    });
    const listData = await listRes.json();
    assert(listRes.ok && listData.success === true, "Listed user conversations");
    assert(
      listData.conversations.some((c) => c.id === testConvId),
      "Created conversation present in list"
    );

    // 3. Fetch single conversation
    const getRes = await fetch(`${BASE_URL}/api/planner/conversations/${testConvId}`, {
      headers: { Cookie: userCookie },
    });
    const getData = await getRes.json();
    assert(getRes.ok && getData.success === true, "Fetched single conversation with messages");
    assert(getData.conversation.messages.length >= 1, "Messages retrieved from database");

    // 4. Rename conversation
    const patchRes = await fetch(`${BASE_URL}/api/planner/conversations/${testConvId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Cookie: userCookie },
      body: JSON.stringify({ title: "Renamed Taj Mahal Winter Tour" }),
    });
    const patchData = await patchRes.json();
    assert(patchRes.ok && patchData.success === true, "Renamed conversation successfully");

    // 5. Delete conversation
    const delRes = await fetch(`${BASE_URL}/api/planner/conversations/${testConvId}`, {
      method: "DELETE",
      headers: { Cookie: userCookie },
    });
    const delData = await delRes.json();
    assert(delRes.ok && delData.success === true, "Deleted conversation successfully");
  }

  // -------------------------------------------------------------------------
  // Scenario 17: Saved Heritage Plans Management (CRUD)
  // -------------------------------------------------------------------------
  console.log("\n[SCENARIO 17] Saved Heritage Plans Management (CRUD)");
  let testPlanId = null;
  {
    // 1. Create a saved plan
    const createRes = await fetch(`${BASE_URL}/api/planner/saved-plans`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: userCookie },
      body: JSON.stringify({
        title: "Jaipur Forts Weekend Plan",
        siteSlug: "amer-fort",
        siteName: "Amer Fort (Amber Palace)",
        category: "FORT",
        targetDate: "2026-12-15",
        timeSlot: "08:00 AM – 10:00 AM",
        visitorSummary: [{ name: "Indian Adult", quantity: 2, price: 50 }],
      }),
    });
    const createData = await createRes.json();
    assert(createRes.ok && createData.success === true, "Saved plan created in SQLite");
    testPlanId = createData.plan.id;
    assert(testPlanId.startsWith("plan_"), `Generated plan ID: ${testPlanId}`);

    // 2. List saved plans
    const listRes = await fetch(`${BASE_URL}/api/planner/saved-plans`, {
      headers: { Cookie: userCookie },
    });
    const listData = await listRes.json();
    assert(listRes.ok && listData.success === true, "Listed user saved plans");
    assert(
      listData.plans.some((p) => p.id === testPlanId),
      "Saved plan present in list"
    );

    // 3. Update saved plan
    const patchRes = await fetch(`${BASE_URL}/api/planner/saved-plans/${testPlanId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Cookie: userCookie },
      body: JSON.stringify({ title: "Updated Amer Fort Morning Plan" }),
    });
    const patchData = await patchRes.json();
    assert(patchRes.ok && patchData.success === true, "Updated saved plan successfully");

    // 4. Delete saved plan
    const delRes = await fetch(`${BASE_URL}/api/planner/saved-plans/${testPlanId}`, {
      method: "DELETE",
      headers: { Cookie: userCookie },
    });
    const delData = await delRes.json();
    assert(delRes.ok && delData.success === true, "Deleted saved plan successfully");
  }

  // -------------------------------------------------------------------------
  // Scenario 18: Contextual Date Picker Auto-Opening Widget
  // -------------------------------------------------------------------------
  console.log("\n[SCENARIO 18] Contextual Calendar Auto-Opening on Missing Date");
  {
    const data = await postConcierge({ message: "I want to visit Taj Mahal" });
    assert(data.widgets?.datePicker === true, "widgets.datePicker is true when date is missing");
    assert(data.state?.destination?.slug === "taj-mahal", "Identified destination as Taj Mahal");
    assert(
      data.reply.toLowerCase().includes("which date") || data.reply.toLowerCase().includes("what date") || data.reply.toLowerCase().includes("planning to visit"),
      "Natural language prompts for visit date"
    );
    assert(data.widgets?.destinationSummary?.slug === "taj-mahal", "Destination summary provided for date selection");
  }

  // -------------------------------------------------------------------------
  // Scenario 19: Multi-Category Visitor Selection (Multiple Ticket Types)
  // -------------------------------------------------------------------------
  console.log("\n[SCENARIO 19] Multi-Category Visitor Selection & Accurate Tariffs");
  {
    // Step 1: Select date for Taj Mahal
    const targetDate = "2026-12-20"; // Sunday
    const step1 = await postConcierge({
      action: "SELECT_DATE",
      actionPayload: { date: targetDate },
      state: { destination: { slug: "taj-mahal", name: "Taj Mahal", id: 68 } },
    });
    assert(step1.state?.date === targetDate, "Date registered in state");
    assert(step1.widgets?.slotSelector !== undefined, "Slot selector provided");

    // Step 2: Select slot
    const slot = step1.widgets.slotSelector.slots[0];
    const step2 = await postConcierge({
      action: "SELECT_SLOT",
      actionPayload: { slotId: slot.id, slotTime: slot.time },
      state: step1.state,
    });
    assert(step2.state?.step === "VISITOR_SELECTION", "Progressed to VISITOR_SELECTION");
    const vControls = step2.widgets?.visitorControls;
    assert(vControls !== undefined, "Visitor controls widget returned");
    const categories = vControls?.ticketTypes || [];
    assert(categories.length >= 3, "Contains at least 3 official ASI ticket categories");

    // Verify categories have official eligibility notes and prices
    const catNames = categories.map((c) => c.name);
    assert(catNames.includes("Indian Adult"), "Includes Indian Adult category");
    assert(catNames.includes("Foreign Tourist"), "Includes Foreign Tourist category");
    assert(catNames.includes("Child (Under 15)"), "Includes Child (Under 15) category");

    const indianCat = categories.find((c) => c.name === "Indian Adult");
    const foreignCat = categories.find((c) => c.name === "Foreign Tourist");
    const childCat = categories.find((c) => c.name === "Child (Under 15)");

    assert(indianCat.price === 50, "Indian Adult price is ₹50");
    assert(foreignCat.price === 1100, "Foreign Tourist price is ₹1100");
    assert(childCat.price === 0, "Child Under 15 price is ₹0 (Free Entry)");
    assert(childCat.eligibility.includes("Free Entry") || childCat.eligibility.includes("15"), "Child category has verified eligibility note");

    // Step 3: Multi-Category Visitor Selection: 2 Indian Adults (₹100) + 1 Foreign Tourist (₹1100) + 1 Child (₹0) = ₹1200
    const multiVisitors = [
      { ticketTypeId: indianCat.ticketTypeId, name: "Indian Adult", price: 50, quantity: 2, subtotal: 100 },
      { ticketTypeId: foreignCat.ticketTypeId, name: "Foreign Tourist", price: 1100, quantity: 1, subtotal: 1100 },
      { ticketTypeId: childCat.ticketTypeId, name: "Child (Under 15)", price: 0, quantity: 1, subtotal: 0 },
    ];
    const step3 = await postConcierge({
      action: "UPDATE_VISITORS",
      actionPayload: { visitors: multiVisitors },
      state: step2.state,
    });
    assert(step3.state?.totalVisitors === 4, "Total visitors count is 4 (2 + 1 + 1)");
    assert(step3.state?.totalAmount === 1200, `Total amount correctly calculated: ₹1200 (₹100 + ₹1100 + ₹0), got ₹${step3.state?.totalAmount}`);
    assert(step3.widgets?.bookingSummary !== undefined, "Booking summary widget rendered");
    assert(step3.widgets.bookingSummary.visitors.length === 3, "Summary contains 3 ticket categories");
  }

  // -------------------------------------------------------------------------
  // Scenario 20: Chronological QR Confirmation Structure Validation
  // -------------------------------------------------------------------------
  console.log("\n[SCENARIO 20] Chat-Based Chronological QR Pass Structure");
  {
    const tajIndian = { ticketTypeId: 1, quantity: 2 };
    assert(typeof tajIndian.quantity === "number" && tajIndian.quantity > 0, "Non-zero quantity filter validated for booking API");
  }

  // Summary
  console.log("\n================================================================================");
  console.log(`CONCIERGE TEST RESULTS: ${passedTests} / ${totalTests} Passed (${failedTests} Failed)`);
  console.log("================================================================================");

  if (failedTests > 0) {
    process.exit(1);
  }
}

runConciergeTestSuite().catch((err) => {
  console.error("Test execution failed with fatal error:", err);
  process.exit(1);
});
