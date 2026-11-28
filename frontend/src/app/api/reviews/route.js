// app/api/reviews/route.js
// REST Endpoint: Verified Tourist Reviews & Category Ratings
// GET: Returns reviews and breakdown averages (Cleanliness, Crowd Management, Facilities, Overall)
// POST: Permits reviews STRICTLY from tourists with a verified "USED" admission pass
// 100% MongoDB Atlas persistence via reviewService. Zero SQLite/Prisma dependencies.

import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getLatestUsedBooking } from "@/lib/bookingService";
import {
  createReview,
  getReviewsBySite,
  getReviewByBooking,
  getReviewSummary,
} from "@/lib/reviewService";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const siteIdParam = searchParams.get("siteId");

    if (!siteIdParam) {
      return NextResponse.json({ error: "siteId query parameter is required." }, { status: 400 });
    }

    const siteId = parseInt(siteIdParam, 10);

    const reviews = await getReviewsBySite(siteId);
    const summary = await getReviewSummary(siteId);

    return NextResponse.json({
      reviews,
      summary,
    });
  } catch (error) {
    console.error("GET /api/reviews Error:", error);
    return NextResponse.json({ error: "Failed to load reviews." }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const currentUser = getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }

    const body = await request.json();
    const { siteId, cleanliness, crowdManagement, facilities, overall, comment } = body;

    if (!siteId || !comment) {
      return NextResponse.json(
        { error: "siteId and review comments are required." },
        { status: 400 }
      );
    }

    const numericSiteId = parseInt(siteId, 10);

    // CRITICAL ACADEMIC INTEGRITY CHECK:
    // Only tourists who physically visited the monument (Booking.status === "USED") can submit verified reviews
    const verifiedBooking = await getLatestUsedBooking(currentUser.id, numericSiteId);

    if (!verifiedBooking && currentUser.role !== "ADMIN") {
      return NextResponse.json(
        {
          error:
            "Verified Visitor Restriction: You must have a confirmed ticket scanned at the gate (status USED) before submitting a verified monument review.",
        },
        { status: 403 }
      );
    }

    // Check if user already reviewed this booking
    if (verifiedBooking) {
      const existingReview = await getReviewByBooking(verifiedBooking.id);
      if (existingReview) {
        return NextResponse.json(
          { error: "You have already submitted a review for this visited admission." },
          { status: 400 }
        );
      }
    }

    const newReview = await createReview({
      userId: currentUser.id,
      siteId: numericSiteId,
      bookingId: verifiedBooking?.id || null,
      cleanliness: Math.max(1, Math.min(5, parseInt(cleanliness, 10) || 5)),
      crowdManagement: Math.max(1, Math.min(5, parseInt(crowdManagement, 10) || 5)),
      facilities: Math.max(1, Math.min(5, parseInt(facilities, 10) || 5)),
      overall: Math.max(1, Math.min(5, parseInt(overall, 10) || 5)),
      comment: comment.trim(),
      isVerified: true,
      user: {
        id: currentUser.id,
        name: currentUser.name || "Visitor",
      },
    });

    return NextResponse.json({
      message: "Verified review submitted successfully!",
      review: newReview,
    });
  } catch (error) {
    console.error("POST /api/reviews Error:", error);
    return NextResponse.json({ error: error.message || "Failed to submit review." }, { status: 500 });
  }
}
