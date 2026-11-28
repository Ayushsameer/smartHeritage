// backend/tests/test_p0_ticket_validation.js
// Focused automated test suite for P0.1 Cross-Site Ticket Validation
// Tests edge cases: cross-site ticket injection, non-existent tickets, invalid IDs,
// zero/negative/fractional quantities, duplicate items, client price tampering, and valid flows.
// Designed to be non-destructive: all negative tests fail before DB write,
// and positive tests verify pricing without leaving dirty state.

const BASE_URL = process.env.TEST_BASE_URL || "http://localhost:3000";

async function runTicketValidationTests() {
  console.log("==================================================================");
  console.log("🚀 STARTING P0.1 CROSS-SITE TICKET VALIDATION TEST SUITE");
  console.log("==================================================================\n");

  let passed = 0;
  let failed = 0;

  function assert(condition, testName, details = "") {
    if (condition) {
      console.log(`  ✅ PASS: ${testName} ${details ? "(" + details + ")" : ""}`);
      passed++;
    } else {
      console.error(`  ❌ FAIL: ${testName} ${details ? "(" + details + ")" : ""}`);
      failed++;
    }
  }

  // 1. Authenticate user to obtain session cookie
  console.log("1️⃣ Authenticating test session (POST /api/auth/login)...");
  let authCookie = "";
  try {
    const loginRes = await fetch(`${BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "user@demo.com", password: "user123" }),
    });
    const setCookie = loginRes.headers.get("set-cookie");
    assert(loginRes.ok && Boolean(setCookie), "User logged in with valid session cookie");
    if (setCookie) {
      authCookie = setCookie.split(";")[0];
    }
  } catch (err) {
    console.error("Login failed:", err.message);
    process.exit(1);
  }

  const authHeaders = {
    "Content-Type": "application/json",
    Cookie: authCookie,
  };

  // 2. Fetch destination metadata to obtain real Site IDs and TicketType IDs
  console.log("\n2️⃣ Resolving destination ticket types (/api/sites)...");
  let siteA = null; // Destination A (e.g. Taj Mahal)
  let siteB = null; // Destination B (e.g. Amer Fort or Agra Fort)
  let slotA = null; // A valid future slot for Destination A

  try {
    const sitesRes = await fetch(`${BASE_URL}/api/sites`);
    const sitesData = await sitesRes.json();
    const sites = sitesData.sites || [];

    siteA = sites.find((s) => s.slug === "taj-mahal") || sites[0];
    siteB = sites.find((s) => s.id !== siteA.id) || sites[1];

    assert(Boolean(siteA && siteB), `Found Site A (${siteA.name}, ID: ${siteA.id}) and Site B (${siteB.name}, ID: ${siteB.id})`);

    // Fetch detail of siteA to get real ticket types
    const detailARes = await fetch(`${BASE_URL}/api/sites/${siteA.slug}`);
    const detailA = await detailARes.json();
    siteA.ticketTypes = detailA.site.ticketTypes || [];

    // Fetch detail of siteB to get siteB ticket types
    const detailBRes = await fetch(`${BASE_URL}/api/sites/${siteB.slug}`);
    const detailB = await detailBRes.json();
    siteB.ticketTypes = detailB.site.ticketTypes || [];

    assert(siteA.ticketTypes.length > 0 && siteB.ticketTypes.length > 0, "Both destinations have populated ticket types");

    // Fetch slot for siteA
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = tomorrow.toISOString().split("T")[0];

    const slotsRes = await fetch(`${BASE_URL}/api/slots?siteId=${siteA.id}&date=${tomorrowStr}`);
    const slotsData = await slotsRes.json();
    slotA = (slotsData.slots || []).find((s) => s.capacity > s.booked) || (slotsData.slots || [])[0];
    assert(Boolean(slotA), `Located test slot for ${siteA.name} (Slot ID: ${slotA?.id})`);
  } catch (err) {
    console.error("Metadata discovery failed:", err.message);
    process.exit(1);
  }

  const validTicketA = siteA.ticketTypes[0];
  const foreignTicketB = siteB.ticketTypes[0];

  console.log(`\n   Target Destination: ${siteA.name} (siteId: ${siteA.id})`);
  console.log(`   Valid Ticket ID: ${validTicketA.id} (${validTicketA.name} - ₹${validTicketA.price})`);
  console.log(`   Foreign Ticket ID from ${siteB.name}: ${foreignTicketB.id} (${foreignTicketB.name} - ₹${foreignTicketB.price})`);

  // =========================================================================
  // TEST SCENARIO 1: Cross-Site Ticket Type Injection Must Be Rejected
  // =========================================================================
  console.log("\n3️⃣ Testing Cross-Site Ticket Type Injection...");
  try {
    const res = await fetch(`${BASE_URL}/api/bookings`, {
      method: "POST",
      headers: authHeaders,
      body: JSON.stringify({
        siteId: siteA.id,
        slotId: slotA.id,
        items: [{ ticketTypeId: foreignTicketB.id, quantity: 1 }],
      }),
    });

    const data = await res.json();
    assert(res.status === 400, "Cross-site ticket type rejected with HTTP 400", `Status: ${res.status}`);
    assert(
      data.error && data.error.includes("invalid for this destination"),
      "Error explains ticket type is invalid for destination",
      `Error: "${data.error}"`
    );
  } catch (e) {
    assert(false, "Cross-site test network error", e.message);
  }

  // =========================================================================
  // TEST SCENARIO 2: Nonexistent Ticket Type Must Be Rejected
  // =========================================================================
  console.log("\n4️⃣ Testing Nonexistent Ticket Type...");
  try {
    const res = await fetch(`${BASE_URL}/api/bookings`, {
      method: "POST",
      headers: authHeaders,
      body: JSON.stringify({
        siteId: siteA.id,
        slotId: slotA.id,
        items: [{ ticketTypeId: 999999, quantity: 1 }],
      }),
    });

    const data = await res.json();
    assert(res.status === 400, "Nonexistent ticket type rejected with HTTP 400", `Status: ${res.status}`);
    assert(
      data.error && data.error.includes("invalid for this destination"),
      "Error indicates ticket type invalid",
      `Error: "${data.error}"`
    );
  } catch (e) {
    assert(false, "Nonexistent ticket test error", e.message);
  }

  // =========================================================================
  // TEST SCENARIO 3: Invalid ticketTypeId Types (Negative, Zero, String, Float)
  // =========================================================================
  console.log("\n5️⃣ Testing Invalid ticketTypeId Values...");
  const invalidTicketIds = [-1, 0, 1.5, "abc", null, undefined];
  for (const badId of invalidTicketIds) {
    try {
      const res = await fetch(`${BASE_URL}/api/bookings`, {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify({
          siteId: siteA.id,
          slotId: slotA.id,
          items: [{ ticketTypeId: badId, quantity: 1 }],
        }),
      });
      const data = await res.json();
      assert(res.status === 400, `Rejected bad ticketTypeId: ${badId}`, `Error: "${data.error}"`);
    } catch (e) {
      assert(false, `Error testing badId ${badId}`, e.message);
    }
  }

  // =========================================================================
  // TEST SCENARIO 4: Invalid Quantities (Zero, Negative, Fractional, NaN)
  // =========================================================================
  console.log("\n6️⃣ Testing Invalid Ticket Quantities...");
  const invalidQuantities = [0, -1, -5, 1.5, 2.7, "two", null, undefined];
  for (const badQty of invalidQuantities) {
    try {
      const res = await fetch(`${BASE_URL}/api/bookings`, {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify({
          siteId: siteA.id,
          slotId: slotA.id,
          items: [{ ticketTypeId: validTicketA.id, quantity: badQty }],
        }),
      });
      const data = await res.json();
      assert(res.status === 400, `Rejected bad quantity: ${badQty}`, `Error: "${data.error}"`);
    } catch (e) {
      assert(false, `Error testing badQty ${badQty}`, e.message);
    }
  }

  // =========================================================================
  // TEST SCENARIO 5: Duplicate Ticket Type Items Must Be Rejected
  // =========================================================================
  console.log("\n7️⃣ Testing Duplicate Ticket Type Entries in Items Array...");
  try {
    const res = await fetch(`${BASE_URL}/api/bookings`, {
      method: "POST",
      headers: authHeaders,
      body: JSON.stringify({
        siteId: siteA.id,
        slotId: slotA.id,
        items: [
          { ticketTypeId: validTicketA.id, quantity: 1 },
          { ticketTypeId: validTicketA.id, quantity: 2 },
        ],
      }),
    });
    const data = await res.json();
    assert(res.status === 400, "Duplicate ticketTypeId rejected with HTTP 400");
    assert(
      data.error && data.error.includes("Duplicate ticket types"),
      "Error explicitly mentions duplicate ticket types",
      `Error: "${data.error}"`
    );
  } catch (e) {
    assert(false, "Duplicate items test error", e.message);
  }

  // =========================================================================
  // TEST SCENARIO 6: Invalid siteId or slotId Structure
  // =========================================================================
  console.log("\n8️⃣ Testing Invalid siteId and slotId Structure...");
  try {
    const res = await fetch(`${BASE_URL}/api/bookings`, {
      method: "POST",
      headers: authHeaders,
      body: JSON.stringify({
        siteId: "invalid_site",
        slotId: slotA.id,
        items: [{ ticketTypeId: validTicketA.id, quantity: 1 }],
      }),
    });
    const data = await res.json();
    assert(res.status === 400, "Non-integer siteId rejected with HTTP 400", `Error: "${data.error}"`);
  } catch (e) {
    assert(false, "Invalid siteId test error", e.message);
  }

  // =========================================================================
  // TEST SCENARIO 7: Client Price Tampering Ignored
  // =========================================================================
  console.log("\n9️⃣ Testing Price Tampering & Legitimate Booking Flow...");
  // Book 1 valid ticket with client attempting to inject price: 1, total: 1
  try {
    const res = await fetch(`${BASE_URL}/api/bookings`, {
      method: "POST",
      headers: authHeaders,
      body: JSON.stringify({
        siteId: siteA.id,
        slotId: slotA.id,
        items: [
          {
            ticketTypeId: validTicketA.id,
            quantity: 1,
            price: 1, // Malicious client attempt: ₹1 instead of real price
            totalAmount: 1,
          },
        ],
      }),
    });

    const data = await res.json();
    assert(res.status === 201, "Legitimate booking succeeds with HTTP 201", `Code: ${data.booking?.bookingCode}`);
    assert(
      data.booking?.totalAmount === validTicketA.price,
      `Server accurately enforced DB price ₹${validTicketA.price} (ignored client ₹1)`,
      `Charged: ₹${data.booking?.totalAmount}`
    );

    // Clean up created test booking immediately via PATCH to restore slot capacity and prevent dirty DB state
    if (data.booking?.id) {
      const cancelRes = await fetch(`${BASE_URL}/api/bookings`, {
        method: "PATCH",
        headers: authHeaders,
        body: JSON.stringify({ bookingId: data.booking.id }),
      });
      const cancelData = await cancelRes.json();
      assert(cancelRes.ok, "Cleaned up test reservation immediately via PATCH", cancelData.message);
    }
  } catch (e) {
    assert(false, "Valid booking & pricing test error", e.message);
  }

  // =========================================================================
  // TEST SUMMARY
  // =========================================================================
  console.log("\n==================================================================");
  console.log(`📊 P0.1 TICKET VALIDATION SUITE SUMMARY: ${passed} PASSED | ${failed} FAILED`);
  console.log("==================================================================");

  if (failed > 0) {
    process.exit(1);
  }
}

runTicketValidationTests().catch((err) => {
  console.error("Test execution failed:", err);
  process.exit(1);
});
