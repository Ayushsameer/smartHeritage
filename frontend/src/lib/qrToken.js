// lib/qrToken.js
// Cryptographically signed QR Token Generator & Verifier
// Secures admission QR passes against forgery and tampering

import jwt from "jsonwebtoken";

/**
 * Retrieve and validate the QR signing secret from environment configuration.
 *
 * Rules:
 * 1. In production (NODE_ENV === "production"):
 *    QR_SECRET must be explicitly defined in process.env.QR_SECRET.
 *    Throws a configuration error if missing to enforce secret isolation.
 * 2. In non-production environments:
 *    Uses process.env.QR_SECRET if present.
 *    If absent, safely falls back to process.env.JWT_SECRET for developer convenience.
 * 3. Never silently falls back to any hardcoded, default, or predictable secret.
 *    If neither variable is configured, throws a configuration error.
 */
export function getQrSecret(forSigning = false) {
  const isProd = process.env.NODE_ENV === "production";
  const qrSecret = process.env.QR_SECRET;

  if (qrSecret && typeof qrSecret === "string" && qrSecret.trim().length > 0) {
    return qrSecret.trim();
  }

  if (isProd) {
    throw new Error(
      "QR_SECRET configuration error: QR_SECRET environment variable is missing or empty. An explicit secret is required in production."
    );
  }

  // Development convenience fallback: use JWT_SECRET if QR_SECRET is not separately defined
  const jwtSecret = process.env.JWT_SECRET;
  if (jwtSecret && typeof jwtSecret === "string" && jwtSecret.trim().length > 0) {
    return jwtSecret.trim();
  }

  throw new Error(
    "QR_SECRET configuration error: Neither QR_SECRET nor JWT_SECRET is configured. A secure signing key is required."
  );
}

/**
 * Generate a cryptographically signed QR token containing booking metadata.
 * Enforces HS256 algorithm and requires explicitly configured QR secret.
 * Never embed plain, unsigned data in admission QR passes.
 */
export function generateQrToken(data) {
  const secret = getQrSecret(true);
  return jwt.sign(
    {
      bookingCode: data.bookingCode,
      siteId: data.siteId,
      slotId: data.slotId,
      totalTickets: data.totalTickets,
      issuedAt: Date.now(),
    },
    secret,
    {
      algorithm: "HS256",
      expiresIn: "30d",
    }
  );
}

/**
 * Verify a scanned QR token string.
 * Returns the decoded payload if the signature and expiration are valid,
 * or null if invalid, tampered, expired, or if secrets are unconfigured.
 * Enforces HS256 algorithm and validates presence of bookingCode.
 */
export function verifyQrToken(token) {
  if (!token || typeof token !== "string") return null;
  const trimmed = token.trim();

  let decoded = null;

  try {
    const primarySecret = getQrSecret(false);
    decoded = jwt.verify(trimmed, primarySecret, {
      algorithms: ["HS256"],
    });
  } catch (err) {
    // In development only: if QR_SECRET is distinct from JWT_SECRET, check if the token
    // was signed with JWT_SECRET for backward compatibility with pre-existing dev bookings.
    if (process.env.NODE_ENV !== "production") {
      const qrSecret = process.env.QR_SECRET?.trim();
      const jwtSecret = process.env.JWT_SECRET?.trim();

      if (qrSecret && jwtSecret && qrSecret !== jwtSecret) {
        try {
          decoded = jwt.verify(trimmed, jwtSecret, {
            algorithms: ["HS256"],
          });
        } catch {
          return null;
        }
      }
    }
  }

  // Structural validation: A valid QR token must contain booking metadata (bookingCode)
  if (!decoded || typeof decoded !== "object" || !decoded.bookingCode) {
    return null;
  }

  return decoded;
}
