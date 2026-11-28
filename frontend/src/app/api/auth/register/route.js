// app/api/auth/register/route.js
// Registration endpoint for new tourists (role: USER)
// Hardened with strict duplicate handling (MongoDB 11000 & SQLite P2002) and input sanitization.

import { NextResponse } from "next/server";
import { findUserByEmail, createUser } from "@/lib/userService";
import { hashPassword, signToken, setAuthCookie } from "@/lib/auth";

export async function POST(request) {
  try {
    const body = await request.json();
    const { name, email, password } = body;

    // 1. Validation & Input Sanitization
    if (!name || typeof name !== "string" || !name.trim()) {
      return NextResponse.json(
        { error: "Full name is required." },
        { status: 400 }
      );
    }

    if (!email || typeof email !== "string" || !email.trim()) {
      return NextResponse.json(
        { error: "Email address is required." },
        { status: 400 }
      );
    }

    const normalizedEmail = email.toLowerCase().trim();
    if (!normalizedEmail.includes("@") || normalizedEmail.length < 5) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (!password || typeof password !== "string" || password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters long." },
        { status: 400 }
      );
    }

    // 2. Pre-check if user already exists
    const existing = await findUserByEmail(normalizedEmail);
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    // 3. Hash password and persist user
    const hashedPassword = await hashPassword(password);
    const user = await createUser({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: "USER", // Default registration role
    });

    // 4. Generate JWT & set httpOnly cookie for automatic login
    const token = signToken({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });

    setAuthCookie(token);

    return NextResponse.json({
      message: "Registration successful",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    // 5. Robust Duplicate Registration Handling (MongoDB 11000 & SQLite P2002)
    const isDuplicate =
      error.code === 11000 ||
      error.code === "P2002" ||
      error.code === "DUPLICATE_EMAIL" ||
      (typeof error.message === "string" &&
        (error.message.includes("already exists") ||
          error.message.includes("E11000") ||
          error.message.includes("Unique constraint")));

    if (isDuplicate) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    // Mask internal server details from client
    console.error("Register Error:", error.message || error);
    return NextResponse.json(
      { error: "Internal server error during registration." },
      { status: 500 }
    );
  }
}
