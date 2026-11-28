// app/api/entry/route.js
// REST Endpoint: Physical gate scan / turnstile sensor endpoint
// Allows automated hardware or manual testing tools to post real-time ENTRY and EXIT events

import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { recordGateScan } from "@/lib/liveSimulator";
import { evaluateOperatingState } from "@/lib/siteOperatingService";

export async function POST(request) {
  try {
    // 1. Authorization: Require authenticated staff session (VOLUNTEER / ADMIN) or valid hardware turnstile API key
    const currentUser = getCurrentUser();
    const apiKey = request.headers.get("x-turnstile-key") || request.headers.get("x-api-key");
    const validKey = process.env.TURNSTILE_API_KEY || process.env.ADMIN_SECRET || "heritagesmart-turnstile-secure-token";

    const isAuthorizedHardware = Boolean(apiKey && apiKey === validKey);
    const isAuthorizedStaff = Boolean(currentUser && (currentUser.role === "VOLUNTEER" || currentUser.role === "ADMIN"));

    if (!isAuthorizedHardware && !isAuthorizedStaff) {
      return NextResponse.json(
        { error: "Unauthorized. Valid turnstile hardware key or staff authentication required." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { siteId, type, testClock, allowOverride } = body;

    if (!siteId || !type) {
      return NextResponse.json(
        { error: "siteId and type (ENTRY or EXIT) are required." },
        { status: 400 }
      );
    }

    const upperType = type.toUpperCase();

    // Check Operating State for hardware ENTRY events
    if (upperType === "ENTRY" && !allowOverride) {
      const opState = evaluateOperatingState(siteId, { testClock });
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

    const log = await recordGateScan({ siteId, type: upperType });

    return NextResponse.json({
      message: "Gate scan successfully recorded",
      log,
    });
  } catch (error) {
    console.error("POST /api/entry Error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to record gate scan." },
      { status: 500 }
    );
  }
}
