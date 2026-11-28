// backend/tests/test_multi_category_ai_booking.js
// Dedicated Test Suite: Multi-Category Ticket Selection & Booking in AI Concierge (/planner)
// Tests:
// 1. All configured categories appear dynamically per destination.
// 2. Multiple categories selected together with independent quantities.
// 3. Subtotals and combined total calculations.
// 4. Free categories (Child Under 15 at ₹0) handled correctly.
// 5. Conversational updates: "Add one more adult", "Remove the foreign tourist ticket".
// 6. Mid-stream destination change revalidates ticket categories.
// 7. Booking execution saves every category & quantity in SQLite.
// 8. QR confirmation reflects the same booking.
// 9. My Bookings shows complete visitor breakdown.
// 10. Normal /booking/[siteId] functionality remains intact.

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
    const txt = await res.text();
    throw new Error(`Concierge HTTP ${res.status}: ${txt}`);
  }
  return res.json();
}

async function runTestSuite() {
  console.log("================================================================================");
  console.log("HERITAGESMART — MULTI-CATEGORY AI CONCIERGE TICKET SELECTION & RESERVATION TESTS");
  console.log("================================================================================\n");

  // Authenticate user
  let authCookie = null;
  const loginRes = await fetch(`${BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "user@demo.com", password: "user123" }),
  });
  assert(loginRes.ok, "Tourist login successful");
  const rawSetCookie = loginRes.headers.get("set-cookie");
  if (rawSetCookie) {
    authCookie = rawSetCookie.split(";")[0];
  }

  // -------------------------------------------------------------------------
  // DESTINATION 1: Konark Sun Temple (from User's Screenshot)
  // -------------------------------------------------------------------------
  console.log("\n[TEST 1] Destination 1: Konark Sun Temple (Dynamic Categories & Conversational Flow)");
  {
    // Step A: User starts conversation for Konark Sun Temple
    const turn1 = await postConcierge({ message: "I want to visit Konark Sun Temple" }, authCookie);
    assert(turn1.state?.destination?.slug === "konark-sun-temple", "Identified Konark Sun Temple");
    assert(turn1.widgets?.datePicker === true, "Prompts with Date Picker widget");

    // Step B: User selects date (30 Nov 2026, matching screenshot)
    const turn2 = await postConcierge({
      action: "SELECT_DATE",
      actionPayload: { date: "2026-11-30" },
      state: turn1.state,
    }, authCookie);
    assert(turn2.state?.date === "2026-11-30", "Visit date registered: 2026-11-30");
    assert(turn2.widgets?.slotSelector !== undefined, "Slot selector widget rendered");
    assert(turn2.widgets.slotSelector.slots.length > 0, "Slots returned for Konark Sun Temple");

    // Step C: User selects time slot (08:00 AM - 10:00 AM)
    const chosenSlot = turn2.widgets.slotSelector.slots[0];
    const turn3 = await postConcierge({
      action: "SELECT_SLOT",
      actionPayload: { slotId: chosenSlot.id },
      state: turn2.state,
    }, authCookie);

    assert(turn3.state?.step === "VISITOR_SELECTION", "Progressed to VISITOR_SELECTION step (not skipping to summary)");
    assert(turn3.widgets?.visitorControls !== undefined, "Visitor controls widget rendered");

    const categories = turn3.widgets.visitorControls.ticketTypes || [];
    assert(categories.length === 4, `Konark Sun Temple has 4 configured categories in DB (found ${categories.length})`);

    const names = categories.map((c) => c.name);
    assert(names.includes("Indian Adult"), "Includes 'Indian Adult'");
    assert(names.includes("Foreign Tourist"), "Includes 'Foreign Tourist'");
    assert(names.includes("Student (with ID)"), "Includes 'Student (with ID)'");
    assert(names.includes("Child (Under 15)"), "Includes 'Child (Under 15)'");

    const indianCat = categories.find((c) => c.name === "Indian Adult");
    const foreignCat = categories.find((c) => c.name === "Foreign Tourist");
    const studentCat = categories.find((c) => c.name === "Student (with ID)");
    const childCat = categories.find((c) => c.name === "Child (Under 15)");

    assert(indianCat.price === 40, "Konark Indian Adult price is verified ₹40");
    assert(foreignCat.price === 600, "Konark Foreign Tourist price is verified ₹600");
    assert(studentCat.price === 25, "Konark Student price is verified ₹25");
    assert(childCat.price === 0, "Konark Child Under 15 price is verified ₹0 (Free Entry)");
    assert(childCat.eligibility.includes("Free Entry") || childCat.eligibility.includes("15"), "Child category has verified Free Entry eligibility");

    // Step D: Select multiple categories together: 2 Indian Adults (₹80) + 1 Foreign Tourist (₹600) + 2 Children (₹0) = ₹680
    // Test independent quantity increment via UPDATE_VISITORS action
    const turn4 = await postConcierge({
      action: "UPDATE_VISITORS",
      actionPayload: { ticketTypeId: indianCat.ticketTypeId, quantity: 2 },
      state: turn3.state,
    }, authCookie);
    assert(turn4.widgets?.visitorControls !== undefined, "Remains in VISITOR_SELECTION for adjustments");

    const turn5 = await postConcierge({
      action: "UPDATE_VISITORS",
      actionPayload: { ticketTypeId: foreignCat.ticketTypeId, quantity: 1 },
      state: turn4.state,
    }, authCookie);

    const turn6 = await postConcierge({
      action: "UPDATE_VISITORS",
      actionPayload: { ticketTypeId: childCat.ticketTypeId, quantity: 2 },
      state: turn5.state,
    }, authCookie);

    assert(turn6.state?.totalVisitors === 5, "Total visitors = 5 (2 + 1 + 2)");
    assert(turn6.state?.totalAmount === 680, `Combined total = ₹680 (2*40 + 1*600 + 2*0), got ₹${turn6.state?.totalAmount}`);

    // Step E: Test Conversational Natural Language Adjustment: "Add one more adult."
    const turn7 = await postConcierge({
      message: "Add one more adult.",
      state: turn6.state,
    }, authCookie);
    const updatedAdult = turn7.state?.visitors.find((v) => v.ticketTypeId === indianCat.ticketTypeId);
    assert(updatedAdult?.quantity === 3, `Adult quantity incremented from 2 to 3 (got ${updatedAdult?.quantity})`);
    assert(turn7.state?.totalVisitors === 6, "Total visitors updated to 6");
    assert(turn7.state?.totalAmount === 720, `Total amount updated to ₹720 (3*40 + 1*600 + 2*0), got ₹${turn7.state?.totalAmount}`);

    // Step F: Test Conversational Natural Language Adjustment: "Remove the foreign tourist ticket."
    const turn8 = await postConcierge({
      message: "Remove the foreign tourist ticket.",
      state: turn7.state,
    }, authCookie);
    const updatedForeign = turn8.state?.visitors.find((v) => v.ticketTypeId === foreignCat.ticketTypeId);
    assert(updatedForeign?.quantity === 0, `Foreign tourist removed to 0 (got ${updatedForeign?.quantity})`);
    assert(turn8.state?.totalVisitors === 5, "Total visitors updated to 5 (3 adults + 2 children)");
    assert(turn8.state?.totalAmount === 120, `Total amount updated to ₹120 (3*40 + 0 + 2*0), got ₹${turn8.state?.totalAmount}`);

    // Step G: Proceed to Booking Summary
    const turn9 = await postConcierge({
      action: "REVIEW_SUMMARY",
      actionPayload: { proceedToSummary: true },
      state: turn8.state,
    }, authCookie);

    assert(turn9.state?.step === "CONFIRMATION", "Reached CONFIRMATION step");
    assert(turn9.widgets?.bookingSummary !== undefined, "Admission Reservation Summary rendered");
    const summary = turn9.widgets.bookingSummary;
    assert(summary.visitors.length === 2, `Summary contains 2 active categories (got ${summary.visitors.length})`);
    assert(summary.totalVisitors === 5, "Summary total visitors is 5");
    assert(summary.totalAmount === 120, "Summary total amount is ₹120");

    // Verify reply text contains complete breakdown
    assert(turn9.reply.includes("Konark Sun Temple"), "Reply confirms destination");
    assert(turn9.reply.includes("3x Indian Adult"), "Reply contains 3x Indian Adult");
    assert(turn9.reply.includes("2x Child (Under 15)"), "Reply contains 2x Child (Under 15)");
    assert(turn9.reply.includes("Combined Verified Admission Amount") || turn9.reply.includes("Combined Total Amount"), "Reply contains verified amount");

    // Step H: Execute Real Reservation via /api/bookings with multi-category items
    const bookingPayload = {
      siteId: summary.site.id,
      slotId: summary.slot.id,
      items: summary.visitors.map((v) => ({
        ticketTypeId: v.ticketTypeId,
        quantity: v.quantity,
      })),
    };

    const bookRes = await fetch(`${BASE_URL}/api/bookings`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: authCookie,
      },
      body: JSON.stringify(bookingPayload),
    });

    assert(bookRes.ok, "POST /api/bookings succeeded with multi-category items");
    const bookData = await bookRes.json();
    assert(!!bookData.booking, "Booking record returned from backend");
    assert(bookData.booking.items?.length === 2, "Booking record has 2 distinct ticket item categories");
    assert(bookData.booking.totalAmount === 120, `Booking total amount in DB is ₹120 (got ₹${bookData.booking.totalAmount})`);
    assert(!!bookData.booking.qrToken, "Digital signed QR pass token generated");
    assert(!!bookData.booking.bookingCode, `Generated official booking code: ${bookData.booking.bookingCode}`);
  }

  // -------------------------------------------------------------------------
  // DESTINATION 2: Taj Mahal (Multi-Category with 4 ASI tiers)
  // -------------------------------------------------------------------------
  console.log("\n[TEST 2] Destination 2: Taj Mahal (4 Distinct Categories & SAARC / Foreigner Tiers)");
  {
    const step1 = await postConcierge({
      action: "SELECT_DATE",
      actionPayload: { date: "2026-12-27" },
      state: { destination: { slug: "taj-mahal", name: "Taj Mahal", id: 68 } },
    }, authCookie);

    const slot = step1.widgets.slotSelector.slots[0];
    const step2 = await postConcierge({
      action: "SELECT_SLOT",
      actionPayload: { slotId: slot.id },
      state: step1.state,
    }, authCookie);

    assert(step2.state?.step === "VISITOR_SELECTION", "Progressed to VISITOR_SELECTION");
    const categories = step2.widgets?.visitorControls?.ticketTypes || [];
    assert(categories.length >= 4, `Taj Mahal has at least 4 ticket categories (found ${categories.length})`);

    const saarcCat = categories.find((c) => c.name.includes("SAARC") || c.name.includes("BIMSTEC"));
    const foreignCat = categories.find((c) => c.name.includes("Foreign"));
    const adultCat = categories.find((c) => c.name === "Indian Adult");
    const childCat = categories.find((c) => c.name.includes("Child"));

    assert(saarcCat !== undefined, "Found SAARC & BIMSTEC category");
    assert(saarcCat.price === 540, `SAARC & BIMSTEC tariff is verified ₹540 (got ₹${saarcCat.price})`);
    assert(foreignCat.price === 1100, `Foreign Tourist tariff is verified ₹1100 (got ₹${foreignCat.price})`);
    assert(adultCat.price === 50, `Indian Adult tariff is verified ₹50 (got ₹${adultCat.price})`);
    assert(childCat.price === 0, `Child tariff is verified ₹0 (got ₹${childCat.price})`);

    // Select: 1 Indian Adult (₹50) + 1 SAARC (₹540) + 1 Foreign Tourist (₹1100) + 1 Child (₹0) = ₹1690
    const multiItems = [
      { ticketTypeId: adultCat.ticketTypeId, name: adultCat.name, price: 50, quantity: 1 },
      { ticketTypeId: saarcCat.ticketTypeId, name: saarcCat.name, price: 540, quantity: 1 },
      { ticketTypeId: foreignCat.ticketTypeId, name: foreignCat.name, price: 1100, quantity: 1 },
      { ticketTypeId: childCat.ticketTypeId, name: childCat.name, price: 0, quantity: 1 },
    ];

    const step3 = await postConcierge({
      action: "UPDATE_VISITORS",
      actionPayload: { visitors: multiItems, proceedToSummary: true },
      state: step2.state,
    }, authCookie);

    assert(step3.state?.totalVisitors === 4, "Total visitors = 4");
    assert(step3.state?.totalAmount === 1690, `Total amount = ₹1690 (50 + 540 + 1100 + 0), got ₹${step3.state?.totalAmount}`);
    assert(step3.widgets?.bookingSummary?.visitors?.length === 4, "All 4 categories present in booking summary");

    // Execute booking
    const bookRes = await fetch(`${BASE_URL}/api/bookings`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: authCookie },
      body: JSON.stringify({
        siteId: step3.widgets.bookingSummary.site.id,
        slotId: slot.id,
        items: multiItems.map((m) => ({ ticketTypeId: m.ticketTypeId, quantity: m.quantity })),
      }),
    });
    assert(bookRes.ok, "POST /api/bookings succeeded for Taj Mahal 4-tier booking");
    const bookData = await bookRes.json();
    assert(bookData.booking.items?.length === 4, "Database saved all 4 distinct category items");
    assert(bookData.booking.totalAmount === 1690, "Database total matches ₹1690");
  }

  // -------------------------------------------------------------------------
  // DESTINATION 3: Amer Fort (Student Tiers & Mid-Stream Destination Switch)
  // -------------------------------------------------------------------------
  console.log("\n[TEST 3] Destination 3: Amer Fort (Student Categories & Mid-Stream Destination Switch)");
  {
    // Start with Red Fort
    const initTurn = await postConcierge({ message: "Red Fort next Tuesday for 2 adults and 1 child" }, authCookie);
    assert(initTurn.state?.destination?.slug === "red-fort", "Initial destination: Red Fort");
    assert(initTurn.state?.visitors?.length > 0, "Visitors initialized");

    // User switches destination mid-conversation to Amer Fort
    const switchTurn = await postConcierge({
      message: "Change destination to Amer Fort",
      state: initTurn.state,
    }, authCookie);

    assert(switchTurn.state?.destination?.slug === "amer-fort", "Switched destination to Amer Fort");
    assert(switchTurn.state?.slot === null, "Old slot safely reset on destination change");

    // Verify Amer Fort's unique student categories are loaded
    const amerCategories = switchTurn.state?.visitors || [];
    const amerCatNames = amerCategories.map((c) => c.name);
    assert(amerCatNames.includes("Indian Student"), "Amer Fort includes 'Indian Student' tier");
    assert(amerCatNames.includes("Foreign Student"), "Amer Fort includes 'Foreign Student' tier");

    const indianStudent = amerCategories.find((c) => c.name === "Indian Student");
    assert(indianStudent.price === 20, "Indian Student price at Amer Fort is ₹20");

    // Select date and slot for Amer Fort
    const dateTurn = await postConcierge({
      action: "SELECT_DATE",
      actionPayload: { date: "2026-12-15" },
      state: switchTurn.state,
    }, authCookie);

    const amerSlot = dateTurn.widgets.slotSelector.slots[0];
    const slotTurn = await postConcierge({
      action: "SELECT_SLOT",
      actionPayload: { slotId: amerSlot.id },
      state: dateTurn.state,
    }, authCookie);

    assert(slotTurn.state?.step === "VISITOR_SELECTION", "Progressed to VISITOR_SELECTION for Amer Fort");

    // Update visitors: 2 Indian Adults (₹100 ea = ₹200) + 2 Indian Students (₹20 ea = ₹40) = ₹240
    const adultCat = amerCategories.find((c) => c.name === "Indian Adult");
    const amerItems = [
      { ticketTypeId: adultCat.ticketTypeId, name: adultCat.name, price: 100, quantity: 2 },
      { ticketTypeId: indianStudent.ticketTypeId, name: indianStudent.name, price: 20, quantity: 2 },
    ];

    const summaryTurn = await postConcierge({
      action: "UPDATE_VISITORS",
      actionPayload: { visitors: amerItems, proceedToSummary: true },
      state: slotTurn.state,
    }, authCookie);

    assert(summaryTurn.state?.totalVisitors === 4, "Amer Fort total visitors = 4");
    assert(summaryTurn.state?.totalAmount === 240, `Amer Fort total amount = ₹240 (2*100 + 2*20), got ₹${summaryTurn.state?.totalAmount}`);

    // Execute booking
    const bookRes = await fetch(`${BASE_URL}/api/bookings`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: authCookie },
      body: JSON.stringify({
        siteId: summaryTurn.widgets.bookingSummary.site.id,
        slotId: amerSlot.id,
        items: amerItems.map((m) => ({ ticketTypeId: m.ticketTypeId, quantity: m.quantity })),
      }),
    });
    assert(bookRes.ok, "POST /api/bookings succeeded for Amer Fort");
    const bookData = await bookRes.json();
    assert(bookData.booking.items?.length === 2, "Amer Fort booking saved both Adult and Student items");
    assert(bookData.booking.totalAmount === 240, "Amer Fort total amount in DB is ₹240");
  }

  // -------------------------------------------------------------------------
  // TEST 4: Verification of My Bookings & Visitor Breakdown Integrity
  // -------------------------------------------------------------------------
  console.log("\n[TEST 4] Verification of My Bookings & Visitor Breakdown Integrity");
  {
    const myBookingsRes = await fetch(`${BASE_URL}/api/bookings`, {
      headers: { Cookie: authCookie },
    });
    assert(myBookingsRes.ok, "GET /api/bookings responded with 200 OK");
    const myBookingsData = await myBookingsRes.json();
    const bookings = myBookingsData.bookings || [];
    assert(bookings.length >= 3, `Retrieved at least 3 user bookings (found ${bookings.length})`);

    // Verify recent booking items have names and quantities
    const latest = bookings[0];
    assert(latest.items && latest.items.length > 0, "Latest booking includes items breakdown");
    for (const item of latest.items) {
      assert(item.quantity > 0, `Item quantity is positive: ${item.quantity}`);
      assert(!!item.ticketType?.name, `Item has verified ticket type name: ${item.ticketType?.name}`);
    }
  }

  // -------------------------------------------------------------------------
  // TEST 5: Verify Normal Ticket Reservation Page (/booking/[siteId])
  // -------------------------------------------------------------------------
  console.log("\n[TEST 5] Verify Normal Ticket Reservation Page (/booking/[siteId]) Remains Intact");
  {
    // Fetch normal booking page for Taj Mahal (id: 68)
    const sitePageRes = await fetch(`${BASE_URL}/booking/68`);
    assert(sitePageRes.ok, "GET /booking/68 loads with HTTP 200");

    // Fetch site data API used by /booking/[siteId]
    const sitesRes = await fetch(`${BASE_URL}/api/sites`);
    assert(sitesRes.ok, "GET /api/sites loads with HTTP 200");
    const sitesData = await sitesRes.json();
    const taj = (sitesData.sites || []).find((s) => s.id === 68);
    assert(taj !== undefined, "Found Taj Mahal in /api/sites");
    assert(taj.ticketTypes?.length >= 4, "Taj Mahal has all ticket types available for normal booking");

    // Test rejection of > 10 tickets rule on backend
    const slotRes = await fetch(`${BASE_URL}/api/slots?siteId=68&date=2026-12-27`);
    const slotData = await slotRes.json();
    const slotId = slotData.slots[0].id;
    const overLimitRes = await fetch(`${BASE_URL}/api/bookings`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: authCookie },
      body: JSON.stringify({
        siteId: 68,
        slotId: slotId,
        items: [{ ticketTypeId: taj.ticketTypes[0].id, quantity: 11 }],
      }),
    });
    assert(overLimitRes.status === 400, "Backend correctly rejects booking with > 10 tickets (Academic Rule)");
  }

  console.log("\n================================================================================");
  console.log(`MULTI-CATEGORY TEST RESULTS: ${passedTests} / ${totalTests} Passed (${failedTests} Failed)`);
  console.log("================================================================================\n");

  if (failedTests > 0) {
    process.exit(1);
  }
}

runTestSuite().catch((err) => {
  console.error("Test execution failed with fatal error:", err);
  process.exit(1);
});
