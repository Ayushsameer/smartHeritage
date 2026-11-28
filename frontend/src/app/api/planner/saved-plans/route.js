// frontend/src/app/api/planner/saved-plans/route.js
// REST Endpoint: Manage User's Saved Heritage Plans

import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import {
  listUserSavedPlans,
  createSavedPlan,
} from "@/lib/conciergeStorageService";

export async function GET() {
  try {
    const user = getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: "Unauthorized. Please log in." }, { status: 401 });
    }

    const plans = await listUserSavedPlans({ userId: user.id });

    return NextResponse.json({
      success: true,
      plans,
    });
  } catch (error) {
    console.error("GET /api/planner/saved-plans Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const user = getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: "Unauthorized. Please log in." }, { status: 401 });
    }

    const body = await request.json();
    const {
      conversationId = null,
      title,
      siteSlug,
      siteName,
      category = null,
      targetDate,
      timeSlot = null,
      visitorSummary = null,
      crowdRecommendation = null,
      relatedBookingCode = null,
    } = body;

    if (!siteSlug || !siteName || !targetDate) {
      return NextResponse.json(
        { success: false, error: "Destination name, slug, and visiting date are required." },
        { status: 400 }
      );
    }

    const plan = await createSavedPlan({
      userId: user.id,
      conversationId,
      title,
      siteSlug,
      siteName,
      category,
      targetDate,
      timeSlot,
      visitorSummary,
      crowdRecommendation,
      relatedBookingCode,
    });

    return NextResponse.json({
      success: true,
      plan,
    });
  } catch (error) {
    console.error("POST /api/planner/saved-plans Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
