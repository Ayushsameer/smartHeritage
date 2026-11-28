// frontend/src/app/api/assistant/storyteller/route.js
// REST Endpoint: Destination-specific AI Heritage Storyteller
// Returns grounded historical narratives, architectural deep-dives, kid-friendly explanations,
// and verified source attribution (ASI / UNESCO) in English and Hindi.

import { NextResponse } from "next/server";
import { generateStorytellerResponse } from "@/lib/storytellerEngine";
import { getDestinationById, getDestinationBySlug } from "@/lib/destinationService";

export async function POST(request) {
  try {
    const body = await request.json();
    const { siteId, siteSlug, question = "", mode = "storyteller", language = "en" } = body;

    let site = null;

    if (siteId) {
      const numericId = parseInt(siteId, 10);
      if (!isNaN(numericId)) {
        site = await getDestinationById(numericId);
      }
    }

    if (!site && siteSlug) {
      site = await getDestinationBySlug(siteSlug);
    }

    // Default to first site if none specified (for global queries)
    if (!site) {
      site = await getDestinationBySlug("taj-mahal");
    }

    if (!site) {
      return NextResponse.json(
        { error: "Heritage destination not found." },
        { status: 404 }
      );
    }

    const result = await generateStorytellerResponse({
      site,
      question,
      mode,
      language,
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("POST /api/assistant/storyteller Error:", error);
    return NextResponse.json(
      { error: "Failed to generate heritage story." },
      { status: 500 }
    );
  }
}
