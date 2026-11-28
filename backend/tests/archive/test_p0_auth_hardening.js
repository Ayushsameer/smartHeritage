// backend/tests/test_p0_auth_hardening.js
// Priority 0.4 Verification Suite: Authentication & Secret Configuration Hardening
// Validates:
// 1. Missing JWT_SECRET safe failure
// 2. Missing QR_SECRET safe failure (production vs dev)
// 3. Valid configured secrets behavior
// 4. Invalid JWT signature rejection
// 5. Expired JWT rejection
// 6. Tampered JWT & algorithm confusion rejection
// 7. Production mode rejecting ALLOW_DEMO_AUTH=true
// 8. Production mode rejecting demo auth when unconfigured
// 9. Development mode with explicitly enabled demo auth
// 10. Valid login flow
// 11. Valid logout flow
// 12. Existing admin server authorization compatibility
// 13. Existing QR token verification compatibility
// 14. Missing Gemini key triggers safe ASI fallback
// 15. Database record immutability

const path = require("path");
const fs = require("fs");
const jwt = require("jsonwebtoken");
const { PrismaClient } = require("@prisma/client");

const BASE_URL = process.env.TEST_APP_URL || "http://localhost:3005";

// Read existing configured secrets from frontend/.env for test baseline
const envFilePath = path.resolve("frontend/.env");
let configuredJwtSecret = "";
if (fs.existsSync(envFilePath)) {
  const content = fs.readFileSync(envFilePath, "utf8");
  for (const line of content.split("\n")) {
    if (line.trim().startsWith("JWT_SECRET=")) {
      configuredJwtSecret = line.trim().split("=")[1].replace(/^["']|["']$/g, "");
    }
  }
}

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: `file:${path.resolve("backend/prisma/dev.db").replace(/\\/g, "/")}`,
    },
  },
});

let passCount = 0;
let failCount = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`  [PASS] ${message}`);
    passCount++;
  } else {
    console.error(`  [FAIL] ${message}`);
    failCount++;
  }
}

async function getDatabaseSnapshot() {
  const [users, bookings, sites, ticketTypes, entryLogs] = await Promise.all([
    prisma.user.count(),
    prisma.booking.count(),
    prisma.site.count(),
    prisma.ticketType.count(),
    prisma.entryLog.count(),
  ]);
  return { users, bookings, sites, ticketTypes, entryLogs };
}

// Dynamically import ES modules using dynamic import()
async function loadModules() {
  const authPath = "file://" + path.resolve("frontend/src/lib/auth.js").replace(/\\/g, "/");
  const qrPath = "file://" + path.resolve("frontend/src/lib/qrToken.js").replace(/\\/g, "/");
  const geminiPath = "file://" + path.resolve("frontend/src/lib/gemini.js").replace(/\\/g, "/");
  const authModule = await import(authPath);
  const qrModule = await import(qrPath);
  const geminiModule = await import(geminiPath);
  return { authModule, qrModule, geminiModule };
}

