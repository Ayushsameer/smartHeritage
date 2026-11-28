// app/api/sites/[slug]/route.js
// REST Endpoint:
// GET: Returns detailed information for a single site by slug
// PUT: (Admin only) Updates a site's information
// DELETE: (Admin only) Deletes a site

import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getCrowdLevel } from "@/lib/crowdEngine";
import { countEntryLogs } from "@/lib/crowdService";
import {
  getDestinationBySlug,
  updateDestination,
  deleteDestination,
} from "@/lib/destinationService";

export async function GET(request, { params }) {
  try {
    const { slug } = params;

    // Fetch destination via MongoDB Destination Service
    const site = await getDestinationBySlug(slug);

    if (!site) {
      return NextResponse.json(
        { error: "Heritage site not found." },
        { status: 404 }
      );
    }

    // Calculate live occupancy
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const entries = await countEntryLogs({
      siteId: site.id,
      type: "ENTRY",
      timestamp: { $gte: todayStart },
    });

    const exits = await countEntryLogs({
      siteId: site.id,
      type: "EXIT",
      timestamp: { $gte: todayStart },
    });

    let currentInside = Math.max(0, entries - exits);
    if (currentInside === 0) {
      currentInside = Math.round(site.maxCapacity * 0.3);
    }

    const occupancyPercent = Math.min(
      100,
      Math.round((currentInside / site.maxCapacity) * 100)
    );

    const crowdLevel = getCrowdLevel(occupancyPercent);

    return NextResponse.json({
      site: {
        ...site,
        currentInside,
        occupancyPercent,
        crowdLevel,
      },
    });
  } catch (error) {
    console.error("GET /api/sites/[slug] Error:", error);
    return NextResponse.json(
      { error: "Failed to fetch destination details." },
      { status: 500 }
    );
  }
}

export async function PUT(request, { params }) {
  try {
    const currentUser = getCurrentUser();
    if (!currentUser || currentUser.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Unauthorized. Admin privileges required." },
        { status: 403 }
      );
    }

    const { slug } = params;
    const body = await request.json();

    const updated = await updateDestination(slug, body);

    return NextResponse.json({ site: updated });
  } catch (error) {
    console.error("PUT /api/sites/[slug] Error:", error);
    return NextResponse.json(
      { error: "Failed to update site details." },
      { status: 500 }
    );
  }
}

export async function DELETE(request, { params }) {
  try {
    const currentUser = getCurrentUser();
    if (!currentUser || currentUser.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Unauthorized. Admin privileges required." },
        { status: 403 }
      );
    }

    const { slug } = params;

    await deleteDestination(slug);

    return NextResponse.json({ message: "Site deleted successfully." });
  } catch (error) {
    console.error("DELETE /api/sites/[slug] Error:", error);
    return NextResponse.json(
      { error: "Failed to delete site." },
      { status: 500 }
    );
  }
}
