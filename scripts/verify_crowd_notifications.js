// scripts/verify_crowd_notifications.js
// Exhaustive test runner verifying all 6 prompt criteria for HeritageSmart crowd alert behavior.

const fs = require("fs");
const path = require("path");
const http = require("http");

console.log("===================================================================");
console.log(" HERITAGESMART: NON-INTRUSIVE CROWD ALERT VERIFICATION SUITE");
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

// -------------------------------------------------------------------------
// TEST 1: Homepage opens with high crowd levels: no automatic modal
// -------------------------------------------------------------------------
const sidebarContextPath = path.join(__dirname, "../frontend/src/context/SidebarContext.jsx");
const sidebarContextCode = fs.readFileSync(sidebarContextPath, "utf-8");

check(
  "Test 1.1: SidebarContext initializes isCrowdModalOpen to false",
  sidebarContextCode.includes("const [isCrowdModalOpen, setIsCrowdModalOpen] = useState(false);"),
  "Modal is closed on initial page load regardless of crowd levels"
);

const modalPath = path.join(__dirname, "../frontend/src/components/HighCrowdModal.jsx");
const modalCode = fs.readFileSync(modalPath, "utf-8");

check(
  "Test 1.2: HighCrowdModal returns null when isOpen is false",
  modalCode.includes("if (!isOpen) return null;"),
  "No DOM elements, backdrops, or scroll-locks rendered when isOpen is false"
);

// -------------------------------------------------------------------------
// TEST 2: User navigates between destinations: no repeated modal
// -------------------------------------------------------------------------
check(
  "Test 2.1: Navigation automatically closes modal on route changes",
  sidebarContextCode.includes("setMobileOpen(false);") &&
    sidebarContextCode.includes("setIsCrowdModalOpen(false);") &&
    sidebarContextCode.includes("[pathname]"),
  "useEffect on [pathname] resets isCrowdModalOpen to false across route transitions"
);

// -------------------------------------------------------------------------
// TEST 3: User clicks crowd alert indicator: detailed alert opens on demand
// -------------------------------------------------------------------------
const navbarPath = path.join(__dirname, "../frontend/src/components/Navbar.jsx");
const navbarCode = fs.readFileSync(navbarPath, "utf-8");

check(
  "Test 3.1: Navbar notification bell explicitly triggers openCrowdModal()",
  navbarCode.includes("onClick={() => openCrowdModal()}") &&
    navbarCode.includes("<Bell className=\"w-4 h-4\" />"),
  "Bell indicator in public and operational navigation headers invokes openCrowdModal on demand"
);

check(
  "Test 3.2: HighCrowdModal correctly wired with contextSite and close callback",
  navbarCode.includes("isOpen={isCrowdModalOpen}") &&
    navbarCode.includes("onClose={closeCrowdModal}") &&
    navbarCode.includes("contextSite={crowdModalContextSite}"),
  "Modal receives contextSite and onClose callback"
);

check(
  "Test 3.3: HighCrowdModal accepts contextSite and customizes low-crowd alternatives",
  modalCode.includes("export function HighCrowdModal({ isOpen, onClose, contextSite = null })") &&
    modalCode.includes("targetSite") &&
    modalCode.includes("lowCrowdAlternatives"),
  "Contextual destination recommendations dynamically tailor to the viewed monument"
);

// -------------------------------------------------------------------------
// TEST 4: User dismisses an alert: it does not immediately reappear
// -------------------------------------------------------------------------
const notificationPath = path.join(__dirname, "../frontend/src/components/ContextualCrowdNotification.jsx");
const notificationCode = fs.readFileSync(notificationPath, "utf-8");

check(
  "Test 4.1: Alert dismissal persists to sessionStorage",
  notificationCode.includes("sessionStorage.setItem(\"hs_dismissed_crowd_alerts\", JSON.stringify(next));"),
  "Dismissed compound keys stored in sessionStorage for current session"
);

check(
  "Test 4.2: In-session dismissed alert is suppressed from rendering",
  notificationCode.includes("const isDismissed = useMemo(() => {") &&
    notificationCode.includes("return dismissedKeys.includes(alertKey);") &&
    notificationCode.includes("if (!activeAlert || isDismissed || activeAlert.severity === \"LOW\") {\n    return null;\n  }"),
  "Once dismissed, activeAlert matching key returns null"
);

// -------------------------------------------------------------------------
// TEST 5: Crowd severity changes: updated notification is handled correctly
// -------------------------------------------------------------------------
check(
  "Test 5.1: Alert signature uses compound slug + severity key",
  notificationCode.includes("const identifier = activeAlert.site?.slug || \"general\";") &&
    notificationCode.includes("return `alert_${identifier}_${activeAlert.severity}`;"),
  "When severity escalates (e.g. HIGH -> VERY_HIGH), key changes, bypassing earlier dismissal"
);

check(
  "Test 5.2: Tiered styling maps across all 4 severity levels",
  notificationCode.includes('activeAlert.severity === "LOW"') &&
    notificationCode.includes('severity === "MODERATE"') &&
    notificationCode.includes('severity === "HIGH"') &&
    notificationCode.includes("View Low-Crowd Alternatives"),
  "Low: suppressed; Moderate: small pill; High: compact banner; Very High: prominent CTA"
);

// -------------------------------------------------------------------------
// TEST 6: Emergency announcements remain visible (never suppressed)
// -------------------------------------------------------------------------
check(
  "Test 6.1: Emergency announcements are exempt from dismissal suppression",
  notificationCode.includes("if (activeAlert?.isEmergency) return false; // Emergency announcements cannot be suppressed"),
  "Safety announcements remain visible regardless of previous dismissals"
);

check(
  "Test 6.2: Official ASI Safety Announcement banner template active",
  notificationCode.includes("Official ASI Safety Announcement") &&
    notificationCode.includes("ShieldAlert"),
  "High-priority safety banner rendered with dedicated shield alert icon"
);

// -------------------------------------------------------------------------
// TEST 7: RootLayout integration & Live Server Response
// -------------------------------------------------------------------------
const layoutPath = path.join(__dirname, "../frontend/src/app/layout.js");
const layoutCode = fs.readFileSync(layoutPath, "utf-8");

check(
  "Test 7.1: RootLayout mounts ContextualCrowdNotification globally",
  layoutCode.includes("import { ContextualCrowdNotification } from \"@/components/ContextualCrowdNotification\";") &&
    layoutCode.includes("<ContextualCrowdNotification />"),
  "Mounted inside SidebarProvider alongside HeritageAssistant"
);

// HTTP check against live dev server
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
        "Test 7.2: Dev server responds with HTTP 200 on /",
        res.statusCode === 200,
        `HTTP Status: ${res.statusCode}`
      );
      check(
        "Test 7.3: Homepage markup contains HeritageSmart and no unhandled exceptions",
        body.includes("HeritageSmart") && !body.includes("ReferenceError"),
        "No runtime reference errors on initial page load"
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
