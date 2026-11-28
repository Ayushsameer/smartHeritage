// app/api/live/[siteId]/route.js
// REST Endpoint: Returns simulated real-time visitor stats and 30-point live line chart history
// Polled by useLiveStats hook every 3-5 seconds

import { NextResponse } from "next/server";
import { getCrowdState } from "@/lib/crowdDataService";

export async function GET(request, { params }) {
  try {
    const { siteId } = params;
    const { searchParams } = new URL(request.url);
    const testClock = searchParams.get("testClock");

    const stats = await getCrowdState(siteId, { testClock });

    if (!stats) {
      return NextResponse.json(
        { error: "Heritage destination not found." },
        { status: 404 }
      );
    }

    return NextResponse.json(stats);
  } catch (error) {
    console.error("GET /api/live/[siteId] Error:", error);
    return NextResponse.json(
      { error: "Failed to retrieve real-time visitor telemetry." },
      { status: 500 }
    );
  }
}
