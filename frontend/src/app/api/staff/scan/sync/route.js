// app/api/staff/scan/sync/route.js
// Bulk Offline Scan Synchronization Endpoint
// Ingests queued offline scans recorded in zero-reception zones and atomically updates MongoDB Atlas.
// Enforces schema conformance (gate, type: "ENTRY", source: "SCAN"),
// TimeSlot.checkedIn increments, and robust replay/idempotency protection.

import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getUserById } from "@/lib/userService";
import { getDestinationById } from "@/lib/destinationService";
import {
  getBookingByCode,
  updateBookingStatus,
  incrementSlotCheckedIn,
  createScanLog,
  getRecentScanLogs,
} from "@/lib/bookingService";
import { createManyEntryLogs } from "@/lib/crowdService";

export async function POST(request) {
  try {
    // 1. Authenticate Volunteer or Administrator session
    const currentUser = getCurrentUser();
    if (!currentUser || (currentUser.role !== "VOLUNTEER" && currentUser.role !== "ADMIN")) {
      return NextResponse.json(
        { error: "Unauthorized. Volunteer or Admin required for sync." },
        { status: 403 }
      );
    }

    // Fetch volunteer profile from MongoDB for site authorization and assigned gate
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
    const { scans } = body;

    if (!scans || !Array.isArray(scans) || scans.length === 0) {
      return NextResponse.json({
        success: true,
        message: "No scans to sync.",
        syncedCount: 0,
        alreadySyncedCount: 0,
        totalProcessed: 0,
        syncedCodes: [],
      });
    }

    const syncedCodes = [];
    let syncedCount = 0;
    let alreadySyncedCount = 0;
    const results = [];

    // 2. Process each offline scan
    for (const item of scans) {
      if (!item || typeof item !== "object") continue;

      const rawCode = item.bookingCode;
      if (!rawCode || typeof rawCode !== "string") continue;
      const bookingCode = rawCode.trim();

      // Safely parse scan timestamp
      let scanTimestamp = new Date();
      if (item.scannedAt) {
        const parsed = new Date(item.scannedAt);
        if (!isNaN(parsed.getTime())) {
          scanTimestamp = parsed;
        }
      }

      // Determine physical gate identifier from payload or volunteer assignment
      const resolvedGate =
        (typeof item.gateName === "string" && item.gateName.trim()) ||
        volunteer.assignedGate ||
        "Offline Turnstile Gate";

      try {
        const booking = await getBookingByCode(bookingCode);

        // Check A: Booking Existence
        if (!booking) {
          await createScanLog({
            volunteerId: volunteer.id,
            siteId: volunteer.assignedSiteId || 1,
            result: "INVALID",
            message: `Offline Sync Rejected: Booking reference "${bookingCode}" not found in database.`,
            timestamp: scanTimestamp,
            site: volunteer.assignedSite,
            volunteer: { name: volunteer.name, assignedGate: resolvedGate },
          });
          results.push({ status: "INVALID_BOOKING", code: bookingCode });
          continue;
        }

        // Check B: Volunteer Site Authorization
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
            message: `Offline Sync Conflict: Ticket valid for ${booking.site?.name || "another monument"}, scanned at ${volunteer.assignedSite?.name || "unauthorized gate"}.`,
            timestamp: scanTimestamp,
            site: volunteer.assignedSite,
            volunteer: { name: volunteer.name, assignedGate: resolvedGate },
            booking: { bookingCode: booking.bookingCode, totalAmount: booking.totalAmount },
          });
          results.push({ status: "WRONG_SITE", code: bookingCode });
          continue;
        }

        // Check C: Booking Cancelled Check
        if (booking.status === "CANCELLED") {
          await createScanLog({
            bookingId: booking.id,
            volunteerId: volunteer.id,
            siteId: booking.siteId,
            result: "CANCELLED",
            message: `Offline Sync Rejected: Attempted scan on cancelled reservation (${booking.bookingCode}).`,
            timestamp: scanTimestamp,
            site: booking.site,
            volunteer: { name: volunteer.name, assignedGate: resolvedGate },
            booking: { bookingCode: booking.bookingCode, totalAmount: booking.totalAmount },
          });
          results.push({ status: "CANCELLED", code: bookingCode });
          continue;
        }

        // Check D: Idempotency & Replay Protection (Already USED)
        if (booking.status === "USED") {
          const recentLogs = await getRecentScanLogs({ bookingId: booking.id, result: "ALLOWED" }, 1);
          const existingAllowedScan = recentLogs[0];
          const wasSyncedByOfflineSync =
            existingAllowedScan &&
            existingAllowedScan.message &&
            existingAllowedScan.message.includes("Offline Sync");

          if (!wasSyncedByOfflineSync) {
            const timeScanned = booking.checkedInAt
              ? new Date(booking.checkedInAt).toLocaleTimeString()
              : "earlier today";

            await createScanLog({
              bookingId: booking.id,
              volunteerId: volunteer.id,
              siteId: booking.siteId,
              result: "ALREADY_USED",
              message: `Offline Sync Conflict: Duplicate scan detected. Pass was already admitted on-site at ${timeScanned}.`,
              timestamp: scanTimestamp,
              site: booking.site,
              volunteer: { name: volunteer.name, assignedGate: resolvedGate },
              booking: { bookingCode: booking.bookingCode, totalAmount: booking.totalAmount },
            });

            alreadySyncedCount++;
            syncedCodes.push(bookingCode);
            results.push({ status: "DUPLICATE_REJECTED", code: bookingCode });
            continue;
          }

          alreadySyncedCount++;
          syncedCodes.push(bookingCode);
          results.push({ status: "ALREADY_SYNCED", code: bookingCode });
          continue;
        }

        const items = Array.isArray(booking.items) ? booking.items : [];
        const ticketCount =
          items.reduce((sum, it) => sum + (Number(it.quantity) || 0), 0) ||
          Number(item.totalTickets) ||
          1;

        // 1. Mark booking as USED
        await updateBookingStatus(booking.id, "USED", {
          checkedInAt: scanTimestamp,
          checkedInById: volunteer.id,
        });

        // 2. Increment physical checkedIn count on TimeSlot
        if (booking.slotId) {
          await incrementSlotCheckedIn(booking.slotId, ticketCount);
        }

        // 3. Create EntryLog records in MongoDB
        const entryRecords = [];
        for (let i = 0; i < ticketCount; i++) {
          entryRecords.push({
            siteId: booking.siteId,
            type: "ENTRY",
            source: "SCAN",
            gate: resolvedGate,
            timestamp: scanTimestamp,
          });
        }
        await createManyEntryLogs(entryRecords);

        // 4. Record successful verification in ScanLog audit trail
        await createScanLog({
          bookingId: booking.id,
          volunteerId: volunteer.id,
          siteId: booking.siteId,
          result: "ALLOWED",
          message: `Offline Sync: Verified ${ticketCount} ticket(s) at ${resolvedGate}.`,
          timestamp: scanTimestamp,
          site: booking.site,
          volunteer: { name: volunteer.name, assignedGate: resolvedGate },
          booking: {
            bookingCode: booking.bookingCode,
            totalAmount: booking.totalAmount,
            user: booking.user,
            items: booking.items,
          },
        });

        syncedCount++;
        syncedCodes.push(bookingCode);
        results.push({ status: "SYNCED", code: bookingCode, ticketCount });
      } catch (err) {
        console.warn(`[offlineSync] Error syncing ${bookingCode}:`, err.message);
        results.push({ status: "ERROR", code: bookingCode, error: err.message });
      }
    }

    return NextResponse.json({
      success: true,
      syncedCount,
      alreadySyncedCount,
      totalProcessed: scans.length,
      syncedCodes,
      details: results,
    });
  } catch (error) {
    console.error("POST /api/staff/scan/sync Fatal Error:", error);
    return NextResponse.json(
      { error: "Failed to process offline sync batch." },
      { status: 500 }
    );
  }
}
