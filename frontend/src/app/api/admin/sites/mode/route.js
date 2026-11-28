// app/api/admin/sites/mode/route.js
// REST Endpoint: Sets a destination's real-time telemetry mode (SIMULATED | REAL | HYBRID)

import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { updateDestinationMode } from "@/lib/destinationService";

export async function PUT(request) {
  try {
    const currentUser = getCurrentUser();
    if (!currentUser || currentUser.role !== "ADMIN") {
      return NextResponse.json({ error: "Admin access required." }, { status: 403 });
    }

    const body = await request.json();
    const { siteId, dataMode } = body;

    if (!siteId || !dataMode) {
      return NextResponse.json(
        { error: "siteId and dataMode (SIMULATED, REAL, or HYBRID) are required." },
        { status: 400 }
      );
    }

    const validModes = ["SIMULATED", "REAL", "HYBRID"];
    if (!validModes.includes(dataMode.toUpperCase())) {
      return NextResponse.json(
        { error: "Invalid dataMode. Must be SIMULATED, REAL, or HYBRID." },
        { status: 400 }
      );
    }

    const updatedSite = await updateDestinationMode(parseInt(siteId, 10), dataMode.toUpperCase());

    if (!updatedSite) {
      return NextResponse.json({ error: "Destination not found." }, { status: 404 });
    }

    return NextResponse.json({
      message: `Site data mode updated to ${updatedSite.dataMode}`,
      site: updatedSite,
    });
  } catch (error) {
    console.error("PUT /api/admin/sites/mode Error:", error);
    return NextResponse.json(
      { error: "Failed to update destination telemetry mode." },
      { status: 500 }
    );
  }
}
