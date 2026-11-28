// app/api/admin/volunteers/route.js
// REST Endpoint: Volunteer / Staff Management (Admin only)
// Converted to exclusive MongoDB Atlas persistence (Phase 1).
// GET: Returns all volunteers with their assigned site and gate
// POST: Registers a new volunteer directly in MongoDB
// PUT: Updates volunteer profile, assignment, or active status directly in MongoDB

import { NextResponse } from "next/server";
import { getCurrentUser, hashPassword } from "@/lib/auth";
import { getAllUsers, findUserByEmail, createUser, updateUser } from "@/lib/userService";
import { getDestinationById } from "@/lib/destinationService";

export async function GET() {
  try {
    const currentUser = getCurrentUser();
    if (!currentUser || currentUser.role !== "ADMIN") {
      return NextResponse.json({ error: "Admin access required." }, { status: 403 });
    }

    const volunteers = await getAllUsers({ role: "VOLUNTEER" });

    // Populate assigned site details
    const populated = await Promise.all(
      volunteers.map(async (v) => {
        let assignedSite = null;
        if (v.assignedSiteId) {
          const site = await getDestinationById(v.assignedSiteId);
          if (site) {
            assignedSite = { id: site.id, name: site.name, city: site.city };
          }
        }
        return {
          ...v,
          assignedSite,
          _count: { scanLogs: 0 },
        };
      })
    );

    return NextResponse.json({ volunteers: populated });
  } catch (error) {
    console.error("GET /api/admin/volunteers Error:", error);
    return NextResponse.json({ error: error.message || "Failed to load volunteers." }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const currentUser = getCurrentUser();
    if (!currentUser || currentUser.role !== "ADMIN") {
      return NextResponse.json({ error: "Admin access required." }, { status: 403 });
    }

    const body = await request.json();
    const { name, email, password, assignedSiteId, assignedGate, isActive } = body;

    if (!name || !email || !password) {
      return NextResponse.json(
        { error: "Name, email, and password are required." },
        { status: 400 }
      );
    }

    const existing = await findUserByEmail(email.toLowerCase().trim());
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    let assignedSiteName = null;
    const siteIdNum = assignedSiteId ? parseInt(assignedSiteId, 10) : null;
    if (siteIdNum) {
      const site = await getDestinationById(siteIdNum);
      if (site) assignedSiteName = site.name;
    }

    const hashedPassword = await hashPassword(password);

    const volunteer = await createUser({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      role: "VOLUNTEER",
      assignedSiteId: siteIdNum,
      assignedGate: assignedGate || "Main Gate Turnstile A",
      assignedSiteName,
      isActive: isActive !== undefined ? Boolean(isActive) : true,
    });

    return NextResponse.json({ volunteer }, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/volunteers Error:", error);
    return NextResponse.json({ error: error.message || "Failed to create volunteer." }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const currentUser = getCurrentUser();
    if (!currentUser || currentUser.role !== "ADMIN") {
      return NextResponse.json({ error: "Admin access required." }, { status: 403 });
    }

    const body = await request.json();
    const { id, name, assignedSiteId, assignedGate, isActive, password } = body;

    if (!id) {
      return NextResponse.json({ error: "Volunteer ID is required." }, { status: 400 });
    }

    const updateData = {};
    if (name !== undefined) updateData.name = name.trim();
    if (assignedGate !== undefined) updateData.assignedGate = assignedGate;
    if (isActive !== undefined) updateData.isActive = Boolean(isActive);

    if (assignedSiteId !== undefined) {
      const siteIdNum = assignedSiteId ? parseInt(assignedSiteId, 10) : null;
      updateData.assignedSiteId = siteIdNum;
      if (siteIdNum) {
        const site = await getDestinationById(siteIdNum);
        updateData.assignedSiteName = site ? site.name : null;
      } else {
        updateData.assignedSiteName = null;
      }
    }

    if (password && password.trim().length >= 6) {
      updateData.password = await hashPassword(password);
    }

    const updated = await updateUser(id, updateData);
    if (!updated) {
      return NextResponse.json({ error: "Volunteer not found." }, { status: 404 });
    }

    return NextResponse.json({ volunteer: updated });
  } catch (error) {
    console.error("PUT /api/admin/volunteers Error:", error);
    return NextResponse.json({ error: error.message || "Failed to update volunteer." }, { status: 500 });
  }
}
