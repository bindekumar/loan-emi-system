
import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });

import bcrypt from "bcryptjs";
import mongoose from "mongoose";

import { connectToDatabase } from "../src/infrastructure/database/connection";
import User from "../src/features/auth/models/User.model";

async function checkAdmin() {
  try {
    await connectToDatabase();

    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD;

    if (!email || !password) {
      throw new Error("ADMIN_EMAIL or ADMIN_PASSWORD missing.");
    }

    const admin = await User.findOne({
      role: "admin",
      email,
    }).select("+password");

    if (!admin) {
      console.log("Admin not found for configured email.");
      return;
    }

    const passwordMatches = await bcrypt.compare(
      password,
      admin.password
    );

    console.log("--------------------------------");
    console.log("Admin Email:", admin.email);
    console.log("Admin Role:", admin.role);
    console.log("Admin Status:", admin.status);
    console.log("Admin Active:", admin.isActive);
    console.log("Password Matches:", passwordMatches);
    console.log("--------------------------------");
  } catch (error) {
    console.error("Admin Check Error:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

checkAdmin();
