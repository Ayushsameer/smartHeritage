// backend/tests/test_p0_admin_auth.js
// Priority 0.3 Verification Suite: Admin Server-Side Authorization
// Validates cryptographic token checking, role enforcement, redirect behavior,
// and zero-leak guarantees across all 5 Server Components.

const jwt = require("jsonwebtoken");
const fs = require("fs");
const path = require("path");
const { PrismaClient } = require("@prisma/client");

const BASE_URL = process.env.TEST_APP_URL || "http://localhost:3005";
const JWT_SECRET = process.env.JWT_SECRET || "heritage_smart_super_secret_jwt_key_2026";
const TOKEN_NAME = "heritage_token";

const prisma = new PrismaClient();

const ADMIN_PAGES = [
  {
    path: "/admin",
    name: "Admin Dashboard",
    targetRedirect: "/admin",
    marker: "Recent Visitor Reservations",
  },
  {
    path: "/admin/bookings",
    name: "Master Bookings",
    targetRedirect: "/admin/bookings",
    marker: "Master Reservations Directory",
  },
  {
    path: "/admin/revenue",
    name: "Revenue Analytics",
    targetRedirect: "/admin/revenue",
    marker: "Gross Revenue",
  },
  {
    path: "/admin/users",
    name: "User Directory",
    targetRedirect: "/admin/users",
    marker: "Registered Users",
  },
  {
    path: "/admin/tickets",
    name: "Tariff Management",
    targetRedirect: "/admin/tickets",
    marker: "Tariff Management",
  },
];

// Token generators
function sign(payload, options = {}) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "1h", ...options });
}

const adminToken = sign({ id: 1, email: "admin@demo.com", role: "ADMIN", name: "System Admin" });
const touristToken = sign({ id: 2, email: "user@demo.com", role: "USER", name: "Demo User" });
const volunteerToken = sign({ id: 3, email: "volunteer.taj@demo.com", role: "VOLUNTEER", name: "Taj Marshal" });
const expiredToken = sign({ id: 1, email: "admin@demo.com", role: "ADMIN", name: "Expired Admin" }, { expiresIn: "-10s" });
const tamperedToken = adminToken.slice(0, -6) + "XXXXXX";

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

/**
 * Extracts redirect target from either HTTP headers (Location, x-nextjs-redirect)
 * or the Server Component NEXT_REDIRECT digest embedded in streaming SSR / RSC payloads.
 */
function extractRedirect(res, body) {
  const locHeader = res.headers.get("location");
  if (locHeader) return locHeader;

  const xRedirect = res.headers.get("x-nextjs-redirect");
  if (xRedirect) return xRedirect;

  const match = body.match(/NEXT_REDIRECT;[^;]*;([^;]+);/);
  if (match) return match[1];

  return null;
}

/**
 * Validates that no protected page content or database records leaked into the response.
 */
