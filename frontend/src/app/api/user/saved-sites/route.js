// frontend/src/app/api/user/saved-sites/route.js
// REST Endpoint: Manage User's Bookmarked Destinations with 100% MongoDB Atlas Persistence
// Zero SQLite fallbacks, zero dual-writes. Pure MongoDB single source of truth.

import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import {
  getUserSavedSlugs,
  saveUserSite,
  removeUserSite,
  isSiteSaved,
} from "@/lib/savedSitesService";

export async function GET(request) {
  try {
    const user = getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: true, savedSlugs: [] });
    }

    const savedSlugs = await getUserSavedSlugs(user.id);
    return NextResponse.json({ success: true, savedSlugs });
  } catch (error) {
    console.error("GET /api/user/saved-sites Error:", error);
    return NextResponse.json({ success: true, savedSlugs: [] });
  }
}

export async function POST(request) {
  try {
    const user = getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: "Authentication required" }, { status: 401 });
    }

    const body = await request.json();
    const { slug, action = "toggle" } = body;

    if (!slug) {
      return NextResponse.json({ success: false, error: "Site slug is required" }, { status: 400 });
    }

    const cleanSlug = String(slug).trim();
    const alreadySaved = await isSiteSaved(user.id, cleanSlug);
    let isSaved = false;

    if (action === "remove" || (action === "toggle" && alreadySaved)) {
      await removeUserSite(user.id, cleanSlug);
      isSaved = false;
    } else {
      await saveUserSite(user.id, cleanSlug);
      isSaved = true;
    }

    const savedSlugs = await getUserSavedSlugs(user.id);

    return NextResponse.json({
      success: true,
      slug: cleanSlug,
      isSaved,
      savedSlugs,
    });
  } catch (error) {
    console.error("POST /api/user/saved-sites Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
