
import { NextRequest, NextResponse } from "next/server";
import { SignJWT } from "jose";

import { connectToDatabase } from "../../../../src/infrastructure/database/connection";
import {
  authenticateUser,
  AuthServiceError,
} from "../../../../src/features/auth/services/auth.service";

export async function POST(request: NextRequest) {
  try {
    await connectToDatabase();

    const body = await request.json();

    const result = await authenticateUser(body);

    const secret = process.env.JWT_SECRET;

    if (!secret || new TextEncoder().encode(secret).length < 32) {
      throw new Error("JWT_SECRET must be at least 32 characters.");
    }

    const token = await new SignJWT({
      email: result.user.email,
      name: result.user.name,
      role: result.user.role,
    })
      .setProtectedHeader({ alg: "HS256" })
      .setSubject(result.user.id)
      .setIssuedAt()
      .setExpirationTime("1d")
      .sign(new TextEncoder().encode(secret));

    const response = NextResponse.json(
      {
        success: true,
        message: "Login successful.",
        user: result.user,
      },
      { status: 200 }
    );

    // HTTPS production par Secure cookie enable rahegi.
    // HTTP testing ke liye APP_HTTPS=false rakhein.
    const isSecure =
      process.env.NODE_ENV === "production" &&
      process.env.APP_HTTPS === "true";

    response.cookies.set("auth_token", token, {
      httpOnly: true,
      secure: isSecure,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24,
    });

    return response;
  } catch (error) {
    if (error instanceof AuthServiceError) {
      return NextResponse.json(
        {
          success: false,
          message: error.message,
        },
        { status: error.statusCode }
      );
    }

    console.error("Login API Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Something went wrong. Please try again.",
      },
      { status: 500 }
    );
  }
}
