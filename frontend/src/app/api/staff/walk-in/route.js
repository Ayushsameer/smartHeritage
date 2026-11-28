// app/api/staff/walk-in/route.js
// Gate Marshal Quick Walk-In & Exit Adjustment Endpoint
// Records real-time walk-ins (no online ticket) and visitor exits

import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { evaluateOperatingState } from "@/lib/siteOperatingService";
import { getDestinationById } from "@/lib/destinationService";
import { createManyEntryLogs } from "@/lib/crowdService";

export async function POST(request) {
  try {
    const currentUser = getCurrentUser();
    if (!currentUser || (currentUser.role !== "VOLUNTEER" && currentUser.role !== "ADMIN")) {
      return NextResponse.json(
        { error: "Access denied. Volunteer or Admin authorization required." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { siteId, type, count = 1, gate, testClock, allowOverride } = body;

    const numericSiteId = parseInt(siteId || currentUser.assignedSiteId, 10);
    const upperType = type?.toUpperCase();

    if (!numericSiteId || !["ENTRY", "EXIT"].includes(upperType)) {
      return NextResponse.json(
        { error: "Valid siteId and type (ENTRY or EXIT) are required." },
        { status: 400 }
      );
    }

    // Site lookup for schedule verification via MongoDB Destination Service
    const site = await getDestinationById(numericSiteId);
    if (!site) {
      return NextResponse.json({ error: "Site not found" }, { status: 404 });
    }

    // Operating Hours & Admission Enforcement for ENTRY events
    if (upperType === "ENTRY" && !allowOverride) {
      const opState = evaluateOperatingState(site, { testClock });
      if (!opState.allowNewAdmissions) {
        return NextResponse.json(
          {
            error: `Admissions closed: ${opState.message}`,
            operatingState: opState.state,
            allowNewAdmissions: false,
          },
          { status: 400 }
        );
      }
    }

    const gateName = gate || currentUser.assignedGate || "Main Turnstile";
    const quantity = Math.max(1, Math.min(50, parseInt(count, 10) || 1));

    const records = [];
    const now = testClock ? new Date(testClock) : new Date();
    for (let i = 0; i < quantity; i++) {
      records.push({
        siteId: numericSiteId,
        type: upperType,
        source: "WALK_IN",
        gate: gateName,
        timestamp: now,
      });
    }

    await createManyEntryLogs(records);

    return NextResponse.json({
      message: `Successfully recorded ${quantity} ${upperType} event(s) at ${gateName}.`,
      count: quantity,
      type: upperType,
      gate: gateName,
    });
  } catch (error) {
    console.error("POST /api/staff/walk-in Error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to record gate event." },
      { status: 500 }
    );
  }
}
