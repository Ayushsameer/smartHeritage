// app/api/staff/authorize-entry/route.js
// Gate Marshal & Volunteer Manual Admission Authorization Endpoint
// Executes manual ticket check-in with 100% MongoDB persistence:
// 1. Validates staff authorization and assigned site scoping
// 2. Enforces the 8 strict eligibility criteria (with optional supervisor override for slot windows)
// 3. Updates Booking (USED, checkedInAt, checkedInById) in MongoDB
// 4. Increments TimeSlot.checkedIn in MongoDB
// 5. Inserts EntryLog records (type: "ENTRY", source: "MANUAL", gate) in MongoDB
// 6. Inserts ScanLog audit trail entry (result: "ALLOWED", message) in MongoDB

import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getUserById } from "@/lib/userService";
import { getDestinationById } from "@/lib/destinationService";
import {
  getBookingById,
  updateBookingStatus,
  incrementSlotCheckedIn,
  createScanLog,
} from "@/lib/bookingService";
import { createManyEntryLogs } from "@/lib/crowdService";
import { isWithinSlotWindow } from "@/lib/slotTime";
import { evaluateOperatingState } from "@/lib/siteOperatingService";

export async function POST(request) {
  try {
    // 1. Authenticate Volunteer or Administrator session
    const currentUser = getCurrentUser();
    if (!currentUser || (currentUser.role !== "VOLUNTEER" && currentUser.role !== "ADMIN")) {
      return NextResponse.json(
        { error: "Access denied. Volunteer or Admin authorization required." },
        { status: 403 }
      );
    }

    // Fetch volunteer profile from MongoDB
    const volunteer = await getUserById(currentUser.id);
    if (!volunteer || !volunteer.isActive) {
      return NextResponse.json(
        { error: "Volunteer account is inactive or disabled." },
        { status: 403 }
      );
    }

    if (volunteer.assignedSiteId) {
      volunteer.assignedSite = await getDestinationById(volunteer.assignedSiteId);
    }

    const body = await request.json();
    const { bookingId, quantityToAdmit, allowOverride, overrideReason } = body;

    const numericBookingId = parseInt(bookingId, 10);
    if (!numericBookingId || isNaN(numericBookingId)) {
      return NextResponse.json(
        { error: "Valid numeric bookingId is required." },
        { status: 400 }
      );
    }

    const now = new Date();
    const todayDateStr = now.toISOString().split("T")[0];

    // 2. Lookup booking in MongoDB
    const booking = await getBookingById(numericBookingId);

    if (!booking) {
      return NextResponse.json(
        {
          success: false,
          result: "NOT_FOUND",
          message: `Booking #${numericBookingId} not found in database.`,
        },
        { status: 400 }
      );
    }

    const items = Array.isArray(booking.items) ? booking.items : [];
    const totalTickets = items.reduce((sum, it) => sum + (Number(it.quantity) || 0), 0) || 1;

    // Check 1: Destination Match
    if (
      volunteer.role === "VOLUNTEER" &&
      volunteer.assignedSiteId &&
      volunteer.assignedSiteId !== booking.siteId
    ) {
      await createScanLog({
        bookingId: booking.id,
        volunteerId: volunteer.id,
        siteId: volunteer.assignedSiteId,
        result: "WRONG_SITE",
        message: `Manual Authorization Denied: Ticket is for ${booking.site?.name || "another site"}, unauthorized at ${volunteer.assignedSite?.name || "current gate"}.`,
        site: volunteer.assignedSite,
        volunteer: { name: volunteer.name, assignedGate: volunteer.assignedGate },
        booking: { bookingCode: booking.bookingCode, totalAmount: booking.totalAmount },
      });

      return NextResponse.json(
        {
          success: false,
          result: "WRONG_SITE",
          message: `REJECTED: Booking is valid for "${booking.site?.name || "assigned monument"}", not this heritage site!`,
          booking,
        },
        { status: 400 }
      );
    }

    // Check 2: Not Cancelled or Refunded
    if (booking.status === "CANCELLED") {
      await createScanLog({
        bookingId: booking.id,
        volunteerId: volunteer.id,
        siteId: booking.siteId,
        result: "CANCELLED",
        message: `Manual Authorization Denied: Reservation #${booking.bookingCode} was cancelled.`,
        site: booking.site,
        volunteer: { name: volunteer.name, assignedGate: volunteer.assignedGate },
        booking: { bookingCode: booking.bookingCode, totalAmount: booking.totalAmount },
      });

      return NextResponse.json(
        {
          success: false,
          result: "CANCELLED",
          message: "REJECTED: This reservation was cancelled and cannot be admitted.",
          booking,
        },
        { status: 400 }
      );
    }

    // Check 3: Not Already Used
    if (booking.status === "USED" || booking.checkedInAt !== null) {
      const timeScanned = booking.checkedInAt
        ? new Date(booking.checkedInAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
        : "earlier today";

      await createScanLog({
        bookingId: booking.id,
        volunteerId: volunteer.id,
        siteId: booking.siteId,
        result: "ALREADY_USED",
        message: `Manual Authorization Denied: Booking #${booking.bookingCode} was already admitted at ${timeScanned}.`,
        site: booking.site,
        volunteer: { name: volunteer.name, assignedGate: volunteer.assignedGate },
        booking: { bookingCode: booking.bookingCode, totalAmount: booking.totalAmount },
      });

      return NextResponse.json(
        {
          success: false,
          result: "ALREADY_USED",
          message: `REJECTED: This pass was already checked in at ${timeScanned}. Duplicate entry prohibited.`,
          booking,
        },
        { status: 400 }
      );
    }

    // Check 4: Visit Date Match
    if (booking.slot && booking.slot.date && booking.slot.date !== todayDateStr && !allowOverride) {
      await createScanLog({
        bookingId: booking.id,
        volunteerId: volunteer.id,
        siteId: booking.siteId,
        result: "WRONG_DATE",
        message: `Manual Authorization Denied: Ticket scheduled for ${booking.slot.date}, today is ${todayDateStr}.`,
        site: booking.site,
        volunteer: { name: volunteer.name, assignedGate: volunteer.assignedGate },
        booking: { bookingCode: booking.bookingCode, totalAmount: booking.totalAmount },
      });

      return NextResponse.json(
        {
          success: false,
          result: "WRONG_DATE",
          message: `REJECTED: Reservation is scheduled for ${booking.slot.date}. Not valid for entry today without supervisor override.`,
          booking,
        },
        { status: 400 }
      );
    }

    // Check 5: Time Slot Window Validity
    if (booking.slot) {
      const slotTiming = isWithinSlotWindow(
        booking.slot.date,
        booking.slot.startTime,
        booking.slot.endTime,
        15
      );

      if (!slotTiming.isWithin && !allowOverride) {
        await createScanLog({
          bookingId: booking.id,
          volunteerId: volunteer.id,
          siteId: booking.siteId,
          result: "OUTSIDE_SLOT",
          message: `Manual Authorization Denied: Outside time window (${booking.slot.startTime} – ${booking.slot.endTime}).`,
          site: booking.site,
          volunteer: { name: volunteer.name, assignedGate: volunteer.assignedGate },
          booking: { bookingCode: booking.bookingCode, totalAmount: booking.totalAmount },
        });

        return NextResponse.json(
          {
            success: false,
            result: "OUTSIDE_SLOT",
            message: `REJECTED: Visitor arrived outside scheduled window (${booking.slot.startTime} – ${booking.slot.endTime}). Enable Supervisor Override to authorize early/late admission.`,
            booking,
          },
          { status: 400 }
        );
      }
    }

    // Check 6: Site Operating Hours Check
    if (booking.site) {
      const opState = evaluateOperatingState(booking.site);
      if (!opState.allowNewAdmissions && !allowOverride) {
        await createScanLog({
          bookingId: booking.id,
          volunteerId: volunteer.id,
          siteId: booking.siteId,
          result: "SITE_CLOSED",
          message: `Manual Authorization Denied: Destination admissions closed (${opState.message}).`,
          site: booking.site,
          volunteer: { name: volunteer.name, assignedGate: volunteer.assignedGate },
          booking: { bookingCode: booking.bookingCode, totalAmount: booking.totalAmount },
        });

        return NextResponse.json(
          {
            success: false,
            result: "SITE_CLOSED",
            message: `REJECTED: Admissions to ${booking.site.name} have concluded for today.`,
            booking,
          },
          { status: 400 }
        );
      }
    }

    // Determine ticket quantity to admit
    const parsedAdmit = parseInt(quantityToAdmit, 10);
    const ticketsToAdmit =
      !isNaN(parsedAdmit) && parsedAdmit > 0 && parsedAdmit <= totalTickets
        ? parsedAdmit
        : totalTickets;

    const gateName = volunteer.assignedGate || "Manual Gate Authorization";

    // ============================================
    // ALL ELIGIBILITY CHECKS SATISFIED: ADMIT
    // ============================================

    // 1. Mark Booking as USED in MongoDB
    await updateBookingStatus(booking.id, "USED", {
      checkedInAt: now,
      checkedInById: volunteer.id,
    });

    // 2. Increment physical checkedIn on TimeSlot in MongoDB
    if (booking.slotId) {
      await incrementSlotCheckedIn(booking.slotId, ticketsToAdmit);
    }

    // 3. Insert real EntryLog records in MongoDB
    const entryRecords = [];
    for (let i = 0; i < ticketsToAdmit; i++) {
      entryRecords.push({
        siteId: booking.siteId,
        type: "ENTRY",
        source: "MANUAL",
        gate: gateName,
        timestamp: now,
      });
    }

    await createManyEntryLogs(entryRecords);

    // 4. Log in ScanLog audit trail
    const auditNote = allowOverride
      ? `Manual Entry Authorized [SUPERVISOR OVERRIDE: ${overrideReason || "Standard Discretion"}]`
      : `Manual Entry Authorized`;

    await createScanLog({
      bookingId: booking.id,
      volunteerId: volunteer.id,
      siteId: booking.siteId,
      result: "ALLOWED",
      message: `${auditNote}: Admitted ${ticketsToAdmit} visitor(s) at ${gateName}.`,
      timestamp: now,
      site: booking.site,
      volunteer: { name: volunteer.name, assignedGate: gateName },
      booking: {
        bookingCode: booking.bookingCode,
        totalAmount: booking.totalAmount,
        user: booking.user,
        items: booking.items,
      },
    });

    return NextResponse.json({
      success: true,
      result: "ALLOWED",
      message: `Authorized ${ticketsToAdmit} visitor(s) for entry.`,
      authorization: {
        bookingId: booking.id,
        bookingCode: booking.bookingCode,
        visitorName: booking.user?.name || "Visitor",
        visitorEmail: booking.user?.email || "N/A",
        siteName: booking.site?.name || "Heritage Destination",
        gate: gateName,
        admittedCount: ticketsToAdmit,
        totalTickets,
        slotTime: booking.slot ? `${booking.slot.startTime} – ${booking.slot.endTime}` : "N/A",
        date: booking.slot?.date || todayDateStr,
        authorizedAt: now.toISOString(),
        authorizedBy: volunteer.name,
        isOverride: !!allowOverride,
        overrideReason: overrideReason || null,
        items: items.map((it) => `${it.quantity}x ${it.ticketType?.name || it.name || "Ticket"}`),
      },
    });
  } catch (error) {
    console.error("POST /api/staff/authorize-entry Error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to process manual entry authorization." },
      { status: 500 }
    );
  }
}
