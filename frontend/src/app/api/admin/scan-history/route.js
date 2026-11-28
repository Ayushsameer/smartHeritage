// app/api/admin/scan-history/route.js
// REST Endpoint: Gate Turnstile Scan History & Audit Trail (Admin only)
// GET: Returns filterable ScanLog list by site, volunteer, and result status

import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getRecentScanLogs } from "@/lib/bookingService";

export async function GET(request) {
  try {
    const currentUser = getCurrentUser();
    if (!currentUser || currentUser.role !== "ADMIN") {
      return NextResponse.json({ error: "Admin access required." }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const siteIdParam = searchParams.get("siteId");
    const resultParam = searchParams.get("result");
    const volunteerIdParam = searchParams.get("volunteerId");

    const filter = {};
    if (siteIdParam && siteIdParam !== "ALL") {
      filter.siteId = parseInt(siteIdParam, 10);
    }
    if (resultParam && resultParam !== "ALL") {
      filter.result = resultParam;
    }
    if (volunteerIdParam && volunteerIdParam !== "ALL") {
      filter.volunteerId = parseInt(volunteerIdParam, 10);
    }

    const scanLogs = await getRecentScanLogs(filter, 100);

    return NextResponse.json({ scanLogs });
  } catch (error) {
    console.error("GET /api/admin/scan-history Error:", error);
    return NextResponse.json(
      { error: "Failed to retrieve scan history audit logs." },
      { status: 500 }
    );
  }
}
