// app/api/sites/route.js
// REST Endpoint:
// GET: Returns all heritage sites with starting price and current live crowd status
// POST: (Admin only) Creates a new heritage site

import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getAllCrowdStates } from "@/lib/crowdDataService";
import { getEligibleLeastCrowded } from "@/lib/leastCrowdedFilter";
import { createDestination } from "@/lib/destinationService";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const testClock = searchParams.get("testClock");

    // Authoritative destination-specific crowd states across all registered destinations
    const enrichedSites = await getAllCrowdStates({ skipDeltaSimulation: true, testClock });
    const leastCrowded = getEligibleLeastCrowded(enrichedSites, 3);

    return NextResponse.json({ sites: enrichedSites, leastCrowded });
  } catch (error) {
    console.error("GET /api/sites Error:", error);
    return NextResponse.json(
      { error: "Failed to fetch heritage destinations." },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    // 1. Authorization: Only ADMIN users can create new heritage sites
    const currentUser = getCurrentUser();
    if (!currentUser || currentUser.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Unauthorized. Admin privileges required." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const {
      name,
      slug,
      city,
      state,
      latitude,
      longitude,
      category,
      shortDescription,
      history,
      builtYear,
      dynasty,
      isUnesco,
      openingTime,
      closingTime,
      maxCapacity,
      imageUrl,
    } = body;

    // 2. Validate essential fields
    if (!name || !city || !state || !maxCapacity) {
      return NextResponse.json(
        { error: "Name, city, state, and max capacity are mandatory." },
        { status: 400 }
      );
    }

    // Generate slug if not provided
    const siteSlug = (
      slug || name.toLowerCase().replace(/[^a-z0-9]+/g, "-")
    ).replace(/(^-|-$)/g, "");

    // 3. Create destination via MongoDB Destination Service
    const newSite = await createDestination({
      name,
      slug: siteSlug,
      city,
      state,
      latitude,
      longitude,
      category,
      shortDescription,
      history,
      builtYear,
      dynasty,
      isUnesco,
      openingTime,
      closingTime,
      maxCapacity,
      imageUrl,
    });

    return NextResponse.json({ site: newSite }, { status: 201 });
  } catch (error) {
    console.error("POST /api/sites Error:", error);
    return NextResponse.json(
      { error: "Failed to create heritage destination." },
      { status: 500 }
    );
  }
}
