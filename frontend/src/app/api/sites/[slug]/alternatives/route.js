// frontend/src/app/api/sites/[slug]/alternatives/route.js
// REST Endpoint: Returns ranked less-crowded alternative destinations
// Preserves tourist architectural/historical intent (dynasty, category, era)
// Multi-objective optimization: Intent (30%), Crowd Delta (25%), Distance (20%), Time Feasibility (15%), Tickets (10%)

import { NextResponse } from "next/server";
import { getLessCrowdedAlternatives } from "@/lib/alternatives";
import { getSiteLiveStats } from "@/lib/liveSimulator";
import { getDestinationBySlug } from "@/lib/destinationService";

export async function GET(request, { params }) {
  try {
    const { slug } = params;
    const { searchParams } = new URL(request.url);

    const site = await getDestinationBySlug(slug);

    if (!site) {
      return NextResponse.json({ error: "Destination not found" }, { status: 404 });
    }

    // Determine current occupancy (from live telemetry or user query override)
    let currentOccupancy = 75;
    const queryOccupancy = searchParams.get("occupancy");
    if (queryOccupancy && !isNaN(parseInt(queryOccupancy, 10))) {
      currentOccupancy = parseInt(queryOccupancy, 10);
    } else {
      try {
        const stats = await getSiteLiveStats(site.id);
        if (stats && typeof stats.occupancyPercent === "number") {
          currentOccupancy = stats.occupancyPercent;
        }
      } catch (e) {}
    }

    // Optional simulated hour of visit
    const queryHour = searchParams.get("hour");
    let customVisitTimeMinutes = null;
    if (queryHour && !isNaN(parseInt(queryHour, 10))) {
      customVisitTimeMinutes = parseInt(queryHour, 10) * 60;
    }

    const limit = parseInt(searchParams.get("limit"), 10) || 3;

    const alternatives = await getLessCrowdedAlternatives(site.id, currentOccupancy, {
      limit,
      customVisitTimeMinutes,
    });

    return NextResponse.json({
      success: true,
      currentSite: {
        id: site.id,
        name: site.name,
        slug: site.slug,
        city: site.city,
        state: site.state,
        dynasty: site.dynasty,
        category: site.category,
        openingTime: site.openingTime,
        closingTime: site.closingTime,
        currentOccupancy,
        isCongested: currentOccupancy >= 65,
      },
      evaluationFactors: {
        architecturalIntentWeight: "30%",
        crowdReliefWeight: "25%",
        distanceAndTransitWeight: "20%",
        operatingHoursFeasibilityWeight: "15%",
        ticketAvailabilityWeight: "10%",
      },
      alternatives,
    });
  } catch (error) {
    console.error("GET /api/sites/[slug]/alternatives Error:", error);
    return NextResponse.json(
      { error: "Failed to calculate heritage-aware alternatives." },
      { status: 500 }
    );
  }
}
