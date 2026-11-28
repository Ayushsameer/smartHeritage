// middleware.js
// Route protection for Admin and Volunteer / Staff endpoints
// Redirects unauthorized users trying to access protected routes to /login

import { NextResponse } from "next/server";

export function middleware(request) {
  const path = request.nextUrl.pathname;

  if (path.startsWith("/admin") || path.startsWith("/staff")) {
    const token = request.cookies.get("heritage_token")?.value;

    if (!token) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("redirect", path);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/staff/:path*"],
};
