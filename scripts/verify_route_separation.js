// scripts/verify_route_separation.js
// Verification suite for Route Separation:
// / -> New premium public marketing landing page
// /home -> Original HeritageSmart application homepage

const http = require("http");
const fs = require("fs");
const path = require("path");

console.log("===================================================================");
console.log(" HERITAGESMART: ROUTE SEPARATION & ORIGINAL HOMEPAGE TEST SUITE");
console.log("===================================================================\n");

let passed = 0;
let failed = 0;

function check(testName, condition, details = "") {
  if (condition) {
    console.log(`[PASS] ${testName}`);
    if (details) console.log(`       -> ${details}`);
    passed++;
  } else {
    console.error(`[FAIL] ${testName}`);
    if (details) console.error(`       -> ${details}`);
    failed++;
  }
}

function fetchUrl(urlPath) {
  return new Promise((resolve, reject) => {
    http
      .get(
        {
          hostname: "localhost",
          port: 3000,
          path: urlPath,
          timeout: 8000,
        },
        (res) => {
          let body = "";
          res.on("data", (chunk) => (body += chunk));
          res.on("end", () => resolve({ statusCode: res.statusCode, body }));
        }
      )
      .on("error", reject);
  });
}

async function runTests() {
  try {
    // 1. Static Code Analysis
    const landingPath = path.join(__dirname, "../frontend/src/app/page.js");
    const landingCode = fs.readFileSync(landingPath, "utf-8");

    const appHomePath = path.join(__dirname, "../frontend/src/app/home/page.js");
    const appHomeCode = fs.readFileSync(appHomePath, "utf-8");

    const sidebarPath = path.join(__dirname, "../frontend/src/components/Sidebar.jsx");
    const sidebarCode = fs.readFileSync(sidebarPath, "utf-8");

    const navbarPath = path.join(__dirname, "../frontend/src/components/Navbar.jsx");
    const navbarCode = fs.readFileSync(navbarPath, "utf-8");

    const loginPath = path.join(__dirname, "../frontend/src/app/login/page.js");
    const loginCode = fs.readFileSync(loginPath, "utf-8");

    const authContextPath = path.join(__dirname, "../frontend/src/context/AuthContext.jsx");
    const authContextCode = fs.readFileSync(authContextPath, "utf-8");

    // Case 1: Landing page file integrity
    check(
      "Case 1: Landing page (/): Contains LandingHero and Vita Travel sections",
      landingCode.includes("<LandingHero />") &&
        landingCode.includes("Where Heritage Meets Intelligent Exploration") &&
        landingCode.includes("Curated Heritage Collection"),
      "Landing page renders premium marketing layout"
    );

    // Case 2: Original Application Home file integrity
    check(
      "Case 2: Application Home (/home): Contains HeroSlider and original sections",
      appHomeCode.includes("<HeroSlider slides={heroSlides} />") &&
        appHomeCode.includes("Least Crowded Right Now") &&
        appHomeCode.includes("How Smart Heritage Works"),
      "Restored exact original application homepage"
    );

    // Case 3: Layout & Routing Isolation
    check(
      "Case 3: Sidebar is isolated to application routes and hidden on /",
      sidebarCode.includes('if (pathname === "/") return null;') &&
        sidebarCode.includes('{ label: "Home", href: "/home", icon: Home }'),
      "Sidebar completely suppressed on / and active with /home link"
    );

    check(
      "Case 4: Navbar differentiates / (public header) and /home (operational header)",
      navbarCode.includes('const isPublicLayout = isAuthPage || pathname === "/";') &&
        navbarCode.includes('href="/home"') &&
        navbarCode.includes('if (pathname === "/home") return "Home";'),
      "Navbar renders public header on / and operational header on /home"
    );

    check(
      "Case 5: Login redirects to /home for authenticated users",
      loginCode.includes('router.push("/home");'),
      "Successful authentication lands on /home"
    );

    check(
      "Case 6: Logout redirects to / (public landing page)",
      authContextCode.includes('window.location.href = "/";'),
      "Logout returns user to the public marketing experience"
    );

    // 2. Live HTTP Endpoints Check
    console.log("\n--- Testing Live HTTP Responses ---");

    // Case 7: Fetch / (Landing page)
    const landingRes = await fetchUrl("/");
    check(
      "Case 7.1: GET / returns HTTP 200",
      landingRes.statusCode === 200,
      `HTTP ${landingRes.statusCode}`
    );
    check(
      "Case 7.2: GET / renders marketing content (Discover India’s Heritage)",
      landingRes.body.includes("Discover India") &&
        landingRes.body.includes("Where Heritage Meets Intelligent Exploration"),
      "Marketing landing page successfully served"
    );

    // Case 8: Fetch /home (Application Home)
    const homeRes = await fetchUrl("/home");
    check(
      "Case 8.1: GET /home returns HTTP 200",
      homeRes.statusCode === 200,
      `HTTP ${homeRes.statusCode}`
    );
    check(
      "Case 8.2: GET /home renders original carousel & telemetry ticker",
      homeRes.body.includes("16 Monuments") &&
        homeRes.body.includes("Least Crowded Right Now"),
      "Original application homepage successfully served"
    );

    // Case 9: Confirm content differentiation (They must NEVER be identical)
    check(
      "Case 9: Content of / and /home are distinct and non-identical",
      landingRes.body !== homeRes.body &&
        landingRes.body.includes("Curated Heritage Collection") &&
        !homeRes.body.includes("Curated Heritage Collection") &&
        homeRes.body.includes("Seamless Exploration") &&
        !landingRes.body.includes("Seamless Exploration"),
      "Both pages render unique, non-duplicative structures"
    );

    // Case 10: Existing application routes integrity
    const sitesRes = await fetchUrl("/sites");
    check("Case 10.1: GET /sites returns HTTP 200", sitesRes.statusCode === 200);

    const loginRes = await fetchUrl("/login");
    check("Case 10.2: GET /login returns HTTP 200", loginRes.statusCode === 200);

    const plannerRes = await fetchUrl("/planner");
    check("Case 10.3: GET /planner returns HTTP 200", plannerRes.statusCode === 200);

    const crowdRes = await fetchUrl("/live-crowd");
    check("Case 10.4: GET /live-crowd returns HTTP 200", crowdRes.statusCode === 200);

    console.log("\n===================================================================");
    console.log(` SUMMARY: ${passed} PASSED, ${failed} FAILED`);
    console.log("===================================================================");
    process.exit(failed > 0 ? 1 : 0);
  } catch (err) {
    console.error("Test execution error:", err);
    process.exit(1);
  }
}

runTests();
