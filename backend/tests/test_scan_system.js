// test_scan_system.js
// Automated verification for Ticket QR + Volunteer Scan System

const BASE_URL = "http://localhost:3000";

async function runTests() {
  console.log("🚀 Starting E2E Verification of Ticket QR + Volunteer Scan System...\n");
  let passed = 0;
  let failed = 0;

  function assert(condition, testName, details = "") {
    if (condition) {
      console.log(`✅ PASS: ${testName} ${details ? "(" + details + ")" : ""}`);
      passed++;
    } else {
      console.error(`❌ FAIL: ${testName} ${details ? "(" + details + ")" : ""}`);
      failed++;
    }
  }

  // 1. Authenticate Volunteer (Taj Mahal)
  console.log("--- 1. Authentication ---");
  const loginRes = await fetch(`${BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "volunteer.taj@demo.com",
      password: "volunteer123",
    }),
  });

  const cookieHeader = loginRes.headers.get("set-cookie") || "";
  const loginData = await loginRes.json();

  assert(loginRes.ok && loginData.user, "Volunteer Login Successful", `Role: ${loginData.user?.role}`);
  assert(loginData.user?.assignedGate === "East Gate Turnstile A", "Volunteer Assigned Gate Correct", loginData.user?.assignedGate);

  const authHeaders = {
    "Content-Type": "application/json",
    Cookie: cookieHeader.split(";")[0],
  };

  // 2. Fetch Volunteer Stats
  console.log("\n--- 2. Volunteer Gate Status ---");
  const statsRes = await fetch(`${BASE_URL}/api/staff/stats`, { headers: authHeaders });
  const statsData = await statsRes.json();
  assert(statsRes.ok, "Fetch Volunteer Gate Stats", `Gate: ${statsData.volunteer?.assignedGate}, Destination: ${statsData.volunteer?.assignedSite?.name}`);

  // 3. Test Scan Check 1: Valid Active Booking (HS-TAJ-7711)
  console.log("\n--- 3. Scan Verification Scenarios ---");
  const scanValid = await fetch(`${BASE_URL}/api/staff/scan`, {
    method: "POST",
    headers: authHeaders,
    body: JSON.stringify({ token: "HS-TAJ-7711" }),
  });
  const validData = await scanValid.json();
  assert(scanValid.ok && validData.result === "ALLOWED", "Valid Active Booking (HS-TAJ-7711) -> ALLOWED", `Count: ${validData.admittedCount}`);

  // 4. Test Scan Check 2: Anti-Duplicate Scan (HS-TAJ-7711 second attempt)
  const scanDuplicate = await fetch(`${BASE_URL}/api/staff/scan`, {
    method: "POST",
    headers: authHeaders,
    body: JSON.stringify({ token: "HS-TAJ-7711" }),
  });
  const dupData = await scanDuplicate.json();
  assert(!scanDuplicate.ok && dupData.result === "ALREADY_USED", "Duplicate Scan Blocked -> ALREADY_USED", dupData.message);

  // 5. Test Scan Check 3: Wrong Monument Ticket (HS-RED-3344)
  const scanWrongSite = await fetch(`${BASE_URL}/api/staff/scan`, {
    method: "POST",
    headers: authHeaders,
    body: JSON.stringify({ token: "HS-RED-3344" }),
  });
  const wrongSiteData = await scanWrongSite.json();
  assert(!scanWrongSite.ok && wrongSiteData.result === "WRONG_SITE", "Wrong Destination Blocked -> WRONG_SITE", wrongSiteData.message);

  // 6. Test Scan Check 4: Cancelled Reservation (HS-TAJ-9900)
  const scanCancelled = await fetch(`${BASE_URL}/api/staff/scan`, {
    method: "POST",
    headers: authHeaders,
    body: JSON.stringify({ token: "HS-TAJ-9900" }),
  });
  const cancelledData = await scanCancelled.json();
  assert(!scanCancelled.ok && cancelledData.result === "CANCELLED", "Cancelled Reservation Blocked -> CANCELLED", cancelledData.message);

  // 7. Test Scan Check 5: Tampered/Corrupted Token
  const scanTampered = await fetch(`${BASE_URL}/api/staff/scan`, {
    method: "POST",
    headers: authHeaders,
    body: JSON.stringify({ token: "invalid.jwt.token.corrupted" }),
  });
  const tamperedData = await scanTampered.json();
  assert(!scanTampered.ok && tamperedData.result === "INVALID", "Tampered Cryptographic Token Blocked -> INVALID", tamperedData.message);

  // 8. Test Gate Walk-in and Exit
  console.log("\n--- 4. Gate Turnstile Adjustments ---");
  const walkInRes = await fetch(`${BASE_URL}/api/staff/walk-in`, {
    method: "POST",
    headers: authHeaders,
    body: JSON.stringify({ type: "ENTRY", count: 2 }),
  });
  const walkInData = await walkInRes.json();
  assert(walkInRes.ok, "Turnstile +2 Walk-in Logged", walkInData.message);

  const exitRes = await fetch(`${BASE_URL}/api/staff/walk-in`, {
    method: "POST",
    headers: authHeaders,
    body: JSON.stringify({ type: "EXIT", count: 1 }),
  });
  const exitData = await exitRes.json();
  assert(exitRes.ok, "Turnstile -1 Exit Logged", exitData.message);

  // 9. Verify Live Telemetry with Source Label
  console.log("\n--- 5. Live Telemetry & Hybrid Mode ---");
  const targetSiteId = statsData.volunteer?.assignedSiteId || "taj-mahal";
  const liveRes = await fetch(`${BASE_URL}/api/live/${targetSiteId}`);
  const liveData = await liveRes.json();
  assert(liveRes.ok && liveData.dataMode === "HYBRID", "Live Telemetry Hybrid Data Mode Active", `Mode: ${liveData.dataMode}, Source: ${liveData.sourceLabel}`);
  assert(liveData.verifiedEntriesToday > 0, "Verified Scans Counted in Live Telemetry", `Verified Scans: ${liveData.verifiedEntriesToday}`);

  // 10. Admin Scan History Audit Trail
  console.log("\n--- 6. Admin Audit Log Verification ---");
  const adminLoginRes = await fetch(`${BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "admin@demo.com",
      password: "admin123",
    }),
  });
  const adminCookie = (adminLoginRes.headers.get("set-cookie") || "").split(";")[0];
  const auditRes = await fetch(`${BASE_URL}/api/admin/scan-history`, {
    headers: { Cookie: adminCookie },
  });
  const auditData = await auditRes.json();
  assert(auditRes.ok && Array.isArray(auditData.scanLogs) && auditData.scanLogs.length >= 4, "Admin Scan Audit Log Tracks Turnstile Scans", `Total Scan Logs: ${auditData.scanLogs?.length}`);

  // Summary
  console.log(`\n===========================================`);
  console.log(`E2E TEST SUMMARY: ${passed} PASSED, ${failed} FAILED`);
  console.log(`===========================================\n`);

  if (failed > 0) process.exit(1);
}

runTests().catch((e) => {
  console.error("Test execution failed:", e);
  process.exit(1);
});
