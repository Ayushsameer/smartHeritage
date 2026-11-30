// middleware.js
// Edge-verified Role-Based Access Control (RBAC) for HeritageSmart
// Cryptographically verifies heritage_token (HS256) and enforces role permissions.

import { NextResponse } from "next/server";

function base64UrlToUint8Array(base64Url) {
  const padding = "=".repeat((4 - (base64Url.length % 4)) % 4);
  const base64 = (base64Url + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; i++) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

async function verifyJwtEdge(token, secret) {
  if (!token || !secret) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;

  try {
    const [headerB64, payloadB64, sigB64] = parts;
    const header = JSON.parse(new TextDecoder().decode(base64UrlToUint8Array(headerB64)));
    if (header?.alg !== "HS256") return null;

    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey(
      "raw",
      encoder.encode(secret.trim()),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["verify"]
    );

    const data = encoder.encode(`${headerB64}.${payloadB64}`);
    const signature = base64UrlToUint8Array(sigB64);
    const valid = await crypto.subtle.verify("HMAC", key, signature, data);
    if (!valid) return null;

    const payload = JSON.parse(new TextDecoder().decode(base64UrlToUint8Array(payloadB64)));
    if (payload.exp && Date.now() >= payload.exp * 1000) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}

function redirectToLogin(request, path, errorParam = null) {
  const loginUrl = new URL("/login", request.url);
  if (errorParam) {
    loginUrl.searchParams.set("error", errorParam);
  } else {
    loginUrl.searchParams.set("redirect", path);
  }
  return NextResponse.redirect(loginUrl);
}

export async function middleware(request) {
  const path = request.nextUrl.pathname;
  const token = request.cookies.get("heritage_token")?.value;
  const secret = process.env.JWT_SECRET;

  const user = token && secret ? await verifyJwtEdge(token, secret) : null;

  // Unauthenticated or invalid/expired session -> redirect to /login
  if (!user) {
    return redirectToLogin(request, path);
  }

  const role = user.role;

  // Admin routes: strictly ADMIN only
  if (path.startsWith("/admin")) {
    if (role !== "ADMIN") {
      const target = role === "VOLUNTEER" ? "/staff/scan" : "/home";
      return NextResponse.redirect(new URL(target, request.url));
    }
  }

  // Gate Staff routes: VOLUNTEER or ADMIN only
  if (path.startsWith("/staff")) {
    if (role !== "VOLUNTEER" && role !== "ADMIN") {
      return NextResponse.redirect(new URL("/home", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/staff/:path*",
    "/my-bookings/:path*",
    "/saved-sites/:path*",
    "/booking/:path*",
    "/planner/:path*",
  ],
};
