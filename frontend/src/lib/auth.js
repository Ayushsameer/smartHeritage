// lib/auth.js
// Authentication helper utilities: Password hashing, JWT token creation,
// and token verification. Uses httpOnly cookies for secure session handling.

import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers.js";

const TOKEN_NAME = "heritage_token";

/**
 * Retrieve and validate the JWT signing secret from environment configuration.
 * Throws a safe configuration error if missing or empty.
 * Never logs or exposes the secret string.
 */
export function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret || typeof secret !== "string" || secret.trim().length === 0) {
    throw new Error(
      "JWT_SECRET configuration error: JWT_SECRET environment variable is not configured. An explicit secret is required."
    );
  }
  return secret.trim();
}

/**
 * Hash plain text password using bcrypt with salt rounds of 10.
 * Why bcrypt? It includes automatic salting to protect against rainbow table attacks.
 */
export async function hashPassword(plainPassword) {
  return await bcrypt.hash(plainPassword, 10);
}

/**
 * Compare plain text password against stored hash.
 */
export async function comparePassword(plainPassword, hashedPassword) {
  return await bcrypt.compare(plainPassword, hashedPassword);
}

/**
 * Sign JWT token containing minimal safe user payload.
 * Enforces HS256 algorithm and requires explicitly configured JWT_SECRET.
 * Stored in client httpOnly cookie to prevent XSS theft.
 */
export function signToken(payload) {
  const secret = getJwtSecret();
  return jwt.sign(payload, secret, {
    algorithm: "HS256",
    expiresIn: "7d",
  });
}

/**
 * Verify JWT token and return decoded payload, or null if invalid/expired/tampered.
 * Enforces HS256 algorithm to prevent algorithm confusion attacks.
 */
export function verifyToken(token) {
  if (!token || typeof token !== "string") return null;
  try {
    const secret = getJwtSecret();
    return jwt.verify(token.trim(), secret, {
      algorithms: ["HS256"],
    });
  } catch (error) {
    return null;
  }
}

/**
 * Set httpOnly auth cookie on Next.js response context.
 */
export function setAuthCookie(token) {
  const cookieStore = cookies();
  cookieStore.set(TOKEN_NAME, token, {
    httpOnly: true, // Prevents client-side scripts from reading cookie (mitigates XSS)
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 7 * 24 * 60 * 60, // 7 days in seconds
  });
}

/**
 * Remove auth cookie on logout.
 */
export function removeAuthCookie() {
  const cookieStore = cookies();
  cookieStore.set(TOKEN_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: new Date(0),
    maxAge: 0,
  });
}

/**
 * Get currently authenticated user from incoming request cookies.
 * Works inside Next.js Server Components and Route Handlers.
 */
export function getCurrentUser() {
  try {
    const cookieStore = cookies();
    const token = cookieStore.get(TOKEN_NAME)?.value;
    if (!token) return null;
    return verifyToken(token);
  } catch (err) {
    return null;
  }
}

/**
 * Validates session authentication and role membership for API route handlers.
 * Returns { user } on success, or { status: 401|403, error: string } on failure.
 */
export function requireApiRole(allowedRoles = []) {
  const currentUser = getCurrentUser();
  if (!currentUser) {
    return { status: 401, error: "Authentication required." };
  }
  if (Array.isArray(allowedRoles) && allowedRoles.length > 0 && !allowedRoles.includes(currentUser.role)) {
    return { status: 403, error: "Forbidden: insufficient role permissions." };
  }
  return { user: currentUser };
}

/**
 * Determines whether demo account authentication is permitted in the current environment.
 *
 * Rules:
 * 1. In production (NODE_ENV === "production"), demo authentication is NEVER permitted,
 *    regardless of missing or present ALLOW_DEMO_AUTH configuration.
 * 2. In non-production environments, demo authentication requires explicit opt-in:
 *    ALLOW_DEMO_AUTH must be strictly equal to "true".
 */
export function isDemoAuthAllowed() {
  if (process.env.NODE_ENV === "production") {
    return false;
  }
  const val = process.env.ALLOW_DEMO_AUTH
    ? process.env.ALLOW_DEMO_AUTH.replace(/["']/g, "").trim()
    : "";
  return val === "true" || val === "1";
}

/**
 * Checks if an email address belongs to a designated demo account.
 */
export function isDemoAccount(email) {
  if (!email || typeof email !== "string") return false;
  const normalized = email.toLowerCase().trim();
  return (
    normalized.endsWith("@demo.com") ||
    normalized.startsWith("demo.")
  );
}
