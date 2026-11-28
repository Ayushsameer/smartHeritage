// app/api/crowd/[siteId]/route.js
// REST Endpoint: Returns predictive multi-factor crowd intelligence,
// prediction confidence intervals (min/max bands), weather impact, and optimal visit window

import { NextResponse } from "next/server";
import { getPredictiveCrowdForecast } from "@/lib/forecast";
import { getDestinationById, getDestinationBySlug } from "@/lib/destinationService";

export async function GET(request, { params }) {
  try {
    const { siteId } = params;
    const { searchParams } = new URL(request.url);
    const dateParam = searchParams.get("date");

    // Look up site by numeric ID or by slug
    let site = null;
    const numericId = parseInt(siteId, 10);
    if (!isNaN(numericId)) {
      site = await getDestinationById(numericId);
    }
    if (!site && typeof siteId === "string") {
      site = await getDestinationBySlug(siteId);
    }

    if (!site) {
      return NextResponse.json({ error: "Heritage destination not found." }, { status: 404 });
    }

    const forecastData = await getPredictiveCrowdForecast(site.id, dateParam);

    return NextResponse.json(forecastData);
  } catch (error) {
    console.error("GET /api/crowd/[siteId] Error:", error);
    return NextResponse.json(
      { error: "Failed to generate crowd forecast." },
      { status: 500 }
    );
  }
}
