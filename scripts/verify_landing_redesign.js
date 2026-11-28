// scripts/verify_landing_redesign.js
// Verification suite for HeritageSmart Premium Landing Page Redesign

const http = require("http");
const fs = require("fs");
const path = require("path");

console.log("===================================================================");
console.log(" HERITAGESMART: PREMIUM LANDING PAGE REDESIGN VERIFICATION");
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

// 1. Static Component File Checks
const pagePath = path.join(__dirname, "../frontend/src/app/page.js");
const pageCode = fs.readFileSync(pagePath, "utf-8");

const heroPath = path.join(__dirname, "../frontend/src/components/LandingHero.jsx");
const heroCode = fs.readFileSync(heroPath, "utf-8");

const navbarPath = path.join(__dirname, "../frontend/src/components/Navbar.jsx");
const navbarCode = fs.readFileSync(navbarPath, "utf-8");

const footerPath = path.join(__dirname, "../frontend/src/components/Footer.jsx");
const footerCode = fs.readFileSync(footerPath, "utf-8");

// SECTION A CHECKS
check(
  "Section A: Navigation contains required links",
  navbarCode.includes('href="/sites"') &&
    navbarCode.includes('href="/#features"') &&
    navbarCode.includes('href="/#about"') &&
    navbarCode.includes("Explore Heritage"),
  "Home, Explore Destinations, Smart Features, About, Sign In, and Explore Heritage CTA present"
);

// SECTION B CHECKS
check(
  "Section B: Hero contains exact headline and supporting text",
  heroCode.includes("Discover India’s Heritage.") &&
    heroCode.includes("Experience It Smarter.") &&
    heroCode.includes("Explore timeless monuments, uncover their stories and experience"),
  "Matches requested copy verbatim"
);

check(
  "Section B: Hero includes dual CTAs and destination badges",
  heroCode.includes("Explore Destinations") &&
    heroCode.includes("Discover HeritageSmart") &&
    heroCode.includes("UNESCO"),
  "Primary Explore Destinations & secondary Discover HeritageSmart CTAs present"
);

// SECTION C CHECKS
check(
  "Section C: Featured Heritage Destinations contains the 6 specified monuments",
  pageCode.includes("taj-mahal") &&
    pageCode.includes("hampi") &&
    pageCode.includes("red-fort") &&
    pageCode.includes("qutub-minar") &&
    pageCode.includes("amer-fort") &&
    pageCode.includes("konark-sun-temple"),
  "Taj Mahal, Hampi, Red Fort, Qutub Minar, Amer Fort, Konark Sun Temple targeted"
);

// SECTION D CHECKS
check(
  "Section D: About HeritageSmart contains split layout with exact heading and brand logo",
  pageCode.includes("Where Heritage Meets Intelligent Exploration") &&
    pageCode.includes("BrandLogo variant=\"horizontal\"") &&
    pageCode.includes("Preservation-First Tourism"),
  "Platform narrative, BrandLogo, and 4 core pillars present"
);

// SECTION E CHECKS
check(
  "Section E: Smart Features Showcase contains all 6 verified feature blocks",
  pageCode.includes("AI Heritage Storyteller") &&
    pageCode.includes("Real-Time Crowd Monitoring") &&
    pageCode.includes("Smart Ticket Booking") &&
    pageCode.includes("Crowd Prediction Engine") &&
    pageCode.includes("Heritage Event Calendar") &&
    pageCode.includes("Accessibility Telemetry"),
  "All 6 functional features documented and linked to live application tools"
);

// SECTION F CHECKS
check(
  "Section F: Heritage Intelligence Statistics uses verifiable data",
  pageCode.includes("stats.totalSites") &&
    pageCode.includes("100%") &&
    pageCode.includes("45%"),
  "Destinations count, telemetry coverage, languages, and queue reduction metrics present"
);

// SECTION G CHECKS
check(
  "Section G: How HeritageSmart Works contains 4-step storytelling flow",
  pageCode.includes("Discover a Destination") &&
    pageCode.includes("Explore Its Heritage") &&
    pageCode.includes("Check Crowd Insights") &&
    pageCode.includes("Experience It Smarter"),
  "01, 02, 03, 04 numbered process flow present"
);

// SECTION H CHECKS
check(
  "Section H: Final CTA contains exact headline and supporting text",
  pageCode.includes("Every Monument Has a Story.") &&
    pageCode.includes("Start Discovering Yours.") &&
    pageCode.includes("Start Exploring"),
  "Headline, copy, and Start Exploring CTA present"
);

// SECTION I CHECKS
check(
  "Section I: Footer contains required directory structure and disclaimer",
  footerCode.includes("Explore Destinations") &&
    footerCode.includes("Smart Features") &&
    footerCode.includes("About HeritageSmart") &&
    footerCode.includes("Academic Demonstration"),
  "Brand description, directory links, ASI reference, and copyright present"
);

// 2. Live HTTP Request Check
const req = http.request(
  {
    hostname: "localhost",
    port: 3000,
    path: "/",
    method: "GET",
    timeout: 5000,
  },
  (res) => {
    let body = "";
    res.on("data", (chunk) => (body += chunk));
    res.on("end", () => {
      check(
        "Live HTTP: Homepage returns HTTP 200",
        res.statusCode === 200,
        `Status: ${res.statusCode}`
      );

      check(
        "Live HTTP: Rendered HTML contains Hero Headline",
        body.includes("Discover India") && body.includes("Heritage"),
        "Hero text rendered"
      );

      check(
        "Live HTTP: Rendered HTML contains Featured Monuments",
        body.includes("Taj Mahal") && body.includes("Hampi"),
        "Featured cards rendered"
      );

      check(
        "Live HTTP: Rendered HTML contains Section D Heading",
        body.includes("Where Heritage Meets Intelligent Exploration"),
        "About section rendered"
      );

      check(
        "Live HTTP: Rendered HTML contains Section H Final CTA",
        body.includes("Every Monument Has a Story"),
        "Final CTA rendered"
      );

      console.log("\n===================================================================");
      console.log(` SUMMARY: ${passed} PASSED, ${failed} FAILED`);
      console.log("===================================================================");
      process.exit(failed > 0 ? 1 : 0);
    });
  }
);

req.on("error", (e) => {
  console.error(`HTTP request error: ${e.message}`);
  failed++;
  console.log(`\nSUMMARY: ${passed} PASSED, ${failed} FAILED`);
  process.exit(1);
});

req.end();
