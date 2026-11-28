// app/api/auth/me/route.js
// Returns the currently logged in user from session cookie with fresh DB state

import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { findUserById } from "@/lib/userService";
import { getDestinationById } from "@/lib/destinationService";

export async function GET() {
  const tokenUser = getCurrentUser();
  if (!tokenUser) {
    return NextResponse.json({ user: null });
  }

  try {
    const dbUser = await findUserById(tokenUser.id);

    if (!dbUser || dbUser.isActive === false) {
      return NextResponse.json({ user: null });
    }

    let assignedSiteName = dbUser.assignedSiteName || dbUser.assignedSite?.name || null;
    if (!assignedSiteName && dbUser.assignedSiteId) {
      const dest = await getDestinationById(dbUser.assignedSiteId);
      if (dest) assignedSiteName = dest.name;
    }

    const safeUser = {
      id: dbUser.id,
      name: dbUser.name,
      email: dbUser.email,
      role: dbUser.role,
      assignedSiteId: dbUser.assignedSiteId,
      assignedGate: dbUser.assignedGate,
      assignedSiteName,
      isActive: dbUser.isActive !== false,
    };

    return NextResponse.json({ user: safeUser });
  } catch (err) {
    return NextResponse.json({ user: tokenUser });
  }
}
