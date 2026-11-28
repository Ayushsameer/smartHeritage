// app/api/staff/search/route.js
// Gate Marshal & Volunteer Visitor Search Endpoint
// Strictly enforces site isolation based on the volunteer's assigned destination (volunteer.assignedSiteId).
// Supports partial visitor name matching, booking reference code (HS-...), and numeric booking ID matching.
// Pre-evaluates the 8 admission eligibility criteria for immediate client inspection.

import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getUserById, getAllUsers } from "@/lib/userService";
import { getDestinationById } from "@/lib/destinationService";
import { getAllBookings } from "@/lib/bookingService";
import { isWithinSlotWindow } from "@/lib/slotTime";
import { evaluateOperatingState } from "@/lib/siteOperatingService";

export async function GET(request) {
  try {
    // 1. Authenticate Volunteer or Administrator
    const currentUser = getCurrentUser();
    if (!currentUser || (currentUser.role !== "VOLUNTEER" && currentUser.role !== "ADMIN")) {
      return NextResponse.json(
        { error: "Access denied. Volunteer or Admin authorization required." },
        { status: 403 }
      );
    }

    // Fetch volunteer profile from database to get assigned site & active status
    const volunteer = await getUserById(currentUser.id);
    if (volunteer && volunteer.assignedSiteId) {
      volunteer.assignedSite = await getDestinationById(volunteer.assignedSiteId);
    }

    if (!volunteer || !volunteer.isActive) {
      return NextResponse.json(
        { error: "Volunteer account is inactive or disabled." },
        { status: 403 }
      );
    }

    // 2. Parse search query parameters
    const { searchParams } = new URL(request.url);
    const query = (searchParams.get("q") || "").trim();

    // 3. Construct Destination-Scoped Query Filter
    // STRICT SECURITY RULE: Volunteers can ONLY view bookings for their assigned heritage site.
    const mongoFilter = {};

    if (volunteer.role === "VOLUNTEER") {
      if (!volunteer.assignedSiteId) {
        return NextResponse.json(
          { error: "Volunteer has no designated heritage destination assigned." },
          { status: 400 }
        );
      }
      mongoFilter.siteId = volunteer.assignedSiteId;
    } else if (volunteer.role === "ADMIN") {
      const filterSite = searchParams.get("siteId");
      if (filterSite) {
        mongoFilter.siteId = parseInt(filterSite, 10);
      } else if (volunteer.assignedSiteId) {
        mongoFilter.siteId = volunteer.assignedSiteId;
      }
    }

    // 4. Add Search Query Filters (Name, Booking Reference, Numeric ID, Email)
    if (query) {
      const isNumeric = !isNaN(query) && !isNaN(parseInt(query, 10));
      const numericId = isNumeric ? parseInt(query, 10) : null;
      const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(escapedQuery, "i");

      const orConditions = [
        { bookingCode: { $regex: regex } },
        { "user.name": { $regex: regex } },
        { "user.email": { $regex: regex } },
      ];

      if (numericId) {
        orConditions.push({ id: numericId });
      }

      try {
        const matchingUsers = await getAllUsers(
          {
            $or: [
              { name: { $regex: regex } },
              { email: { $regex: regex } },
            ],
          },
          { limit: 20 }
        );
        if (matchingUsers && matchingUsers.length > 0) {
          const userIds = matchingUsers.map((u) => u.id);
          orConditions.push({ userId: { $in: userIds } });
        }
      } catch (userLookupErr) {
        // Fallback gracefully
      }

      if (mongoFilter.siteId) {
        mongoFilter.$and = [{ siteId: mongoFilter.siteId }, { $or: orConditions }];
        delete mongoFilter.siteId;
      } else {
        mongoFilter.$or = orConditions;
      }
    }

    // 5. Query Bookings from MongoDB Atlas
    const bookings = await getAllBookings(mongoFilter, { limit: 25 });

    // Ensure visitor user object and destination are populated if missing on booking documents
    for (const booking of bookings) {
      if (!booking.user && booking.userId) {
        try {
          const u = await getUserById(booking.userId);
          if (u) {
            booking.user = { id: u.id, name: u.name, email: u.email };
          }
        } catch (e) {}
      }
      if (!booking.site && booking.siteId) {
        try {
          const s = await getDestinationById(booking.siteId);
          if (s) {
            booking.site = {
              id: s.id,
              name: s.name,
              slug: s.slug,
              city: s.city,
              openingTime: s.openingTime,
              closingTime: s.closingTime,
            };
          }
        } catch (e) {}
      }
    }

    // 6. Pre-evaluate 8 Admission Eligibility Checks for each booking
    const now = new Date();
    const todayDateStr = now.toISOString().split("T")[0];

    const results = bookings.map((booking) => {
      const itemsList = Array.isArray(booking.items) ? booking.items : [];
      const totalTickets = itemsList.reduce(
        (sum, item) => sum + (Number(item.quantity) || 0),
        0
      );

      // Check 1: Destination match
      const destinationMatch =
        volunteer.role === "ADMIN" ||
        !volunteer.assignedSiteId ||
        booking.siteId === volunteer.assignedSiteId;

      // Check 2: Visit date match (today)
      const dateMatch = booking.slot?.date === todayDateStr;

      // Check 3: Slot time validity (+/- 15 min grace period)
      let timeSlotValid = false;
      let slotTimingInfo = null;
      if (booking.slot) {
        slotTimingInfo = isWithinSlotWindow(
          booking.slot.date,
          booking.slot.startTime,
          booking.slot.endTime,
          15
        );
        timeSlotValid = slotTimingInfo.isWithin;
      }

      // Check 4: Confirmed status
      const isConfirmed = booking.status === "CONFIRMED";

      // Check 5: Not cancelled or refunded
      const notCancelled = booking.status !== "CANCELLED";

      // Check 6: Anti-duplicate scan / not already used
      const notAlreadyUsed = booking.status !== "USED" && booking.checkedInAt === null;

      // Check 7: Valid ticket count remaining
      const hasTickets = totalTickets > 0;

      // Check 8: Volunteer authorization active
      const volunteerAuthorized = volunteer.isActive && destinationMatch;

      // Operating state of destination
      const opState = booking.site ? evaluateOperatingState(booking.site) : { allowNewAdmissions: true };

      // Overall admission readiness
      const allChecksPass =
        destinationMatch &&
        dateMatch &&
        timeSlotValid &&
        isConfirmed &&
        notCancelled &&
        notAlreadyUsed &&
        hasTickets &&
        volunteerAuthorized &&
        opState.allowNewAdmissions;

      // Entry status determination
      let entryStatus = "NOT_ENTERED";
      if (booking.status === "USED" || booking.checkedInAt !== null) {
        entryStatus = "ALREADY_USED";
      } else if (booking.status === "CANCELLED") {
        entryStatus = "CANCELLED";
      }

      return {
        id: booking.id,
        bookingCode: booking.bookingCode,
        visitorName: booking.user?.name || "Guest Visitor",
        visitorEmail: booking.user?.email || "N/A",
        destination: booking.site
          ? {
              id: booking.site.id,
              name: booking.site.name,
              city: booking.site.city,
              slug: booking.site.slug,
              openingTime: booking.site.openingTime,
              closingTime: booking.site.closingTime,
            }
          : {
              id: booking.siteId,
              name: "Heritage Destination",
              city: "",
              slug: "",
              openingTime: "08:00 AM",
              closingTime: "06:00 PM",
            },
        visitDate: booking.slot?.date || todayDateStr,
        slotTime: booking.slot ? `${booking.slot.startTime} – ${booking.slot.endTime}` : "Anytime",
        startTime: booking.slot?.startTime || "08:00 AM",
        endTime: booking.slot?.endTime || "06:00 PM",
        totalTickets,
        ticketBreakdown: itemsList.map((item) => ({
          id: item.id,
          name: item.ticketType?.name || item.name || "General Admission",
          quantity: item.quantity,
          unitPrice: item.ticketType?.price ?? item.price ?? 0,
          subtotal: (item.quantity || 0) * (item.ticketType?.price ?? item.price ?? 0),
        })),
        totalAmount: booking.totalAmount,
        paymentStatus: "PAID",
        bookingStatus: booking.status,
        entryStatus,
        checkedInAt: booking.checkedInAt,
        checkedInByName: booking.checkedInBy?.name || null,
        createdAt: booking.createdAt,
        checks: {
          destinationMatch: {
            passed: destinationMatch,
            label: "Destination Match",
            detail: destinationMatch
              ? `Authorized for ${booking.site?.name || "assigned monument"}`
              : `Ticket is for ${booking.site?.name || "another site"}, not this gate`,
          },
          dateMatch: {
            passed: dateMatch,
            label: "Visit Date Match",
            detail: dateMatch
              ? `Valid for today (${todayDateStr})`
              : `Scheduled for ${booking.slot?.date || "N/A"} (Today: ${todayDateStr})`,
          },
          timeSlotValid: {
            passed: timeSlotValid,
            label: "Time Slot Window",
            detail: timeSlotValid
              ? `Within slot window (${booking.slot?.startTime || ""} – ${booking.slot?.endTime || ""} ±15m)`
              : `Outside slot (${booking.slot?.startTime || "N/A"} – ${booking.slot?.endTime || "N/A"})`,
          },
          isConfirmed: {
            passed: isConfirmed,
            label: "Confirmed Booking",
            detail: isConfirmed ? "Status is CONFIRMED" : `Status is ${booking.status}`,
          },
          notCancelled: {
            passed: notCancelled,
            label: "Not Cancelled",
            detail: notCancelled ? "Reservation is active" : "Reservation was CANCELLED",
          },
          notAlreadyUsed: {
            passed: notAlreadyUsed,
            label: "Not Already Admitted",
            detail: notAlreadyUsed
              ? "Pass has not been checked in"
              : `Already checked in at ${new Date(booking.checkedInAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`,
          },
          hasTickets: {
            passed: hasTickets,
            label: "Ticket Quantity",
            detail: `${totalTickets} ticket(s) issued`,
          },
          volunteerAuthorized: {
            passed: volunteerAuthorized,
            label: "Gate Authorization",
            detail: `Staff: ${volunteer.name} (${volunteer.assignedGate || "Turnstile"})`,
          },
          siteOperating: {
            passed: opState.allowNewAdmissions,
            label: "Site Operating Hours",
            detail: opState.allowNewAdmissions
              ? "Monument open for admissions"
              : `Admissions closed (${opState.message || "Visiting hours ended"})`,
          },
        },
        allChecksPass,
      };
    });

    return NextResponse.json({
      success: true,
      query,
      count: results.length,
      assignedSite: volunteer.assignedSite
        ? {
            id: volunteer.assignedSite.id,
            name: volunteer.assignedSite.name,
            city: volunteer.assignedSite.city,
          }
        : null,
      assignedGate: volunteer.assignedGate || "Main Turnstile",
      bookings: results,
    });
  } catch (error) {
    console.error("GET /api/staff/search Error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to search visitor bookings." },
      { status: 500 }
    );
  }
}
