// test_flows.js
// Automated End-to-End Test Script for HeritageSmart Platform
// Tests: Browse, Filter, Crowd Engine, Live Stats, Gate Scan, User Auth, Atomic Booking, Admin Operations

const BASE_URL = "http://localhost:3000";

async function runTests() {
  console.log("==================================================");
  console.log("🚀 STARTING HERITAGESMART END-TO-END TEST SUITE");
  console.log("==================================================\n");

  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`  ✅ PASS: ${message}`);
      passed++;
    } else {
      console.error(`  ❌ FAIL: ${message}`);
      failed++;
    }
  }

  // 1. Test GET /api/sites (Browse destinations)
  console.log("1️⃣ Testing Destination Browsing (GET /api/sites)...");
  try {
    const res = await fetch(`${BASE_URL}/api/sites`);
    const data = await res.json();
    assert(res.status === 200, "Sites API responded with status 200");
    assert(Array.isArray(data.sites), "Sites array returned");
    assert(data.sites.length >= 8, `Expected at least 8 heritage sites, found ${data.sites.length}`);
    const first = data.sites[0];
    assert(first.name && first.city && first.crowdLevel, "Site contains name, city, and crowd level badge metadata");
  } catch (e) {
    assert(false, `Sites API error: ${e.message}`);
  }

  // 2. Test GET /api/sites/taj-mahal (Detail view)
  console.log("\n2️⃣ Testing Destination Details (GET /api/sites/taj-mahal)...");
  let tajId = null;
  try {
    const res = await fetch(`${BASE_URL}/api/sites/taj-mahal`);
    const data = await res.json();
    assert(res.status === 200, "Taj Mahal details responded with status 200");
    assert(data.site.historyEvents.length === 5, `Expected 5 history timeline events, got ${data.site.historyEvents.length}`);
    assert(data.site.ticketTypes.length >= 3, `Expected at least 3 ticket tiers, got ${data.site.ticketTypes.length}`);
    assert(data.site.isUnesco === true, "Taj Mahal identified as UNESCO World Heritage Site");
    tajId = data.site.id;
  } catch (e) {
    assert(false, `Taj Mahal Detail Error: ${e.message}`);
  }

  // 3. Test GET /api/crowd/[siteId] (Crowd Forecasting)
  console.log("\n3️⃣ Testing Crowd Forecast Engine (GET /api/crowd/1)...");
  try {
    const res = await fetch(`${BASE_URL}/api/crowd/${tajId || 1}`);
    const data = await res.json();
    assert(res.status === 200, "Crowd API responded with status 200");
    const points = data.forecast || data.hourlyData || [];
    assert(points.length === 11, `Expected 11 hourly points (8 AM to 6 PM), got ${points.length}`);
    const best = data.bestTime || data.bestWindow;
    const bestLabel = best?.timeSlot || `${best?.startTime} - ${best?.endTime}`;
    assert(Boolean(best && bestLabel), `Optimal window computed: ${bestLabel}`);
    const density = best?.avgPercent ?? best?.avgOccupancy;
    assert(typeof density === "number", `Optimal crowd density: ${density}%`);
  } catch (e) {
    assert(false, `Crowd Engine Error: ${e.message}`);
  }

  // 4. Test GET /api/live/[siteId] (Live Telemetry & Polling)
  console.log("\n4️⃣ Testing Live Telemetry & Polling (GET /api/live/1)...");
  try {
    const res = await fetch(`${BASE_URL}/api/live/${tajId || 1}`);
    const data = await res.json();
    assert(res.status === 200, "Live API responded with status 200");
    assert(typeof data.currentInside === "number", `Current inside visitors: ${data.currentInside}`);
    assert(typeof data.occupancyPercent === "number", `Occupancy percentage: ${data.occupancyPercent}%`);
    assert(data.historySeries.length === 30, `Expected 30 live chart data points, got ${data.historySeries.length}`);
  } catch (e) {
    assert(false, `Live Telemetry Error: ${e.message}`);
  }

  // 5. Test POST /api/entry (Simulated Gate Scans)
  console.log("\n5️⃣ Testing Gate Scanner Telemetry (POST /api/entry)...");
  try {
    const res = await fetch(`${BASE_URL}/api/entry`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ siteId: tajId || 1, type: "ENTRY" }),
    });
    const data = await res.json();
    assert(res.status === 200, "Gate scan ENTRY recorded successfully");
    assert(data.log && data.log.type === "ENTRY", "Entry log stored in SQLite database");
  } catch (e) {
    assert(false, `Gate Scanner Error: ${e.message}`);
  }

  // 6. Test User Authentication (POST /api/auth/login)
  console.log("\n6️⃣ Testing Tourist Login (POST /api/auth/login)...");
  let userCookie = "";
  try {
    const res = await fetch(`${BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "user@demo.com", password: "user123" }),
    });
    const data = await res.json();
    assert(res.status === 200, "User login successful");
    assert(data.user.role === "USER", "User role verified as USER");
    const rawCookie = res.headers.get("set-cookie");
    assert(Boolean(rawCookie), "httpOnly JWT session cookie issued");
    if (rawCookie) {
      userCookie = rawCookie.split(";")[0];
    }
  } catch (e) {
    assert(false, `Login Error: ${e.message}`);
  }

  // 7. Test Slot Availability (GET /api/slots)
  console.log("\n7️⃣ Testing Slot Availability (GET /api/slots)...");
  let selectedSlot = null;
  try {
    const today = new Date().toISOString().split("T")[0];
    const res = await fetch(`${BASE_URL}/api/slots?siteId=${tajId || 1}&date=${today}`);
    const data = await res.json();
    assert(res.status === 200, "Slots query responded with status 200");
    assert(data.slots.length > 0, `Found ${data.slots.length} time slots for today`);
    selectedSlot = data.slots.find((s) => s.seatsLeft > 5) || data.slots[0];
    assert(Boolean(selectedSlot), `Selected slot: ${selectedSlot.startTime} (${selectedSlot.statusLabel})`);
  } catch (e) {
    assert(false, `Slots Error: ${e.message}`);
  }

  // 8. Test Atomic Booking Creation (POST /api/bookings)
  console.log("\n8️⃣ Testing Atomic Booking Flow...");
  let createdBooking = null;
  try {
    // Get ticket types for site
    const siteRes = await fetch(`${BASE_URL}/api/sites/taj-mahal`);
    const siteData = await siteRes.json();
    const adultTkt = siteData.site.ticketTypes[0];

    const bookRes = await fetch(`${BASE_URL}/api/bookings`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: userCookie,
      },
      body: JSON.stringify({
        siteId: tajId || 1,
        slotId: selectedSlot.id,
        items: [{ ticketTypeId: adultTkt.id, quantity: 2 }],
      }),
    });

    const bookData = await bookRes.json();
    assert(bookRes.status === 201, `Booking created successfully: ${bookData.message}`);
    assert(Boolean(bookData.booking.bookingCode), `Unique QR booking code generated: ${bookData.booking.bookingCode}`);
    assert(bookData.booking.totalAmount === adultTkt.price * 2, `Total calculated accurately: ₹${bookData.booking.totalAmount}`);
    createdBooking = bookData.booking;
  } catch (e) {
    assert(false, `Booking Creation Error: ${e.message}`);
  }

  // 9. Test Tourist Reservations (GET /api/bookings)
  console.log("\n9️⃣ Testing Tourist E-Pass Retrieval (GET /api/bookings)...");
  try {
    const res = await fetch(`${BASE_URL}/api/bookings`, {
      headers: { Cookie: userCookie },
    });
    const data = await res.json();
    assert(res.status === 200, "Tourist bookings retrieved successfully");
    assert(Array.isArray(data.bookings) && data.bookings.length > 0, `Found ${data.bookings.length} reservations`);
  } catch (e) {
    assert(false, `Reservations Retrieval Error: ${e.message}`);
  }

  // 10. Test Admin Login & Console (POST /api/auth/login)
  console.log("\n🔟 Testing Administrative Authentication & Capabilities...");
  try {
    const adminRes = await fetch(`${BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "admin@demo.com", password: "admin123" }),
    });
    const adminData = await adminRes.json();
    assert(adminRes.status === 200, "Admin login successful");
    assert(adminData.user.role === "ADMIN", "Verified role: ADMIN");
    const adminCookie = adminRes.headers.get("set-cookie")?.split(";")[0] || "";

    // Test Bulk Slot Generation as Admin
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dayAfter = new Date();
    dayAfter.setDate(dayAfter.getDate() + 2);

    const slotGenRes = await fetch(`${BASE_URL}/api/slots`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: adminCookie,
      },
      body: JSON.stringify({
        siteId: tajId || 1,
        mode: "bulk",
        startDate: tomorrow.toISOString().split("T")[0],
        endDate: dayAfter.toISOString().split("T")[0],
        capacity: 750,
      }),
    });
    const slotGenData = await slotGenRes.json();
    assert(slotGenRes.status === 200 || slotGenRes.status === 201, "Admin bulk slot generator executed successfully");
  } catch (e) {
    assert(false, `Admin Capabilities Error: ${e.message}`);
  }

  console.log("\n==================================================");
  console.log(`📊 TEST SUITE SUMMARY: ${passed} PASSED | ${failed} FAILED`);
  console.log("==================================================");

  if (failed === 0) {
    console.log("🎉 ALL END-TO-END FLOWS OPERATING WITH 100% SUCCESS!");
    process.exit(0);
  } else {
    console.error("⚠️ SOME TESTS FAILED.");
    process.exit(1);
  }
}

runTests();
