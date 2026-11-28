// lib/serverAuth.js
// Server-side authorization helpers for Next.js App Router Server Components.
// Enforces role-based access control and cryptographic token validation before data access.

import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";

/**
 * Enforces that the incoming request is authenticated with an active session
 * and holds the ADMIN role.
 *
 * Execution flow:
 * 1. Reads httpOnly cookie via getCurrentUser() and verifies cryptographic signature + expiration.
 * 2. If unauthenticated, expired, or invalid JWT:
 *    Redirects to /login?redirect=<redirectPath>
 * 3. If authenticated but user.role !== "ADMIN" (tourist or volunteer):
 *    Redirects to /login?error=unauthorized
 * 4. If ADMIN:
 *    Returns the decoded user payload.
 *
 * Must be executed as the very first line inside protected Server Components
 * BEFORE any database queries or sensitive business logic to prevent data leaks
 * in both initial HTML responses and streaming RSC flight payloads.
 *
 * @param {string} [redirectPath="/admin"] - Relative path to preserve for redirect after login.
 * @returns {Promise<Object>} The verified admin user payload.
 */
export async function requireAdminSession(redirectPath = "/admin") {
  const user = getCurrentUser();

  if (!user) {
    redirect(`/login?redirect=${encodeURIComponent(redirectPath)}`);
  }

  if (user.role !== "ADMIN") {
    redirect("/login?error=unauthorized");
  }

  return user;
}

/**
 * Enforces that the incoming request is authenticated with a valid session.
 *
 * @param {string} [redirectPath="/"] - Relative path to preserve for redirect after login.
 * @returns {Promise<Object>} The verified user payload.
 */
export async function requireAuthSession(redirectPath = "/") {
  const user = getCurrentUser();

  if (!user) {
    redirect(`/login?redirect=${encodeURIComponent(redirectPath)}`);
  }

  return user;
}
