// frontend/src/app/api/planner/saved-plans/[id]/route.js
// REST Endpoint: Update or Delete a Saved Heritage Plan

import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import {
  updateSavedPlan,
  deleteSavedPlan,
} from "@/lib/conciergeStorageService";

export async function PATCH(request, { params }) {
  try {
    const user = getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: "Unauthorized. Please log in." }, { status: 401 });
    }

    const { id } = params;
    const body = await request.json();

    const result = await updateSavedPlan({
      planId: id,
      userId: user.id,
      title: body.title ?? null,
      targetDate: body.targetDate ?? null,
      timeSlot: body.timeSlot ?? null,
      visitorSummary: body.visitorSummary ?? null,
      crowdRecommendation: body.crowdRecommendation ?? null,
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("PATCH /api/planner/saved-plans/[id] Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const user = getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: "Unauthorized. Please log in." }, { status: 401 });
    }

    const { id } = params;
    const result = await deleteSavedPlan({
      planId: id,
      userId: user.id,
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("DELETE /api/planner/saved-plans/[id] Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
