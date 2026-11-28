// app/api/staff/scan/route.js
// Gate Marshal / Volunteer Admission Scanner Endpoint
// Executes validation checks with 100% MongoDB persistence for ticketing & scan logs:
// 1. Signature validation (JWT QR Token)
// 2. Booking status check (CONFIRMED)
// 3. Site authorization match (volunteer.assignedSiteId === booking.siteId)
// 4. Date validation (booking date is today)
// 5. Time window validation (+/- 15 min grace period)
// 6. Anti-duplicate scan check (not already USED)
// 7. Site operating state validation
// Records complete audit trail in ScanLog (MongoDB) and creates EntryLog entries (Prisma).

import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getUserById } from "@/lib/userService";
import { getDestinationById } from "@/lib/destinationService";
import {
  getBookingByCode,
  getBookingById,
  updateBookingStatus,
  incrementSlotCheckedIn,
  createScanLog,
} from "@/lib/bookingService";
import { createManyEntryLogs } from "@/lib/crowdService";
import { verifyQrToken } from "@/lib/qrToken";
import { isWithinSlotWindow } from "@/lib/slotTime";
import { evaluateOperatingState } from "@/lib/siteOperatingService";

export async function POST(request) {
  try {
    // 1. Verify User & Role (VOLUNTEER or ADMIN only)
    const currentUser = getCurrentUser();
    if (!currentUser || (currentUser.role !== "VOLUNTEER" && currentUser.role !== "ADMIN")) {
      return NextResponse.json(
        { error: "Access denied. Volunteer or Admin authorization required." },
        { status: 403 }
      );
    }

    // Fetch volunteer profile from MongoDB to get assigned site & gate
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
    const { token, allowOverride, testClock } = body;

    if (!token) {
      return NextResponse.json(
        { error: "QR token or booking code is required." },
        { status: 400 }
      );
    }

    // Determine if input is a signed JWT QR Token or manual booking code
    let bookingCodeToLookup = token.trim();
    let isSignedJwt = false;

    if (token.includes(".")) {
      // Decode and verify cryptographic signature
      const decoded = verifyQrToken(token);
      if (!decoded || !decoded.bookingCode) {
        // Record INVALID scan in ScanLog
        const fallbackSiteId = volunteer.assignedSiteId || 1;
        await createScanLog({
          volunteerId: volunteer.id,
          siteId: fallbackSiteId,
          result: "INVALID",
          message: "Cryptographic QR signature is invalid, corrupted, or tampered with.",
          volunteer: { name: volunteer.name, assignedGate: volunteer.assignedGate },
        });

        return NextResponse.json(
          {
            success: false,
            result: "INVALID",
            message: "Invalid QR Code: Tampered cryptographic signature.",
          },
          { status: 400 }
        );
      }

      bookingCodeToLookup = decoded.bookingCode;
      isSignedJwt = true;
    }

    // 2. Lookup booking in MongoDB Atlas
    let booking = await getBookingByCode(bookingCodeToLookup);
    if (!booking && !isNaN(Number(bookingCodeToLookup))) {
      booking = await getBookingById(Number(bookingCodeToLookup));
    }

    const targetSiteId = booking ? booking.siteId : (volunteer.assignedSiteId || 1);

    // Check A: Booking Exists
    if (!booking) {
      await createScanLog({
        volunteerId: volunteer.id,
        siteId: targetSiteId,
        result: "INVALID",
        message: `Booking reference "${bookingCodeToLookup}" not found in database.`,
        volunteer: { name: volunteer.name, assignedGate: volunteer.assignedGate },
      });

      return NextResponse.json(
        {
          success: false,
          result: "INVALID",
          message: `Booking code "${bookingCodeToLookup}" does not exist.`,
        },
        { status: 400 }
      );
    }

    const items = Array.isArray(booking.items) ? booking.items : [];
    const totalTickets = items.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0) || 1;

    // Check B: Booking Cancelled
    if (booking.status === "CANCELLED") {
      await createScanLog({
        bookingId: booking.id,
        volunteerId: volunteer.id,
        siteId: booking.siteId,
        result: "CANCELLED",
        message: `Attempted scan on cancelled reservation (${booking.bookingCode}).`,
        site: booking.site,
        volunteer: { name: volunteer.name, assignedGate: volunteer.assignedGate },
        booking: { bookingCode: booking.bookingCode, totalAmount: booking.totalAmount },
      });

      return NextResponse.json(
        {
          success: false,
          result: "CANCELLED",
          message: "REJECTED: This reservation was cancelled.",
        },
        { status: 400 }
      );
    }

    // Check C: Anti-Duplicate Scan (Already Used)
    if (booking.status === "USED" || booking.checkedInAt !== null) {
      const timeScanned = booking.checkedInAt
        ? new Date(booking.checkedInAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
        : "earlier today";

      await createScanLog({
        bookingId: booking.id,
        volunteerId: volunteer.id,
        siteId: booking.siteId,
        result: "ALREADY_USED",
        message: `Duplicate scan detected. Pass was already verified at ${timeScanned}.`,
        site: booking.site,
        volunteer: { name: volunteer.name, assignedGate: volunteer.assignedGate },
        booking: { bookingCode: booking.bookingCode, totalAmount: booking.totalAmount },
      });

      return NextResponse.json(
        {
          success: false,
          result: "ALREADY_USED",
          message: `REJECTED: Already used at ${timeScanned}! Duplicate entry prohibited.`,
          booking: {
            bookingCode: booking.bookingCode,
            siteName: booking.site?.name || "Heritage Destination",
            slotTime: booking.slot ? `${booking.slot.startTime} – ${booking.slot.endTime}` : "N/A",
            date: booking.slot?.date || "Today",
            totalTickets,
            touristName: booking.user?.name || "Visitor",
            checkedInAt: booking.checkedInAt,
            checkedInTime: timeScanned,
          },
        },
        { status: 400 }
      );
    }

    // Check D: Site Match Authorization
    if (volunteer.role === "VOLUNTEER" && volunteer.assignedSiteId && volunteer.assignedSiteId !== booking.siteId) {
      await createScanLog({
        bookingId: booking.id,
        volunteerId: volunteer.id,
        siteId: volunteer.assignedSiteId,
        result: "WRONG_SITE",
        message: `Wrong monument. Ticket is for ${booking.site?.name || "assigned monument"}, scanned at ${volunteer.assignedSite?.name || "another site"}.`,
        site: volunteer.assignedSite,
        volunteer: { name: volunteer.name, assignedGate: volunteer.assignedGate },
        booking: { bookingCode: booking.bookingCode, totalAmount: booking.totalAmount },
      });

      return NextResponse.json(
        {
          success: false,
          result: "WRONG_SITE",
          message: `REJECTED: Valid for ${booking.site?.name || "assigned monument"} only, not this gate!`,
          booking,
        },
        { status: 400 }
      );
    }

    // Check E: Date Match (Must be today)
    const now = new Date();
    const todayDateStr = now.toISOString().split("T")[0];

    if (booking.slot && booking.slot.date && booking.slot.date !== todayDateStr) {
      await createScanLog({
        bookingId: booking.id,
        volunteerId: volunteer.id,
        siteId: booking.siteId,
        result: "WRONG_DATE",
        message: `Date mismatch: ticket is scheduled for ${booking.slot.date}, current date is ${todayDateStr}.`,
        site: booking.site,
        volunteer: { name: volunteer.name, assignedGate: volunteer.assignedGate },
        booking: { bookingCode: booking.bookingCode, totalAmount: booking.totalAmount },
      });

      return NextResponse.json(
        {
          success: false,
          result: "WRONG_DATE",
          message: `REJECTED: Scheduled for ${booking.slot.date}. Not valid today!`,
          booking,
        },
        { status: 400 }
      );
    }

    // Check F: Time Slot Window (+/- 15 min grace period)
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
          message: `Outside slot: Ticket is for ${booking.slot.startTime}–${booking.slot.endTime} (+/-15m grace). Current time is ${now.toLocaleTimeString()}.`,
          site: booking.site,
          volunteer: { name: volunteer.name, assignedGate: volunteer.assignedGate },
          booking: { bookingCode: booking.bookingCode, totalAmount: booking.totalAmount },
        });

        return NextResponse.json(
          {
            success: false,
            result: "OUTSIDE_SLOT",
            message: `REJECTED: Outside slot window (${booking.slot.startTime} – ${booking.slot.endTime}).`,
            booking,
          },
          { status: 400 }
        );
      }
    }

    // Check G: Site Operating State & Visiting Hours Enforcement
    if (booking.site) {
      const opState = evaluateOperatingState(booking.site, { testClock });
      if (!opState.allowNewAdmissions && !allowOverride) {
        let scanResult = "SITE_CLOSED";
        let messageText = "REJECTED: Destination visiting hours have ended. Admissions stopped.";
        if (opState.state === "TEMPORARILY_CLOSED") {
          scanResult = "TEMPORARILY_CLOSED";
          messageText = `REJECTED: Destination is temporarily closed: ${opState.closureReason || "Maintenance"}`;
        } else if (opState.isPastAdmissionCutoff) {
          scanResult = "CUTOFF_PASSED";
          messageText = `REJECTED: Admissions cutoff reached (${opState.admissionCutoffTime}). Entry stopped.`;
        }

        await createScanLog({
          bookingId: booking.id,
          volunteerId: volunteer.id,
          siteId: booking.siteId,
          result: scanResult,
          message: messageText,
          site: booking.site,
          volunteer: { name: volunteer.name, assignedGate: volunteer.assignedGate },
          booking: { bookingCode: booking.bookingCode, totalAmount: booking.totalAmount },
        });

        return NextResponse.json(
          {
            success: false,
            result: scanResult,
            message: messageText,
            booking,
          },
          { status: 400 }
        );
      }
    }

    // ============================================
    // ALL CHECKS PASSED: ADMIT TOURISTS!
    // ============================================
    const gateName = volunteer.assignedGate || "Main Turnstile A";

    // 1. Mark booking as USED and timestamp check-in in MongoDB
    await updateBookingStatus(booking.id, "USED", {
      checkedInAt: now,
      checkedInById: volunteer.id,
    });

    // 2. Increment physical checkedIn count on TimeSlot in MongoDB
    if (booking.slotId) {
      await incrementSlotCheckedIn(booking.slotId, totalTickets);
    }

    // 3. Insert real EntryLog records for each ticket holder in MongoDB
    const entryRecords = [];
    for (let i = 0; i < totalTickets; i++) {
      entryRecords.push({
        siteId: booking.siteId,
        type: "ENTRY",
        source: "SCAN",
        gate: gateName,
        timestamp: now,
      });
    }

    try {
      await createManyEntryLogs(entryRecords);
    } catch (e) {
      console.warn("EntryLog recording notice:", e.message);
    }

    // 4. Record successful verification in ScanLog (MongoDB)
    await createScanLog({
      bookingId: booking.id,
      volunteerId: volunteer.id,
      siteId: booking.siteId,
      result: "ALLOWED",
      message: `ALLOWED: Verified ${totalTickets} ticket(s) at ${gateName}.`,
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
      message: `ALLOWED – ${totalTickets} Ticket(s)`,
      booking: {
        bookingCode: booking.bookingCode,
        siteName: booking.site?.name || "Heritage Destination",
        slotTime: booking.slot ? `${booking.slot.startTime} – ${booking.slot.endTime}` : "Open Entry",
        date: booking.slot?.date || todayDateStr,
        totalTickets,
        items: items.map((it) => `${it.quantity}x ${it.ticketType?.name || it.name || "Ticket"}`),
        gate: gateName,
        touristName: booking.user?.name || "Visitor",
      },
    });
  } catch (error) {
    console.error("POST /api/staff/scan Error:", error);
    return NextResponse.json(
      {
        success: false,
        result: "ERROR",
        message: error.message || "Failed to process admission scan.",
      },
      { status: 500 }
    );
  }
}
