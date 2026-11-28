// app/api/admin/clearance/route.js
// REST Endpoint: Post-Closing Visitor Clearance & Operational Controls
// Allows authorized gate marshals (VOLUNTEER) and system administrators (ADMIN) to:
// 1. Inspect current operating state, outstanding visitor balance, and ledger reconciliation
// 2. Confirm final site clearance (marking site verified 0 visitors)
// 3. Record emergency or temporary administrative closures
// 4. Reopen temporarily closed sites

import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import {
  evaluateOperatingState,
  calculateOccupancyLedger,
  confirmStaffClearance,
  setTemporaryClosure,
  getTemporaryClosure,
  getStaffClearance,
  getKolkataTime,
} from "@/lib/siteOperatingService";
import { getCrowdState } from "@/lib/crowdDataService";

export async function GET(request) {
  try {
    // 1. Authorization: Only ADMIN and VOLUNTEER roles may inspect operational clearance data
    const currentUser = getCurrentUser();
    if (!currentUser || (currentUser.role !== "ADMIN" && currentUser.role !== "VOLUNTEER")) {
      return NextResponse.json(
        { error: "Unauthorized. Staff or Admin privileges required." },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const siteIdParam = searchParams.get("siteId");
    const testClock = searchParams.get("testClock");

    if (!siteIdParam) {
      return NextResponse.json(
        { error: "siteId parameter is required." },
        { status: 400 }
      );
    }

    const crowdState = await getCrowdState(siteIdParam, { testClock });
    if (!crowdState) {
      return NextResponse.json(
        { error: "Destination not found." },
        { status: 404 }
      );
    }

    const ledger = await calculateOccupancyLedger(crowdState.id, { testClock });
    const tempClosure = getTemporaryClosure(crowdState.id);
    const clearance = getStaffClearance(crowdState.id, ledger.date);

    return NextResponse.json({
      success: true,
      siteId: crowdState.id,
      siteName: crowdState.name,
      operatingState: crowdState.operatingState,
      operatingStatusMessage: crowdState.operatingStatusMessage,
      isAdmissionsOpen: crowdState.isAdmissionsOpen,
      currentVisitors: crowdState.currentVisitors,
      capacity: crowdState.maxCapacity,
      occupancyPercentage: crowdState.occupancyPercent,
      schedule: {
        openingTime: crowdState.openingTime,
        closingTime: crowdState.closingTime,
        admissionCutoffTime: crowdState.admissionCutoffTime,
      },
      ledger: {
        verifiedEntries: ledger.verifiedEntries,
        verifiedExits: ledger.verifiedExits,
        rawVerifiedInside: ledger.rawVerifiedInside,
        verifiedInside: ledger.verifiedInside,
        hasClearanceConfirmed: ledger.hasClearanceConfirmed,
      },
      temporaryClosure: tempClosure,
      staffClearance: clearance,
    });
  } catch (error) {
    console.error("GET /api/admin/clearance Error:", error);
    return NextResponse.json(
      { error: "Failed to retrieve clearance status." },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const currentUser = getCurrentUser();

    // 1. Authorization: Only VOLUNTEER or ADMIN permitted
    if (!currentUser || (currentUser.role !== "ADMIN" && currentUser.role !== "VOLUNTEER")) {
      return NextResponse.json(
        { error: "Access denied. Gate staff or administrator authorization required." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const {
      siteId,
      action = "CLEARANCE_CONFIRMED",
      notes = "",
      reason = "",
      testClock = null,
    } = body;

    const numericSiteId = parseInt(siteId || currentUser.assignedSiteId, 10);
    if (!numericSiteId || isNaN(numericSiteId)) {
      return NextResponse.json(
        { error: "Valid siteId is required." },
        { status: 400 }
      );
    }

    // Site Match Check for Volunteers (Admins can manage any site)
    if (currentUser.role === "VOLUNTEER" && currentUser.assignedSiteId && currentUser.assignedSiteId !== numericSiteId) {
      return NextResponse.json(
        { error: "You are only authorized to manage your assigned destination." },
        { status: 403 }
      );
    }

    // 2. Execute Action
    let result = null;

    if (action === "CLEARANCE_CONFIRMED") {
      result = await confirmStaffClearance({
        siteId: numericSiteId,
        userId: currentUser.id,
        userName: currentUser.name,
        userRole: currentUser.role,
        notes: notes || "Final post-closing physical visitor sweep completed. Site is clear.",
        testClock,
      });
    } else if (action === "TEMPORARY_CLOSURE") {
      setTemporaryClosure({
        siteId: numericSiteId,
        isClosed: true,
        reason: reason || notes || "Administrative maintenance closure.",
        author: currentUser.name || `User #${currentUser.id}`,
      });
      result = { action: "TEMPORARY_CLOSURE", siteId: numericSiteId, isClosed: true };
    } else if (action === "REOPEN") {
      setTemporaryClosure({
        siteId: numericSiteId,
        isClosed: false,
        author: currentUser.name || `User #${currentUser.id}`,
      });
      result = { action: "REOPEN", siteId: numericSiteId, isClosed: false };
    } else {
      return NextResponse.json(
        { error: `Unknown clearance action: ${action}` },
        { status: 400 }
      );
    }

    // 3. Return updated authoritative crowd state
    const updatedState = await getCrowdState(numericSiteId, { testClock });

    return NextResponse.json({
      success: true,
      action,
      result,
      operatingState: updatedState.operatingState,
      operatingStatusMessage: updatedState.operatingStatusMessage,
      currentVisitors: updatedState.currentVisitors,
      occupancyPercentage: updatedState.occupancyPercent,
    });
  } catch (error) {
    console.error("POST /api/admin/clearance Error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to execute clearance action." },
      { status: 500 }
    );
  }
}
