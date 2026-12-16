
import { NextRequest } from "next/server";
import { jwtVerify } from "jose";

import { connectToDatabase } from "@/src/infrastructure/database/connection";
import User from "@/src/features/auth/models/User.model";

export async function verifyAdmin(request: NextRequest): Promise<string | null> {
  try {
    const token = request.cookies.get("auth_token")?.value;

    if (!token) {
      return null;
    }

    const secret = process.env.JWT_SECRET;

    if (!secret || new TextEncoder().encode(secret).length < 32) {
      return null;
    }

    const { payload } = await jwtVerify(
      token,
      new TextEncoder().encode(secret)
    );

    if (!payload.sub || payload.role !== "admin") {
      return null;
    }

    await connectToDatabase();

    const admin = await User.findOne({
      _id: payload.sub,
      role: "admin",
      status: "approved",
      isActive: true,
    }).select("_id");

    if (!admin) {
      return null;
    }

    return admin._id.toString();
  } catch {
    return null;
  }
}