function checkDataLeak(body, page) {
  if (page.marker && body.includes(page.marker)) {
    return `Page marker [${page.marker}] leaked in response body`;
  }

  const sensitivePatterns = [
    /"bookingCode":\s*"BK-/i,
    /"totalAmount":\s*\d+/i,
    /Total Verified Collections/i,
    /Audit tourist ticket reservations/i,
    /Yield Breakdown by Destination/i,
  ];

  for (const pat of sensitivePatterns) {
    if (pat.test(body)) {
      return `Pattern ${pat} leaked in response body`;
    }
  }

  return null;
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

async function runTests() {
  console.log("==================================================================");
  console.log(" HeritageSmart P0.3 Test Suite: Admin Server-Side Authorization");
  console.log(` Target Server: ${BASE_URL}`);
  console.log("==================================================================\n");

  const initialDbSnapshot = await getDatabaseSnapshot();
  console.log("Initial Database Record Counts:", JSON.stringify(initialDbSnapshot));

  // -------------------------------------------------------------------------
  // Test Category 1: Unauthenticated Requests (No Cookie)
  // -------------------------------------------------------------------------
  console.log("\n--> Category 1: Unauthenticated Requests (No Cookie)");
  for (const page of ADMIN_PAGES) {
    try {
      const res = await fetch(`${BASE_URL}${page.path}`, {
        redirect: "manual",
      });

      const body = await res.text();
      const redirectTarget = extractRedirect(res, body);

      assert(
        redirectTarget !== null,
        `${page.name} (${page.path}) unauthenticated triggers redirect`
      );

      assert(
        redirectTarget && redirectTarget.includes("/login") && redirectTarget.includes(encodeURIComponent(page.targetRedirect)),
        `${page.name} redirects to /login?redirect=${encodeURIComponent(page.targetRedirect)} (got: ${redirectTarget})`
      );

      const leak = checkDataLeak(body, page);
      assert(!leak, `${page.name} response contains ZERO leaked data (${leak || "none"})`);
    } catch (err) {
      assert(false, `${page.name} unauthenticated request failed with error: ${err.message}`);
    }
  }

  // -------------------------------------------------------------------------
  // Test Category 2: React Server Component (RSC) Requests Without Auth
  // -------------------------------------------------------------------------
  console.log("\n--> Category 2: RSC Requests (React Server Component Stream) Without Auth");
  for (const page of ADMIN_PAGES) {
    try {
      const res = await fetch(`${BASE_URL}${page.path}?_rsc=1`, {
        headers: { RSC: "1" },
        redirect: "manual",
      });

      const body = await res.text();
      const redirectTarget = extractRedirect(res, body);

      assert(
        redirectTarget !== null,
        `${page.name} RSC unauthenticated triggers redirect (target: ${redirectTarget})`
      );

      const leak = checkDataLeak(body, page);
      assert(!leak, `${page.name} RSC flight payload contains ZERO leaked records (${leak || "none"})`);
    } catch (err) {
      assert(false, `${page.name} RSC unauthenticated request failed: ${err.message}`);
    }
  }

  // -------------------------------------------------------------------------
  // Test Category 3: Tourist Authenticated Session (role: USER)
  // -------------------------------------------------------------------------
  console.log("\n--> Category 3: Tourist Authenticated Session (role: USER)");
  for (const page of ADMIN_PAGES) {
    try {
      const res = await fetch(`${BASE_URL}${page.path}`, {
        headers: {
          Cookie: `${TOKEN_NAME}=${touristToken}`,
        },
        redirect: "manual",
      });

      const body = await res.text();
      const redirectTarget = extractRedirect(res, body);

      assert(
        redirectTarget !== null,
        `${page.name} denies tourist session with redirect`
      );

      assert(
        redirectTarget && redirectTarget.includes("/login") && redirectTarget.includes("unauthorized"),
        `${page.name} redirects tourist to /login?error=unauthorized (got: ${redirectTarget})`
      );

      const leak = checkDataLeak(body, page);
      assert(!leak, `${page.name} tourist response contains ZERO leaked data (${leak || "none"})`);
    } catch (err) {
      assert(false, `${page.name} tourist request failed: ${err.message}`);
    }
  }

  // -------------------------------------------------------------------------
  // Test Category 4: Volunteer Authenticated Session (role: VOLUNTEER)
  // -------------------------------------------------------------------------
  console.log("\n--> Category 4: Volunteer Authenticated Session (role: VOLUNTEER)");
  for (const page of ADMIN_PAGES) {
    try {
      const res = await fetch(`${BASE_URL}${page.path}`, {
        headers: {
          Cookie: `${TOKEN_NAME}=${volunteerToken}`,
        },
        redirect: "manual",
      });

      const body = await res.text();
      const redirectTarget = extractRedirect(res, body);

      assert(
        redirectTarget !== null,
        `${page.name} denies volunteer session with redirect`
      );

      assert(
        redirectTarget && redirectTarget.includes("/login") && redirectTarget.includes("unauthorized"),
        `${page.name} redirects volunteer to /login?error=unauthorized (got: ${redirectTarget})`
      );

      const leak = checkDataLeak(body, page);
      assert(!leak, `${page.name} volunteer response contains ZERO leaked data (${leak || "none"})`);
    } catch (err) {
      assert(false, `${page.name} volunteer request failed: ${err.message}`);
    }
  }

  // -------------------------------------------------------------------------
  // Test Category 5: Tampered / Cryptographically Invalid JWT Signature
  // -------------------------------------------------------------------------
  console.log("\n--> Category 5: Tampered / Cryptographically Invalid JWT Signature");
  for (const page of ADMIN_PAGES) {
    try {
      const res = await fetch(`${BASE_URL}${page.path}`, {
        headers: {
          Cookie: `${TOKEN_NAME}=${tamperedToken}`,
        },
        redirect: "manual",
      });

      const body = await res.text();
      const redirectTarget = extractRedirect(res, body);

      assert(
        redirectTarget !== null,
        `${page.name} rejects tampered JWT with redirect`
      );

      assert(
        redirectTarget && redirectTarget.includes("/login"),
        `${page.name} redirects tampered JWT to /login (got: ${redirectTarget})`
      );

      const leak = checkDataLeak(body, page);
      assert(!leak, `${page.name} tampered JWT response contains ZERO leaked data (${leak || "none"})`);
    } catch (err) {
      assert(false, `${page.name} tampered JWT test failed: ${err.message}`);
    }
  }

  // -------------------------------------------------------------------------
  // Test Category 6: Expired JWT Token
  // -------------------------------------------------------------------------
  console.log("\n--> Category 6: Expired JWT Token");
  for (const page of ADMIN_PAGES) {
    try {
      const res = await fetch(`${BASE_URL}${page.path}`, {
        headers: {
          Cookie: `${TOKEN_NAME}=${expiredToken}`,
        },
        redirect: "manual",
      });

      const body = await res.text();
      const redirectTarget = extractRedirect(res, body);

      assert(
        redirectTarget !== null,
        `${page.name} rejects expired JWT with redirect`
      );

      assert(
        redirectTarget && redirectTarget.includes("/login"),
        `${page.name} redirects expired JWT to /login (got: ${redirectTarget})`
      );

      const leak = checkDataLeak(body, page);
      assert(!leak, `${page.name} expired JWT response contains ZERO leaked data (${leak || "none"})`);
    } catch (err) {
      assert(false, `${page.name} expired JWT test failed: ${err.message}`);
    }
  }

  // -------------------------------------------------------------------------
  // Test Category 7: Legitimate Admin Session (role: ADMIN)
  // -------------------------------------------------------------------------
  console.log("\n--> Category 7: Legitimate Admin Session (role: ADMIN)");
  for (const page of ADMIN_PAGES) {
    try {
      const res = await fetch(`${BASE_URL}${page.path}`, {
        headers: {
          Cookie: `${TOKEN_NAME}=${adminToken}`,
        },
        redirect: "manual",
      });

      assert(
        res.status === 200,
        `${page.name} (${page.path}) grants access to ADMIN with HTTP 200 OK (got: ${res.status})`
      );

      const body = await res.text();
      const redirectTarget = extractRedirect(res, body);
      assert(
        redirectTarget === null,
        `${page.name} does NOT redirect authenticated ADMIN session`
      );

      assert(
        body.includes(page.marker),
        `${page.name} renders protected page content (marker: [${page.marker}])`
      );
    } catch (err) {
      assert(false, `${page.name} admin request failed: ${err.message}`);
    }
  }

  // -------------------------------------------------------------------------
  // Test Category 8: Execution Order Static Verification
  // -------------------------------------------------------------------------
  console.log("\n--> Category 8: Execution Order Static Verification");
  const pageFiles = [
    { file: "frontend/src/app/admin/bookings/page.js", pathArg: "/admin/bookings" },
    { file: "frontend/src/app/admin/revenue/page.js", pathArg: "/admin/revenue" },
    { file: "frontend/src/app/admin/users/page.js", pathArg: "/admin/users" },
    { file: "frontend/src/app/admin/tickets/page.js", pathArg: "/admin/tickets" },
    { file: "frontend/src/app/admin/page.js", pathArg: "/admin" },
  ];

  for (const item of pageFiles) {
    const content = fs.readFileSync(item.file, "utf8");
    const funcMatch = content.match(/export\s+default\s+async\s+function\s+([A-Za-z0-9_]+)\s*\([^)]*\)\s*\{([^}]*)/);

    assert(
      funcMatch !== null,
      `${item.file} contains export default async function`
    );

    if (funcMatch) {
      const funcBody = funcMatch[2].trim();
      const firstLine = funcBody.split("\n")[0].trim();
      assert(
        firstLine.includes("requireAdminSession"),
        `${item.file} has requireAdminSession as the FIRST statement inside component body`
      );
      assert(
        firstLine.includes(`"${item.pathArg}"`) || firstLine.includes(`'${item.pathArg}'`),
        `${item.file} passes correct redirectPath "${item.pathArg}" to requireAdminSession`
      );
    }
  }

  // -------------------------------------------------------------------------
  // Test Category 9: Database Immutability Verification
  // -------------------------------------------------------------------------
  console.log("\n--> Category 9: Database Immutability Verification");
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
  // Final Summary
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

runTests().catch(async (e) => {
  console.error("Test execution failed:", e);
  await prisma.$disconnect();
  process.exit(1);
});
