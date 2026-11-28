// backend/tests/test_operating_hours_clearance.js
// HERITAGESMART — OPERATING HOURS-AWARE CROWD MANAGEMENT & VISITOR CLEARANCE VERIFICATION SUITE
// Automated verification for all 16 operating scenarios, state transitions,
// post-closing visitor clearance, and API synchronization across the platform.

const path = require("path");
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

// Dynamically resolve frontend lib path
const siteOperatingServicePath = path.resolve(__dirname, "../../frontend/src/lib/siteOperatingService.js");
const { evaluateOperatingState, setTemporaryClosure } = require(siteOperatingServicePath);

async function runTestSuite() {
  console.log("================================================================================");
  console.log("HERITAGESMART — OPERATING HOURS-AWARE CROWD & CLEARANCE TEST SUITE");
  console.log("================================================================================\n");

  // -------------------------------------------------------------------------
  // SCENARIO 1: Normal Opening (OPEN State during visiting hours)
  // -------------------------------------------------------------------------
  console.log("[SCENARIO 1] Normal Opening (OPEN State during visiting hours)");
  {
    // Taj Mahal visiting hours: 06:00 AM - 06:30 PM. At 11:00 AM on Wednesday, must be OPEN.
    const res = await fetch(`${BASE_URL}/api/live/taj-mahal?testClock=2026-11-25T11:00:00%2B05:30`);
    const data = await res.json();
    assert(res.ok, "API returned HTTP 200");
    assert(data.operatingState === "OPEN", `Operating state is OPEN, got: ${data.operatingState}`);
    assert(data.isAdmissionsOpen === true, "Admissions are permitted during OPEN hours");
    assert(data.currentVisitors > 0, `Visitor occupancy active (${data.currentVisitors} visitors)`);
    assert(data.operatingStatusMessage.startsWith("OPEN —"), `Status message formatted correctly: ${data.operatingStatusMessage}`);
  }

  // -------------------------------------------------------------------------
  // SCENARIO 2: Closing Soon (CLOSING_SOON State within 30m of closing)
  // -------------------------------------------------------------------------
  console.log("\n[SCENARIO 2] Closing Soon (CLOSING_SOON within 30m of closing)");
  {
    // Taj Mahal closes at 06:30 PM. At 06:10 PM, must be CLOSING_SOON.
    const res = await fetch(`${BASE_URL}/api/live/taj-mahal?testClock=2026-11-25T18:10:00%2B05:30`);
    const data = await res.json();
    assert(res.ok, "API returned HTTP 200");
    assert(data.operatingState === "CLOSING_SOON", `Operating state is CLOSING_SOON, got: ${data.operatingState}`);
    assert(data.operatingStatusMessage.includes("CLOSING SOON"), `Closing notice message: ${data.operatingStatusMessage}`);
    assert(data.admissionCutoffTime !== undefined, `Admission cutoff specified: ${data.admissionCutoffTime}`);
  }

  // -------------------------------------------------------------------------
  // SCENARIO 3 & 4: Visitors Still Inside After Closing (CLOSED_CLEARANCE)
  // -------------------------------------------------------------------------
  console.log("\n[SCENARIO 3 & 4] Post-Closing Visitor Clearance (CLOSED_CLEARANCE State)");
  {
    // At 06:45 PM for Taj Mahal (closes at 06:30 PM), with 86 visitors remaining:
    const opState = evaluateOperatingState("taj-mahal", {
      testClock: "2026-11-25T18:45:00+05:30",
      verifiedOccupancy: 86,
    });
    assert(opState.state === "CLOSED_CLEARANCE", `Operating state is CLOSED_CLEARANCE, got: ${opState.state}`);
    assert(opState.isAdmissionsOpen === false, "Admissions are strictly closed during clearance");
    assert(opState.isExitsMonitored === true, "Exit turnstiles remain actively monitored");
    assert(opState.message.includes("86 visitors awaiting clearance"), `Clearance message: ${opState.message}`);
  }

  // -------------------------------------------------------------------------
  // SCENARIO 5: Visitors Exiting During Clearance (Exits Permitted)
  // -------------------------------------------------------------------------
  console.log("\n[SCENARIO 5] Visitors Exiting During Clearance (Exits Permitted)");
  {
    // Hardware exit scan should succeed even after closing
    const res = await fetch(`${BASE_URL}/api/entry`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        siteId: 68, // Taj Mahal
        type: "EXIT",
        testClock: "2026-11-25T18:50:00+05:30",
      }),
    });
    const data = await res.json();
    assert(res.ok, "EXIT scan accepted after closing hours");
    assert(data.log?.type === "EXIT", "Recorded EXIT event in gate telemetry");
  }

  // -------------------------------------------------------------------------
  // SCENARIO 6: All Visitors Verified Outside (CLOSED_EMPTY)
  // -------------------------------------------------------------------------
  console.log("\n[SCENARIO 6] All Visitors Verified Outside (CLOSED_EMPTY State)");
  {
    // At 07:00 PM with 0 verified visitors inside:
    const opState = evaluateOperatingState("taj-mahal", {
      testClock: "2026-11-25T19:00:00+05:30",
      verifiedOccupancy: 0,
    });
    assert(opState.state === "CLOSED_EMPTY", `State transitioned to CLOSED_EMPTY, got: ${opState.state}`);
    assert(opState.message === "CLOSED — 0 verified visitors", `Message indicates 0 verified visitors: ${opState.message}`);
    assert(opState.allowNewAdmissions === false, "Admissions remain disabled");
  }

  // -------------------------------------------------------------------------
  // SCENARIO 7: Missing Exit Records (CLOSED_UNVERIFIED State)
  // -------------------------------------------------------------------------
  console.log("\n[SCENARIO 7] Missing Exit Records (CLOSED_UNVERIFIED State)");
  {
    // At 08:30 PM (past the 60m clearance window which ends at 07:30 PM), with 42 un-exited visitors:
    const opState = evaluateOperatingState("taj-mahal", {
      testClock: "2026-11-25T20:30:00+05:30",
      verifiedOccupancy: 42,
    });
    assert(opState.state === "CLOSED_UNVERIFIED", `State is CLOSED_UNVERIFIED, got: ${opState.state}`);
    assert(opState.requiresStaffReconciliation === true, "Flags that authorized staff reconciliation is required");
    assert(opState.message.includes("Last verified occupancy: 42"), `Message displays last verified count: ${opState.message}`);
    assert(opState.message.includes("Clearance unconfirmed"), "Notice displays clearance unconfirmed");
  }

  // -------------------------------------------------------------------------
  // SCENARIO 8: Prevention of False Zero Occupancy
  // -------------------------------------------------------------------------
  console.log("\n[SCENARIO 8] Prevention of False Zero Occupancy");
  {
    // System does NOT force occupancy to zero merely because closing time passed
    const opState = evaluateOperatingState("red-fort", {
      testClock: "2026-11-25T21:00:00+05:30",
      verifiedOccupancy: 15,
    });
    assert(opState.state !== "CLOSED_EMPTY", "Does not falsely set CLOSED_EMPTY when 15 visitors remain");
    assert(opState.state === "CLOSED_UNVERIFIED", "Accurately reports CLOSED_UNVERIFIED");
  }

  // -------------------------------------------------------------------------
  // SCENARIO 9: Temporary Administrative Closure (TEMPORARILY_CLOSED)
  // -------------------------------------------------------------------------
  console.log("\n[SCENARIO 9] Temporary Emergency / Maintenance Closure");
  {
    // Set temporary weather closure for Red Fort (site ID 69)
    setTemporaryClosure({
      siteId: 69,
      isClosed: true,
      reason: "Dense fog and severe air quality advisory",
      author: "Superintendent Archaeologist",
    });

    const opState = evaluateOperatingState("red-fort", {
      testClock: "2026-11-25T12:00:00+05:30", // Noon during normal opening hours
    });

    assert(opState.state === "TEMPORARILY_CLOSED", `Operating state is TEMPORARILY_CLOSED, got: ${opState.state}`);
    assert(opState.isAdmissionsOpen === false, "Admissions halted during temporary closure");
    assert(opState.message.includes("Dense fog"), `Closure reason included in message: ${opState.message}`);

    // Reopen site
    setTemporaryClosure({ siteId: 69, isClosed: false });
    const reopenedState = evaluateOperatingState("red-fort", {
      testClock: "2026-11-25T12:00:00+05:30",
    });
    assert(reopenedState.state === "OPEN", `Reopened successfully to OPEN state, got: ${reopenedState.state}`);
  }

  // -------------------------------------------------------------------------
  // SCENARIO 10: Weekly Closed Day Schedule (Taj Mahal Friday & Red Fort Monday)
  // -------------------------------------------------------------------------
  console.log("\n[SCENARIO 10] Weekly Closed Day Schedule (Taj Mahal Friday & Red Fort Monday)");
  {
    // Friday at 10:00 AM for Taj Mahal (weekly closure day = 5)
    const tajFriday = evaluateOperatingState("taj-mahal", {
      testClock: "2026-11-27T10:00:00+05:30", // 2026-11-27 is Friday
    });
    assert(tajFriday.state === "CLOSED_EMPTY", `Taj Mahal on Friday is CLOSED_EMPTY, got: ${tajFriday.state}`);
    assert(tajFriday.message.includes("Friday"), `Friday closure explanation present: ${tajFriday.message}`);
    assert(tajFriday.allowNewAdmissions === false, "Admissions disallowed on Friday");

    // Monday at 10:00 AM for Red Fort (weekly closure day = 1)
    const redFortMonday = evaluateOperatingState("red-fort", {
      testClock: "2026-11-30T10:00:00+05:30", // 2026-11-30 is Monday
    });
    assert(redFortMonday.state === "CLOSED_EMPTY", `Red Fort on Monday is CLOSED_EMPTY, got: ${redFortMonday.state}`);
    assert(redFortMonday.message.includes("Monday"), `Monday closure explanation present: ${redFortMonday.message}`);
  }

  // -------------------------------------------------------------------------
  // SCENARIO 11: Reopening the Next Day
  // -------------------------------------------------------------------------
  console.log("\n[SCENARIO 11] Reopening the Next Day");
  {
    // Saturday morning 06:15 AM for Taj Mahal (after Friday closure)
    const tajSaturday = evaluateOperatingState("taj-mahal", {
      testClock: "2026-11-28T06:15:00+05:30", // 2026-11-28 is Saturday
    });
    assert(tajSaturday.state === "OPEN", `Taj Mahal transitions to OPEN next morning, got: ${tajSaturday.state}`);
    assert(tajSaturday.isAdmissionsOpen === true, "Admissions active for new operating session");
  }

  // -------------------------------------------------------------------------
  // SCENARIO 12: Turnstile Rejection When Closed (Admissions Blocked)
  // -------------------------------------------------------------------------
  console.log("\n[SCENARIO 12] Turnstile Rejection When Closed (Admissions Blocked)");
  {
    // Post-closing entry scan via hardware sensor endpoint
    const res = await fetch(`${BASE_URL}/api/entry`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        siteId: 68, // Taj Mahal
        type: "ENTRY",
        testClock: "2026-11-25T20:00:00+05:30", // 8:00 PM (Closed)
      }),
    });
    const data = await res.json();
    assert(res.status === 400, `Rejected with HTTP 400, got: ${res.status}`);
    assert(data.allowNewAdmissions === false, "Confirmed allowNewAdmissions is false");
    assert(data.error.includes("Admissions closed"), `Rejection reason: ${data.error}`);
  }

  // -------------------------------------------------------------------------
  // SCENARIO 13: Prevention of Unauthorized Manual Clearance
  // -------------------------------------------------------------------------
  console.log("\n[SCENARIO 13] Prevention of Unauthorized Manual Clearance");
  {
    // Attempting clearance without staff/admin authorization
    const res = await fetch(`${BASE_URL}/api/admin/clearance`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        siteId: 68,
        action: "CLEARANCE_CONFIRMED",
      }),
    });
    assert(res.status === 403, `Unauthorized user rejected with HTTP 403, got: ${res.status}`);
  }

  // -------------------------------------------------------------------------
  // SCENARIO 14: Authorized Staff Clearance Execution
  // -------------------------------------------------------------------------
  console.log("\n[SCENARIO 14] Authorized Staff Clearance Execution");
  {
    // Login as admin
    const loginRes = await fetch(`${BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "admin@demo.com", password: "admin123" }),
    });
    assert(loginRes.ok, "Admin login successful");
    const cookie = loginRes.headers.get("set-cookie");

    // Execute clearance for Taj Mahal at 08:30 PM
    const clearanceRes = await fetch(`${BASE_URL}/api/admin/clearance`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: cookie,
      },
      body: JSON.stringify({
        siteId: 68,
        action: "CLEARANCE_CONFIRMED",
        notes: "Verified final clearance sweep across all gates.",
        testClock: "2026-11-25T20:30:00+05:30",
      }),
    });
    const clearanceData = await clearanceRes.json();
    assert(clearanceRes.ok, "Authorized clearance confirmed successfully");
    assert(clearanceData.operatingState === "CLOSED_EMPTY", `State updated to CLOSED_EMPTY, got: ${clearanceData.operatingState}`);
    assert(clearanceData.currentVisitors === 0, `Occupancy verified as 0, got: ${clearanceData.currentVisitors}`);
    assert(clearanceData.operatingStatusMessage === "CLOSED — 0 verified visitors", `Message matches: ${clearanceData.operatingStatusMessage}`);
  }

  // -------------------------------------------------------------------------
  // SCENARIO 15: Cross-Platform Synchronization (/api/sites and /live-crowd)
  // -------------------------------------------------------------------------
  console.log("\n[SCENARIO 15] Cross-Platform Synchronization (/api/sites and /live-crowd)");
  {
    const res = await fetch(`${BASE_URL}/api/sites`);
    const data = await res.json();
    assert(res.ok, "Fetched all sites crowd states successfully");
    const sites = data.sites;
    assert(sites.length === 16, `All 16 heritage sites evaluated, got: ${sites.length}`);
    assert(
      sites.every((s) => s.operatingState !== undefined),
      "Every destination includes central operatingState"
    );
    assert(
      sites.every((s) => s.operatingStatusMessage !== undefined),
      "Every destination includes central operatingStatusMessage"
    );
    assert(
      sites.every((s) => s.isAdmissionsOpen !== undefined),
      "Every destination includes central isAdmissionsOpen"
    );
  }

  // -------------------------------------------------------------------------
  // SCENARIO 16: Zero After-Hours Hallucinated Visitors
  // -------------------------------------------------------------------------
  console.log("\n[SCENARIO 16] Zero After-Hours Hallucinated Visitors");
  {
    // Test that all 16 destinations currently closed at midnight have 0 visitors
    const res = await fetch(`${BASE_URL}/api/sites`);
    const data = await res.json();
    const closedSites = data.sites.filter((s) => s.operatingState === "CLOSED_EMPTY");
    assert(closedSites.length > 0, "Closed destinations identified");
    assert(
      closedSites.every((s) => s.currentVisitors === 0 && s.occupancyPercent === 0),
      "All closed destinations display exactly 0 visitors and 0% occupancy (No after-hours counting)"
    );
  }

  // Summary
  console.log("\n================================================================================");
  console.log(`OPERATING HOURS & CLEARANCE TEST RESULTS: ${passedTests} / ${totalTests} Passed (${failedTests} Failed)`);
  console.log("================================================================================");

  if (failedTests > 0) {
    process.exit(1);
  }
}

runTestSuite().catch((err) => {
  console.error("Test execution failed with fatal error:", err);
  process.exit(1);
});
