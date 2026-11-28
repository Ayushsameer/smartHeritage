// app/api/slots/route.js
// REST Endpoint for Time Slots
// GET: Retrieves slots with multi-objective recommendations, crowd chips, weather comfort, and green hours
// POST: (Admin only) Creates single or bulk slots for date ranges

import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getPredictiveCrowdForecast } from "@/lib/forecast";
import { getSiteWeather } from "@/lib/weather";
import { rankRecommendedSlots } from "@/lib/slotRecommender";
import { getDestinationById, getDestinationBySlug } from "@/lib/destinationService";
import {
  getSlotsBySiteAndDate,
  createTimeSlot,
  createManySlots,
  autoInitializeDefaultSlots,
} from "@/lib/bookingService";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const siteIdParam = searchParams.get("siteId");
    const dateParam = searchParams.get("date");
    const timeOfDay = searchParams.get("timeOfDay"); // "morning" | "afternoon" | "evening"
    const avoidHeat = searchParams.get("avoidHeat") === "true";
    const familyWithKids = searchParams.get("familyWithKids") === "true";

    if (!siteIdParam) {
      return NextResponse.json(
        { error: "siteId query parameter is required." },
        { status: 400 }
      );
    }

    // Look up site by ID or slug via MongoDB Destination Service
    let site = null;
    const numericSiteId = parseInt(siteIdParam, 10);
    if (!isNaN(numericSiteId)) {
      site = await getDestinationById(numericSiteId);
    }
    if (!site && typeof siteIdParam === "string") {
      site = await getDestinationBySlug(siteIdParam);
    }

    if (!site) {
      return NextResponse.json({ error: "Site not found" }, { status: 404 });
    }

    const targetDate = dateParam || new Date().toISOString().split("T")[0];
    const todayStr = new Date().toISOString().split("T")[0];
    const isPastDate = targetDate < todayStr;

    // Past dates are view-only for historical crowd analysis; no new bookings permitted
    if (isPastDate) {
      let forecastData = null;
      try {
        forecastData = await getPredictiveCrowdForecast(site.id, targetDate);
      } catch (e) {
        console.warn("Historical forecast fetch warning:", e.message);
      }

      return NextResponse.json({
        date: targetDate,
        siteId: site.id,
        isPastDate: true,
        bookable: false,
        message: "Past dates are available for historical crowd analysis only. New ticket reservations cannot be made for past dates.",
        pastDateNotice: "Past dates are available for historical crowd analysis only. New ticket reservations cannot be made for past dates.",
        slots: [],
        topRecommendations: [],
        forecastData,
      });
    }

    let slots = await getSlotsBySiteAndDate(site.id, targetDate);

    // Auto-initialize standard operating slots if booking a future date not yet pre-seeded
    if (slots.length === 0) {
      slots = await autoInitializeDefaultSlots(site, targetDate);
    }

    // 1. Fetch forecast & weather for smart slot ranking
    let forecastData = null;
    let weatherData = null;
    try {
      [forecastData, weatherData] = await Promise.all([
        getPredictiveCrowdForecast(site.id, targetDate),
        getSiteWeather(site.latitude, site.longitude, targetDate),
      ]);
    } catch (e) {
      console.warn("Forecast/Weather fetch warning in slots API:", e.message);
    }

    // 2. Multi-objective rank and score slots considering preferences, operating hours, crowd, and weather
    const scoredSlots = rankRecommendedSlots(
      slots,
      forecastData,
      weatherData,
      {
        timeOfDay,
        avoidHeat,
        familyWithKids,
        site,
      },
      site
    );

    // Enrich with status labels and badge classes
    const enrichedSlots = scoredSlots.map((slot) => {
      const seatsLeft = Math.max(0, slot.capacity - slot.booked);
      let status = "AVAILABLE";
      let statusLabel = "Available";
      let badgeClass = "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800";

      if (slot.isOutsideHours) {
        status = "OUTSIDE_HOURS";
        statusLabel = slot.outsideReason || "Closed / Outside Hours";
        badgeClass = "bg-stone-200 text-stone-700 dark:bg-stone-800 dark:text-stone-300 border border-stone-300 dark:border-stone-700";
      } else if (slot.booked >= slot.capacity || seatsLeft <= 0) {
        status = "FULL";
        statusLabel = "Sold Out";
        badgeClass = "bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300 border border-rose-200 dark:border-rose-850";
      } else if (slot.booked >= slot.capacity * 0.8) {
        status = "FILLING_FAST";
        statusLabel = "Filling Fast";
        badgeClass = "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-200 dark:border-amber-850";
      }

      return {
        ...slot,
        seatsLeft,
        status,
        statusLabel,
        badgeClass,
      };
    });

    const topRecommendations = enrichedSlots.filter((s) => s.isRecommended);

    return NextResponse.json({
      date: targetDate,
      siteId: site.id,
      isPastDate: false,
      bookable: true,
      site: {
        id: site.id,
        slug: site.slug,
        name: site.name,
        city: site.city,
        state: site.state,
        openingTime: site.openingTime,
        closingTime: site.closingTime,
        maxCapacity: site.maxCapacity,
      },
      activePreferences: {
        timeOfDay: timeOfDay || "all",
        avoidHeat,
        familyWithKids,
      },
      slots: enrichedSlots,
      topRecommendations,
      forecastData,
      weatherSummary: weatherData ? {
        temperature: weatherData.temperature,
        description: weatherData.description,
        comfort: weatherData.comfort,
      } : null,
    });
  } catch (error) {
    console.error("GET /api/slots Error:", error);
    return NextResponse.json(
      { error: "Failed to fetch time slots." },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const currentUser = getCurrentUser();
    if (!currentUser || currentUser.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Unauthorized. Admin privileges required." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { siteId, mode, date, startTime, endTime, capacity, startDate, endDate } = body;

    if (!siteId) {
      return NextResponse.json(
        { error: "siteId is required." },
        { status: 400 }
      );
    }

    const numericSiteId = parseInt(siteId, 10);

    // Single Slot Creation
    if (mode === "single" || (!startDate && date)) {
      if (!date || !startTime || !endTime || !capacity) {
        return NextResponse.json(
          { error: "date, startTime, endTime, and capacity are required." },
          { status: 400 }
        );
      }

      try {
        const slot = await createTimeSlot({
          siteId: numericSiteId,
          date,
          startTime,
          endTime,
          capacity: parseInt(capacity, 10),
          booked: 0,
          checkedIn: 0,
        });

        return NextResponse.json({ slot }, { status: 201 });
      } catch (createError) {
        return NextResponse.json(
          { error: "Failed to create slot: " + createError.message },
          { status: 409 }
        );
      }
    }

    // Bulk Slot Creation for Date Range
    if (mode === "bulk" || (startDate && endDate)) {
      const defaultSlots = [
        { startTime: "08:00 AM", endTime: "10:00 AM" },
        { startTime: "10:00 AM", endTime: "12:00 PM" },
        { startTime: "12:00 PM", endTime: "02:00 PM" },
        { startTime: "02:00 PM", endTime: "04:00 PM" },
        { startTime: "04:00 PM", endTime: "06:00 PM" },
      ];

      const start = new Date(startDate);
      const end = new Date(endDate);
      const slotCap = parseInt(capacity, 10) || 500;
      const candidates = [];

      for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
        const dateStr = d.toISOString().split("T")[0];

        for (const tmpl of defaultSlots) {
          candidates.push({
            siteId: numericSiteId,
            date: dateStr,
            startTime: tmpl.startTime,
            endTime: tmpl.endTime,
            capacity: slotCap,
            booked: 0,
            checkedIn: 0,
          });
        }
      }

      const createdSlots = await createManySlots(candidates);

      return NextResponse.json({
        message: `Successfully generated ${createdSlots.length} slots.`,
        count: createdSlots.length,
      });
    }

    return NextResponse.json(
      { error: "Invalid slot creation parameters." },
      { status: 400 }
    );
  } catch (error) {
    console.error("POST /api/slots Error:", error);
    return NextResponse.json(
      { error: "Failed to generate time slots." },
      { status: 500 }
    );
  }
}
