
import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });

import bcrypt from "bcryptjs";
import mongoose from "mongoose";

import { connectToDatabase } from "../src/infrastructure/database/connection";
import User from "../src/features/auth/models/User.model";

async function createInitialAdmin() {
  try {
    const name = process.env.ADMIN_NAME;
    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const phone = process.env.ADMIN_PHONE;
    const password = process.env.ADMIN_PASSWORD;

    if (!name || !email || !phone || !password) {
      throw new Error("Please configure all ADMIN variables in .env.local");
    }

    if (password.length < 12) {
      throw new Error("Admin password must contain at least 12 characters.");
    }

    await connectToDatabase();

    // Ensure database indexes exist, including single-admin index.
    await User.createIndexes();

    const existingAdmin = await User.findOne({ role: "admin" });

    if (existingAdmin) {
      console.log("An Admin account already exists. Setup stopped.");
      return;
    }

    const existingEmail = await User.findOne({ email });

    if (existingEmail) {
      throw new Error("This email is already used by another account.");
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    await User.create({
      name,
      email,
      phone,
      password: hashedPassword,
      role: "admin",
      status: "approved",
      isActive: true,
    });

    console.log("Initial Admin created successfully.");
    console.log("Admin email:", email);
    console.log("Admin role: admin");
    console.log("Admin status: approved");
  } catch (error) {
    console.error("Admin Setup Error:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

createInitialAdmin();
