// app/api/auth/login/route.js
// Authentication endpoint: checks credentials and returns user session cookie

import { NextResponse } from "next/server";
import { findUserByEmail } from "@/lib/userService";
import { getDestinationById } from "@/lib/destinationService";
import {
  comparePassword,
  signToken,
  setAuthCookie,
  isDemoAccount,
  isDemoAuthAllowed,
} from "@/lib/auth";

export async function POST(request) {
  try {
    const body = await request.json();
    const { email, password } = body;

    // 1. Validation
    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    // 2. Demo Authentication Safety Gate
    if (isDemoAccount(email)) {
      if (!isDemoAuthAllowed()) {
        const isProd = process.env.NODE_ENV === "production";
        return NextResponse.json(
          {
            error: isProd
              ? "Demo accounts are strictly disabled in production environments."
              : "Demo authentication is disabled. Set ALLOW_DEMO_AUTH=true in your environment to permit demo accounts in development.",
          },
          { status: 403 }
        );
      }
    }

    // 3. Fetch user via MongoDB User Service
    const user = await findUserByEmail(email);

    if (!user) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    // Check if account is disabled
    if (user.isActive === false) {
      return NextResponse.json(
        { error: "This account has been deactivated. Please contact an administrator." },
        { status: 403 }
      );
    }

    // 4. Compare password hash
    const isValid = await comparePassword(password, user.password);
    if (!isValid) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    // Resolve assigned destination name if needed
    let assignedSiteName = user.assignedSiteName || user.assignedSite?.name || null;
    if (!assignedSiteName && user.assignedSiteId) {
      const dest = await getDestinationById(user.assignedSiteId);
      if (dest) assignedSiteName = dest.name;
    }

    // 5. Issue JWT token with verified role
    const tokenPayload = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      assignedSiteId: user.assignedSiteId,
      assignedGate: user.assignedGate,
      assignedSiteName,
    };

    const token = signToken(tokenPayload);
    setAuthCookie(token);

    return NextResponse.json({
      message: "Login successful",
      user: tokenPayload,
    });
  } catch (error) {
    console.error("Login Error:", error);
    return NextResponse.json(
      { error: "Internal server error during login." },
      { status: 500 }
    );
  }
}
