
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { jwtVerify } from "jose";

import { connectToDatabase } from "@/src/infrastructure/database/connection";
import User from "@/src/features/auth/models/User.model";

export interface AdminSession {
  id: string;
  name: string;
  email: string;
  role: "admin";
}

export async function getAdminSession(): Promise<AdminSession | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("auth_token")?.value;

    if (!token) {
      return null;
    }

    const secret = process.env.JWT_SECRET;

    if (!secret || new TextEncoder().encode(secret).length < 32) {
      return null;
    }

    const { payload } = await jwtVerify(
      token,
      new TextEncoder().encode(secret),
      {
        algorithms: ["HS256"],
      }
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
    }).select("_id name email role");

    if (!admin) {
      return null;
    }

    return {
      id: admin._id.toString(),
      name: admin.name,
      email: admin.email,
      role: "admin",
    };
  } catch {
    return null;
  }
}

export async function requireAdmin(): Promise<AdminSession> {
  const admin = await getAdminSession();

  if (!admin) {
    redirect("/login");
  }

  return admin;
}
