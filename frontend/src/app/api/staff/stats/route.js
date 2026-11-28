// app/api/staff/stats/route.js
// Gate Marshal & Volunteer Turnstile Admission Summary & Recent Scan Statistics
// 1. Today's Entry Summary:
//    - Total successful entries today (genuine site check-ins)
//    - Remaining eligible entries today (from active today's reservations)
//    - Actual live occupancy (strictly from physical EntryLog ENTRY - EXIT today; null if no genuine telemetry)
// 2. Recent Scan History:
//    - Latest 5-10 scan attempts with booking reference, visitor name, timestamp, result, and message

import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getUserById } from "@/lib/userService";
import { getDestinationById } from "@/lib/destinationService";
import { countScanLogs, getAllBookings, getRecentScanLogs } from "@/lib/bookingService";
import { countEntryLogs } from "@/lib/crowdService";

export async function GET(request) {
  try {
    const currentUser = getCurrentUser();
    if (!currentUser || (currentUser.role !== "VOLUNTEER" && currentUser.role !== "ADMIN")) {
      return NextResponse.json(
        { error: "Access denied. Volunteer or Admin authorization required." },
        { status: 403 }
      );
    }

    const volunteer = await getUserById(currentUser.id);
    if (!volunteer) {
      return NextResponse.json({ error: "Volunteer not found" }, { status: 404 });
    }

    if (volunteer.assignedSiteId) {
      volunteer.assignedSite = await getDestinationById(volunteer.assignedSiteId);
    }

    // Determine target site ID (strictly volunteer's assigned site, or query override for admin)
    const { searchParams } = new URL(request.url);
    const targetSiteId = volunteer.assignedSiteId || (volunteer.role === "ADMIN" ? (parseInt(searchParams.get("siteId"), 10) || 1) : null);

    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
    const todayDateStr = now.toISOString().split("T")[0];

    // 1. Total Successful Entries Today
    // Count allowed admissions at this destination today
    const successfulEntriesToday = await countScanLogs(
      targetSiteId
        ? {
            siteId: targetSiteId,
            result: "ALLOWED",
            timestamp: { $gte: todayStart },
          }
        : {
            volunteerId: volunteer.id,
            result: "ALLOWED",
            timestamp: { $gte: todayStart },
          }
    );

    // Also track personal count for the logged-in volunteer
    const volunteerScannedToday = await countScanLogs({
      volunteerId: volunteer.id,
      result: "ALLOWED",
      timestamp: { $gte: todayStart },
    });

    // 2. Remaining Eligible Entries Today
    // Sum total tickets from CONFIRMED bookings for this destination scheduled for today
    let remainingEligibleEntries = 0;
    if (targetSiteId) {
      try {
        const confirmedTodayBookings = await getAllBookings({
          siteId: targetSiteId,
          status: "CONFIRMED",
          "slot.date": todayDateStr,
        });

        remainingEligibleEntries = confirmedTodayBookings.reduce((sum, b) => {
          const tickets = (b.items || []).reduce((iSum, it) => iSum + (Number(it.quantity) || 0), 0);
          return sum + tickets;
        }, 0);
      } catch (err) {
        console.warn("Could not calculate remaining eligible entries:", err);
      }
    }

    // 3. Actual Live Occupancy (Strictly from real physical EntryLog data; Never fabricated)
    let actualOccupancy = null;
    let hasGenuineTelemetry = false;
    if (targetSiteId) {
      try {
        const [entriesCount, exitsCount] = await Promise.all([
          countEntryLogs({
            siteId: targetSiteId,
            type: "ENTRY",
            timestamp: { $gte: todayStart },
          }),
          countEntryLogs({
            siteId: targetSiteId,
            type: "EXIT",
            timestamp: { $gte: todayStart },
          }),
        ]);

        if (entriesCount > 0 || exitsCount > 0) {
          actualOccupancy = Math.max(0, entriesCount - exitsCount);
          hasGenuineTelemetry = true;
        }
      } catch (err) {
        console.warn("Could not calculate actual occupancy telemetry:", err);
      }
    }

    // 4. Recent Scan History (Latest 10 scan attempts)
    const scanWhereFilter = targetSiteId
      ? { siteId: targetSiteId }
      : { volunteerId: volunteer.id };

    const rawRecentScans = await getRecentScanLogs(scanWhereFilter, 10);

    const recentScans = rawRecentScans.map((s) => {
      // Extract reference code from booking relation or parse from message
      const refMatch = s.message?.match(/HS-[A-Z]+-\d+/i);
      const bookingCode = s.booking?.bookingCode || (refMatch ? refMatch[0].toUpperCase() : "N/A");
      const visitorName = s.booking?.user?.name || "Visitor";
      const totalTickets = s.booking?.items?.reduce((acc, it) => acc + (it.quantity || 0), 0) || null;

      return {
        id: s.id,
        bookingCode,
        visitorName,
        totalTickets,
        result: s.result, // "ALLOWED", "ALREADY_USED", "INVALID", "WRONG_SITE", "CANCELLED", etc.
        isSuccess: s.result === "ALLOWED",
        isAlreadyUsed: s.result === "ALREADY_USED",
        message: s.message,
        timestamp: s.timestamp,
        timeFormatted: new Date(s.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        gate: s.volunteer?.assignedGate || "Turnstile",
        scannedBy: s.volunteer?.name || "Volunteer",
      };
    });

    return NextResponse.json({
      volunteer: {
        id: volunteer.id,
        name: volunteer.name,
        email: volunteer.email,
        role: volunteer.role,
        assignedSiteId: volunteer.assignedSiteId,
        assignedSite: volunteer.assignedSite,
        assignedGate: volunteer.assignedGate || "Main Turnstile",
      },
      scannedTodayCount: volunteerScannedToday,
      todaySummary: {
        successfulEntriesToday,
        volunteerScannedToday,
        remainingEligibleEntries,
        actualOccupancy,
        hasGenuineTelemetry,
      },
      recentScans,
    });
  } catch (error) {
    console.error("GET /api/staff/stats Error:", error);
    return NextResponse.json(
      { error: "Failed to retrieve gate statistics." },
      { status: 500 }
    );
  }
}
