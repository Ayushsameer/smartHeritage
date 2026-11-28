// app/api/bookings/route.js
// REST Endpoint: Booking Management (100% MongoDB Atlas)
// GET: Returns current user's bookings (or all bookings if admin)
// POST: Atomic ticket reservation with signed QR token generation using MongoDB Atlas
// PATCH: Cancels a booking and atomically releases reserved seats back to the slot

import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { generateQrToken } from "@/lib/qrToken";
import {
  getAllBookings,
  getBookingById,
  getBookingByCode,
  getSlotById,
  getTicketTypesByIds,
  incrementSlotBooked,
  decrementSlotBooked,
  createBooking,
  updateBookingStatus,
} from "@/lib/bookingService";
import { getDestinationById } from "@/lib/destinationService";

export async function GET(request) {
  try {
    const currentUser = getCurrentUser();
    if (!currentUser) {
      return NextResponse.json(
        { error: "Authentication required to view reservations." },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const all = searchParams.get("all");

    // Admins can inspect all bookings if ?all=true
    const whereClause =
      currentUser.role === "ADMIN" && all === "true"
        ? {}
        : { userId: currentUser.id };

    const bookings = await getAllBookings(whereClause);

    return NextResponse.json({ bookings });
  } catch (error) {
    console.error("GET /api/bookings Error:", error);
    return NextResponse.json(
      { error: "Failed to load bookings." },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    // 1. Verify User Session
    const currentUser = getCurrentUser();
    if (!currentUser) {
      return NextResponse.json(
        { error: "Please sign in to book heritage tickets." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { siteId, slotId, items } = body;

    // 2. Validate input
    if (!siteId || !slotId || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: "Missing booking information (siteId, slotId, items)." },
        { status: 400 }
      );
    }

    const numericSiteId = Number(siteId);
    const numericSlotId = Number(slotId);

    if (
      !Number.isInteger(numericSiteId) ||
      numericSiteId <= 0 ||
      !Number.isInteger(numericSlotId) ||
      numericSlotId <= 0
    ) {
      return NextResponse.json(
        { error: "Invalid destination or time slot selection." },
        { status: 400 }
      );
    }

    // Validate item structure, positive integer quantities, and unique ticket types
    const seenTicketTypeIds = new Set();
    const parsedItems = [];
    let totalQuantity = 0;

    for (const item of items) {
      if (!item || typeof item !== "object") {
        return NextResponse.json(
          { error: "Malformed booking item structure." },
          { status: 400 }
        );
      }

      const rawTicketTypeId = item.ticketTypeId;
      const rawQuantity = item.quantity;

      const numericTicketTypeId = Number(rawTicketTypeId);
      if (
        rawTicketTypeId === undefined ||
        rawTicketTypeId === null ||
        !Number.isInteger(numericTicketTypeId) ||
        numericTicketTypeId <= 0
      ) {
        return NextResponse.json(
          { error: "Each ticket item must specify a valid positive ticketTypeId." },
          { status: 400 }
        );
      }

      const numericQuantity = Number(rawQuantity);
      if (
        rawQuantity === undefined ||
        rawQuantity === null ||
        !Number.isInteger(numericQuantity) ||
        numericQuantity <= 0
      ) {
        return NextResponse.json(
          { error: "Ticket quantity must be a positive whole number." },
          { status: 400 }
        );
      }

      if (seenTicketTypeIds.has(numericTicketTypeId)) {
        return NextResponse.json(
          { error: "Duplicate ticket types in booking request are not allowed." },
          { status: 400 }
        );
      }
      seenTicketTypeIds.add(numericTicketTypeId);

      parsedItems.push({
        ticketTypeId: numericTicketTypeId,
        quantity: numericQuantity,
      });

      totalQuantity += numericQuantity;
    }

    if (totalQuantity <= 0) {
      return NextResponse.json(
        { error: "Please select at least 1 ticket." },
        { status: 400 }
      );
    }

    // Maximum 10 tickets per booking
    if (totalQuantity > 10) {
      return NextResponse.json(
        { error: "Maximum limit is 10 tickets per booking reservation." },
        { status: 400 }
      );
    }

    // Step A: Lock and verify slot capacity
    const slot = await getSlotById(numericSlotId);
    if (!slot) {
      return NextResponse.json(
        { error: "Selected time slot no longer exists." },
        { status: 400 }
      );
    }

    if (slot.siteId !== numericSiteId) {
      return NextResponse.json(
        { error: "Slot does not match the designated heritage site." },
        { status: 400 }
      );
    }

    // Check if slot date is in the past
    const todayStr = new Date().toISOString().split("T")[0];
    if (slot.date < todayStr) {
      return NextResponse.json(
        { error: "Cannot reserve tickets for past dates. Bookings are only available for current and future dates." },
        { status: 400 }
      );
    }

    const availableSeats = slot.capacity - slot.booked;
    if (availableSeats < totalQuantity) {
      return NextResponse.json(
        { error: `Slot full or insufficient capacity! Only ${Math.max(0, availableSeats)} seats remain.` },
        { status: 400 }
      );
    }

    // Step B: Fetch destination and validate ticket types
    const site = await getDestinationById(numericSiteId);
    if (!site) {
      return NextResponse.json(
        { error: "Designated heritage site not found." },
        { status: 404 }
      );
    }

    // Get ticket types from dedicated collection or embedded in destination
    let dbTicketTypes = await getTicketTypesByIds(Array.from(seenTicketTypeIds), numericSiteId);
    if (dbTicketTypes.length === 0 && Array.isArray(site.ticketTypes)) {
      dbTicketTypes = site.ticketTypes.filter((t) => seenTicketTypeIds.has(t.id));
    }

    if (dbTicketTypes.length !== seenTicketTypeIds.size) {
      return NextResponse.json(
        { error: "One or more selected ticket types are invalid for this destination." },
        { status: 400 }
      );
    }

    const ticketMap = new Map(dbTicketTypes.map((t) => [t.id, t]));
    let calculatedTotal = 0;
    const validItems = [];

    for (const item of parsedItems) {
      const tType = ticketMap.get(item.ticketTypeId);
      if (!tType) {
        return NextResponse.json(
          { error: "One or more selected ticket types are invalid for this destination." },
          { status: 400 }
        );
      }
      calculatedTotal += tType.price * item.quantity;
      validItems.push({
        id: item.ticketTypeId,
        ticketTypeId: item.ticketTypeId,
        quantity: item.quantity,
        ticketType: {
          id: tType.id,
          name: tType.name,
          price: tType.price,
        },
      });
    }

    // Step C: Atomically increment booked count with capacity guard
    await incrementSlotBooked(numericSlotId, totalQuantity, slot.capacity);

    // Step D: Generate unique alphanumeric booking reference
    const prefix = (site.slug || "MON")
      .replace(/[^a-zA-Z]/g, "")
      .slice(0, 3)
      .toUpperCase() || "MON";

    let bookingCode = "";
    let isUnique = false;
    let attempts = 0;

    while (!isUnique && attempts < 20) {
      attempts++;
      const randomSuffix = Math.floor(100000 + Math.random() * 900000);
      const candidateCode = `HS-${prefix}-${randomSuffix}`;
      const existing = await getBookingByCode(candidateCode);
      if (!existing) {
        bookingCode = candidateCode;
        isUnique = true;
      }
    }

    if (!isUnique) {
      const timestampPart = Date.now().toString(36).toUpperCase().slice(-5);
      const randomLetter = String.fromCharCode(65 + Math.floor(Math.random() * 26));
      bookingCode = `HS-${prefix}-${timestampPart}${randomLetter}`;
    }

    // Step E: Generate cryptographically signed QR Token
    const qrToken = generateQrToken({
      bookingCode,
      siteId: numericSiteId,
      slotId: numericSlotId,
      totalTickets: totalQuantity,
    });

    // Step F: Create Booking in MongoDB
    const newBooking = await createBooking({
      userId: currentUser.id,
      siteId: numericSiteId,
      slotId: numericSlotId,
      bookingCode,
      qrToken,
      totalAmount: calculatedTotal,
      status: "CONFIRMED",
      items: validItems,
      site: {
        id: site.id,
        name: site.name,
        slug: site.slug,
        city: site.city,
        state: site.state,
        imageUrl: site.imageUrl,
      },
      slot: {
        id: slot.id,
        date: slot.date,
        startTime: slot.startTime,
        endTime: slot.endTime,
        capacity: slot.capacity,
        booked: slot.booked + totalQuantity,
        checkedIn: slot.checkedIn || 0,
      },
      user: {
        id: currentUser.id,
        name: currentUser.name,
        email: currentUser.email,
      },
    });

    return NextResponse.json(
      {
        message: "Reservation confirmed successfully!",
        booking: newBooking,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/bookings Error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to process ticket reservation." },
      { status: 400 }
    );
  }
}

// PATCH: Cancel reservation and release slot capacity atomically
export async function PATCH(request) {
  try {
    const currentUser = getCurrentUser();
    if (!currentUser) {
      return NextResponse.json(
        { error: "Authentication required." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { bookingId } = body;

    if (!bookingId) {
      return NextResponse.json(
        { error: "bookingId is required." },
        { status: 400 }
      );
    }

    const numericBookingId = parseInt(bookingId, 10);
    const booking = await getBookingById(numericBookingId);

    if (!booking) {
      return NextResponse.json(
        { error: "Booking not found." },
        { status: 404 }
      );
    }

    // Check permission: Owner or Admin
    if (booking.userId !== currentUser.id && currentUser.role !== "ADMIN") {
      return NextResponse.json(
        { error: "You do not have permission to cancel this booking." },
        { status: 403 }
      );
    }

    if (booking.status === "CANCELLED") {
      return NextResponse.json(
        { error: "This booking is already cancelled." },
        { status: 400 }
      );
    }

    if (booking.status === "USED") {
      return NextResponse.json(
        { error: "Cannot cancel an already-used ticket admission pass." },
        { status: 400 }
      );
    }

    // Calculate total seats to release
    const seatsToRelease = (booking.items || []).reduce(
      (sum, item) => sum + (item.quantity || 1),
      0
    );

    // Decrement booked count on slot
    await decrementSlotBooked(booking.slotId, seatsToRelease);

    // Update booking status
    const updated = await updateBookingStatus(numericBookingId, "CANCELLED");

    return NextResponse.json({
      message: "Booking successfully cancelled and seats released.",
      booking: updated,
    });
  } catch (error) {
    console.error("PATCH /api/bookings Error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to cancel reservation." },
      { status: 400 }
    );
  }
}