async function runTestSuite() {
  console.log("==================================================================");
  console.log(" HeritageSmart P0.4 Test Suite: Authentication & Secret Hardening");
  console.log(` Target Server: ${BASE_URL}`);
  console.log("==================================================================\n");

  const initialDbSnapshot = await getDatabaseSnapshot();
  console.log("Initial Database Record Counts:", JSON.stringify(initialDbSnapshot));

  const { authModule, qrModule, geminiModule } = await loadModules();

  // -------------------------------------------------------------------------
  // Test 1: Missing JWT_SECRET Handling
  // -------------------------------------------------------------------------
  console.log("\n--> Test 1: Missing JWT_SECRET Safe Failure");
  const origJwtSecret = process.env.JWT_SECRET;
  try {
    delete process.env.JWT_SECRET;
    let thrownError = null;
    try {
      authModule.getJwtSecret();
    } catch (e) {
      thrownError = e;
    }
    assert(
      thrownError !== null && thrownError.message.includes("JWT_SECRET configuration error"),
      "getJwtSecret() throws safe configuration error when JWT_SECRET is unset"
    );

    // Ensure signToken also throws
    let signError = null;
    try {
      authModule.signToken({ id: 99, role: "USER" });
    } catch (e) {
      signError = e;
    }
    assert(
      signError !== null && signError.message.includes("JWT_SECRET configuration error"),
      "signToken() fails safely when JWT_SECRET is unset"
    );

    // Ensure verifyToken safely returns null rather than crashing or using a fallback
    const sampleToken = jwt.sign({ id: 99 }, "dummy_secret_for_test");
    const verified = authModule.verifyToken(sampleToken);
    assert(
      verified === null,
      "verifyToken() safely returns null without fallback secret when JWT_SECRET is unset"
    );
  } finally {
    process.env.JWT_SECRET = origJwtSecret;
  }

  // -------------------------------------------------------------------------
  // Test 2: Missing QR_SECRET Safe Failure
  // -------------------------------------------------------------------------
  console.log("\n--> Test 2: Missing QR_SECRET Safe Failure");
  const origQrSecret = process.env.QR_SECRET;
  const origNodeEnv = process.env.NODE_ENV;
  try {
    // 2A: In production, missing QR_SECRET must strictly fail
    process.env.NODE_ENV = "production";
    delete process.env.QR_SECRET;
    let prodQrError = null;
    try {
      qrModule.getQrSecret(true);
    } catch (e) {
      prodQrError = e;
    }
    assert(
      prodQrError !== null && prodQrError.message.includes("QR_SECRET configuration error"),
      "Production mode throws safe configuration error when QR_SECRET is missing"
    );

    // 2B: In development, if both QR_SECRET and JWT_SECRET are missing, must fail
    process.env.NODE_ENV = "development";
    delete process.env.QR_SECRET;
    delete process.env.JWT_SECRET;
    let devNeitherError = null;
    try {
      qrModule.getQrSecret(true);
    } catch (e) {
      devNeitherError = e;
    }
    assert(
      devNeitherError !== null && devNeitherError.message.includes("Neither QR_SECRET nor JWT_SECRET"),
      "Development mode throws safe configuration error when neither QR_SECRET nor JWT_SECRET is set"
    );
  } finally {
    process.env.QR_SECRET = origQrSecret;
    process.env.NODE_ENV = origNodeEnv;
    process.env.JWT_SECRET = origJwtSecret;
  }

  // -------------------------------------------------------------------------
  // Test 3: Valid Configured Secrets
  // -------------------------------------------------------------------------
  console.log("\n--> Test 3: Valid Configured Secrets Behavior");
  const testJwtSecret = "test_custom_jwt_secret_configured_2026_xyz";
  const testQrSecret = "test_custom_qr_secret_configured_2026_abc";
  try {
    process.env.JWT_SECRET = testJwtSecret;
    process.env.QR_SECRET = testQrSecret;

    const userPayload = { id: 42, email: "tourist.real@example.com", role: "USER" };
    const signedJwt = authModule.signToken(userPayload);
    const decodedJwt = authModule.verifyToken(signedJwt);

    assert(
      decodedJwt !== null && decodedJwt.id === 42 && decodedJwt.email === "tourist.real@example.com",
      "Explicit JWT_SECRET signs and verifies session token correctly"
    );

    const qrData = { bookingCode: "BK-TEST-001", siteId: 68, slotId: 10, totalTickets: 2 };
    const signedQr = qrModule.generateQrToken(qrData);
    const decodedQr = qrModule.verifyQrToken(signedQr);

    assert(
      decodedQr !== null && decodedQr.bookingCode === "BK-TEST-001" && decodedQr.siteId === 68,
      "Explicit QR_SECRET signs and verifies QR token correctly"
    );

    // Secret isolation check: JWT signed with testJwtSecret cannot verify as QR with testQrSecret
    const crossVerify = qrModule.verifyQrToken(signedJwt);
    assert(
      crossVerify === null,
      "Secret isolation: session token signed with JWT_SECRET is not accepted as a valid QR token"
    );
  } finally {
    process.env.JWT_SECRET = origJwtSecret;
    process.env.QR_SECRET = origQrSecret;
  }

  // -------------------------------------------------------------------------
  // Test 4: Invalid JWT Signature Rejection
  // -------------------------------------------------------------------------
  console.log("\n--> Test 4: Invalid JWT Signature Rejection");
  process.env.JWT_SECRET = "production_standard_secret_key_1";
  const foreignToken = jwt.sign({ id: 1, role: "ADMIN" }, "attacker_unknown_secret_key_2", {
    algorithm: "HS256",
  });
  const invalidResult = authModule.verifyToken(foreignToken);
  assert(
    invalidResult === null,
    "verifyToken() strictly rejects tokens signed with untrusted foreign secrets"
  );
  process.env.JWT_SECRET = origJwtSecret;

  // -------------------------------------------------------------------------
  // Test 5: Expired JWT Rejection
  // -------------------------------------------------------------------------
  console.log("\n--> Test 5: Expired JWT Rejection");
  process.env.JWT_SECRET = "production_standard_secret_key_1";
  const expiredToken = jwt.sign({ id: 1, role: "ADMIN" }, "production_standard_secret_key_1", {
    algorithm: "HS256",
    expiresIn: "-5s", // expired 5 seconds ago
  });
  const expiredResult = authModule.verifyToken(expiredToken);
  assert(
    expiredResult === null,
    "verifyToken() strictly rejects expired tokens"
  );
  process.env.JWT_SECRET = origJwtSecret;

  // -------------------------------------------------------------------------
  // Test 6: Tampered JWT & Algorithm Confusion Rejection
  // -------------------------------------------------------------------------
  console.log("\n--> Test 6: Tampered JWT & Algorithm Confusion Rejection");
  process.env.JWT_SECRET = "production_standard_secret_key_1";
  const legitimateToken = authModule.signToken({ id: 5, role: "USER" });

  // Tamper with payload segment
  const parts = legitimateToken.split(".");
  const tamperedPayload = Buffer.from(JSON.stringify({ id: 5, role: "ADMIN" })).toString("base64url");
  const tamperedToken = `${parts[0]}.${tamperedPayload}.${parts[2]}`;

  const tamperedResult = authModule.verifyToken(tamperedToken);
  assert(
    tamperedResult === null,
    "verifyToken() strictly rejects payload tampering (role privilege escalation attempt)"
  );

  // Algorithm confusion: "none" algorithm attempt
  const noneAlgHeader = Buffer.from(JSON.stringify({ alg: "none", typ: "JWT" })).toString("base64url");
  const noneAlgToken = `${noneAlgHeader}.${tamperedPayload}.`;
  const noneResult = authModule.verifyToken(noneAlgToken);
  assert(
    noneResult === null,
    "verifyToken() rejects 'none' algorithm token via algorithms: ['HS256'] restriction"
  );
  process.env.JWT_SECRET = origJwtSecret;

  // -------------------------------------------------------------------------
  // Test 7: Production Mode with ALLOW_DEMO_AUTH=true (Must Reject Demo Auth)
  // -------------------------------------------------------------------------
  console.log("\n--> Test 7: Production Mode with ALLOW_DEMO_AUTH=true (Rejection)");
  process.env.NODE_ENV = "production";
  process.env.ALLOW_DEMO_AUTH = "true";
  assert(
    authModule.isDemoAuthAllowed() === false,
    "isDemoAuthAllowed() returns FALSE in production even when ALLOW_DEMO_AUTH=true is set"
  );
  assert(
    authModule.isDemoAccount("admin@demo.com") === true,
    "isDemoAccount() correctly identifies admin@demo.com as demo account"
  );
  assert(
    authModule.isDemoAccount("user@demo.com") === true,
    "isDemoAccount() correctly identifies user@demo.com as demo account"
  );
  assert(
    authModule.isDemoAccount("tourist@gmail.com") === false,
    "isDemoAccount() correctly identifies real user as non-demo"
  );
  process.env.NODE_ENV = origNodeEnv;
  process.env.ALLOW_DEMO_AUTH = "true";

  // -------------------------------------------------------------------------
  // Test 8: Production Mode with Demo Auth Config Absent (Rejection)
  // -------------------------------------------------------------------------
  console.log("\n--> Test 8: Production Mode with Demo Auth Config Absent (Rejection)");
  process.env.NODE_ENV = "production";
  delete process.env.ALLOW_DEMO_AUTH;
  assert(
    authModule.isDemoAuthAllowed() === false,
    "isDemoAuthAllowed() returns FALSE in production when ALLOW_DEMO_AUTH is absent"
  );
  process.env.NODE_ENV = origNodeEnv;

  // -------------------------------------------------------------------------
  // Test 9: Development Mode with Explicitly Enabled Demo Auth
  // -------------------------------------------------------------------------
  console.log("\n--> Test 9: Development Mode with Explicitly Enabled Demo Auth");
  process.env.NODE_ENV = "development";
  process.env.ALLOW_DEMO_AUTH = "true";
  assert(
    authModule.isDemoAuthAllowed() === true,
    "isDemoAuthAllowed() returns TRUE in development when ALLOW_DEMO_AUTH=true"
  );

  // In dev with demo auth disabled
  process.env.ALLOW_DEMO_AUTH = "false";
  assert(
    authModule.isDemoAuthAllowed() === false,
    "isDemoAuthAllowed() returns FALSE in development when ALLOW_DEMO_AUTH is false"
  );
  process.env.ALLOW_DEMO_AUTH = "true";

  // -------------------------------------------------------------------------
  // Test 10: Valid Login via API (HTTP Test against live server)
  // -------------------------------------------------------------------------
  console.log("\n--> Test 10: Valid Login via POST /api/auth/login");
  try {
    const loginRes = await fetch(`${BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "user@demo.com", password: "user123" }),
    });

    assert(
      loginRes.status === 200,
      `POST /api/auth/login returns HTTP 200 for valid credentials (got: ${loginRes.status})`
    );

    const loginData = await loginRes.json();
    assert(
      loginData.user && loginData.user.email === "user@demo.com" && loginData.user.role === "USER",
      "Login response returns correct user payload with authentic role"
    );
    assert(
      !loginData.user.password,
      "Login response NEVER exposes user password hash"
    );

    const setCookie = loginRes.headers.get("set-cookie");
    assert(
      setCookie && setCookie.includes("heritage_token=") && setCookie.includes("HttpOnly"),
      "Login sets httpOnly session cookie (heritage_token)"
    );
  } catch (err) {
    assert(false, `Login test failed: ${err.message}`);
  }

  // -------------------------------------------------------------------------
  // Test 11: Valid Logout via API
  // -------------------------------------------------------------------------
  console.log("\n--> Test 11: Valid Logout via POST /api/auth/logout");
  try {
    const logoutRes = await fetch(`${BASE_URL}/api/auth/logout`, {
      method: "POST",
    });

    assert(
      logoutRes.status === 200,
      `POST /api/auth/logout returns HTTP 200 (got: ${logoutRes.status})`
    );

    const setCookie = logoutRes.headers.get("set-cookie");
    assert(
      setCookie && (setCookie.includes("heritage_token=;") || setCookie.includes("Max-Age=0") || setCookie.includes("expires=")),
      "Logout clears httpOnly session cookie with expiration"
    );
  } catch (err) {
    assert(false, `Logout test failed: ${err.message}`);
  }

  // -------------------------------------------------------------------------
  // Test 12: Existing Admin Server-Side Authorization Still Works
  // -------------------------------------------------------------------------
  console.log("\n--> Test 12: Admin Server-Side Authorization Compatibility");
  try {
    // Generate valid admin token using configured secret
    const adminToken = authModule.signToken({
      id: 1,
      email: "admin@demo.com",
      role: "ADMIN",
      name: "System Admin",
    });

    const adminRes = await fetch(`${BASE_URL}/admin`, {
      headers: { Cookie: `heritage_token=${adminToken}` },
      redirect: "manual",
    });

    assert(
      adminRes.status === 200,
      `ADMIN session accesses /admin with HTTP 200 OK (got: ${adminRes.status})`
    );

    const touristToken = authModule.signToken({
      id: 2,
      email: "user@demo.com",
      role: "USER",
      name: "Demo Tourist",
    });

    const touristRes = await fetch(`${BASE_URL}/admin/revenue`, {
      headers: { Cookie: `heritage_token=${touristToken}` },
      redirect: "manual",
    });

    const body = await touristRes.text();
    const redirected = touristRes.headers.get("location") || body.includes("NEXT_REDIRECT");
    assert(
      Boolean(redirected),
      "Tourist session on /admin/revenue is denied and redirected by server-side guard"
    );
  } catch (err) {
    assert(false, `Admin authorization test failed: ${err.message}`);
  }

  // -------------------------------------------------------------------------
  // Test 13: Existing QR Verification Still Works
  // -------------------------------------------------------------------------
  console.log("\n--> Test 13: Existing QR Verification Compatibility");
  try {
    // Check all existing bookings in dev.db
    const existingBookings = await prisma.booking.findMany({
      where: { qrToken: { not: null } },
      select: { bookingCode: true, qrToken: true },
    });

    let verifiedCount = 0;
    for (const b of existingBookings) {
      const decoded = qrModule.verifyQrToken(b.qrToken);
      if (decoded && decoded.bookingCode === b.bookingCode) {
        verifiedCount++;
      }
    }

    assert(
      verifiedCount === existingBookings.length,
      `All ${existingBookings.length} existing database QR tokens verify successfully (verified: ${verifiedCount})`
    );

    // Fresh token generation and verification
    const freshPayload = {
      bookingCode: "HS-NEW-9999",
      siteId: 68,
      slotId: 2423,
      totalTickets: 3,
    };
    const freshQr = qrModule.generateQrToken(freshPayload);
    const decodedFresh = qrModule.verifyQrToken(freshQr);
    assert(
      decodedFresh !== null && decodedFresh.bookingCode === "HS-NEW-9999" && decodedFresh.totalTickets === 3,
      "Fresh QR token generated with hardened generateQrToken() verifies cleanly"
    );
  } catch (err) {
    assert(false, `QR verification test failed: ${err.message}`);
  }

  // -------------------------------------------------------------------------
  // Test 14: Missing Gemini Key Results in Safe AI Fallback
  // -------------------------------------------------------------------------
  console.log("\n--> Test 14: Missing Gemini Key Safe Fallback");
  const origGeminiKey = process.env.GEMINI_API_KEY;
  try {
    delete process.env.GEMINI_API_KEY;
    let geminiErr = null;
    try {
      await geminiModule.callGemini("Tell me about Taj Mahal");
    } catch (e) {
      geminiErr = e;
    }
    assert(
      geminiErr !== null && geminiErr.message.includes("GEMINI_API_KEY is not configured"),
      "callGemini() safely throws informative error when GEMINI_API_KEY is missing without fallback key"
    );

    // Verify chat assistant API fallback behavior
    const chatRes = await fetch(`${BASE_URL}/api/assistant/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: "What are the ticket prices?" }),
    });

    assert(
      chatRes.status === 200,
      `POST /api/assistant/chat returns HTTP 200 with offline fallback (got: ${chatRes.status})`
    );
    const chatData = await chatRes.json();
    assert(
      chatData.reply && chatData.source.includes("ASI"),
      `Chat gracefully served verified ASI fallback: "${chatData.source}"`
    );
  } catch (err) {
    assert(false, `Gemini fallback test failed: ${err.message}`);
  } finally {
    process.env.GEMINI_API_KEY = origGeminiKey;
  }

  // -------------------------------------------------------------------------
  // Test 15: Database Immutability Check
  // -------------------------------------------------------------------------
  console.log("\n--> Test 15: Database Immutability Verification");
  const finalDbSnapshot = await getDatabaseSnapshot();
  console.log("Final Database Record Counts:  ", JSON.stringify(finalDbSnapshot));

  assert(
    initialDbSnapshot.users === finalDbSnapshot.users,
    `Users count unchanged: ${initialDbSnapshot.users} === ${finalDbSnapshot.users}`
  );
  assert(
    initialDbSnapshot.bookings === finalDbSnapshot.bookings,
    `Bookings count unchanged: ${initialDbSnapshot.bookings} === ${finalDbSnapshot.bookings}`
  );
  assert(
    initialDbSnapshot.sites === finalDbSnapshot.sites,
    `Sites count unchanged: ${initialDbSnapshot.sites} === ${finalDbSnapshot.sites}`
  );
  assert(
    initialDbSnapshot.ticketTypes === finalDbSnapshot.ticketTypes,
    `TicketTypes count unchanged: ${initialDbSnapshot.ticketTypes} === ${finalDbSnapshot.ticketTypes}`
  );
  assert(
    initialDbSnapshot.entryLogs === finalDbSnapshot.entryLogs,
    `EntryLogs count unchanged: ${initialDbSnapshot.entryLogs} === ${finalDbSnapshot.entryLogs}`
  );

  await prisma.$disconnect();

  // -------------------------------------------------------------------------
  // Summary
  // -------------------------------------------------------------------------
  console.log("\n==================================================================");
  console.log(` RESULTS: ${passCount} PASSED, ${failCount} FAILED out of ${passCount + failCount} tests`);
  console.log("==================================================================");

  if (failCount > 0) {
    process.exit(1);
  } else {
    process.exit(0);
  }
}

runTestSuite().catch(async (e) => {
  console.error("Test execution failed:", e);
  await prisma.$disconnect();
  process.exit(1);
});
