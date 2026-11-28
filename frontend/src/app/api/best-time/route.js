// app/api/best-time/route.js
// REST Endpoint: Destination-Specific Best Time to Visit Recommendations
// Returns independently calculated multi-factor visit window recommendations for all 16 heritage sites.

import { NextResponse } from "next/server";
import { getBestTimeToVisitRecommendations } from "@/lib/slotRecommender";

export const dynamic = "force-dynamic";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const dateParam = searchParams.get("date");

    const data = await getBestTimeToVisitRecommendations(dateParam, { skipAi: true });

    return NextResponse.json({
      success: true,
      ...data,
    });
  } catch (error) {
    console.error("GET /api/best-time Error:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to calculate destination-specific visit recommendations.",
        details: error.message,
      },
      { status: 500 }
    );
  }
}
