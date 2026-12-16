import bcrypt from "bcryptjs";

import User from "../models/User.model";
import {
  loginSchema,
  registerSchema,
} from "../validations/auth.validation";

export class AuthServiceError extends Error {
  statusCode: number;

  constructor(message: string, statusCode = 400) {
    super(message);
    this.name = "AuthServiceError";
    this.statusCode = statusCode;
  }
}

function toAuthUser(user: any) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    status: user.status,
  };
}

export async function registerStaff(input: unknown) {
  const parsed = registerSchema.safeParse(input);

  if (!parsed.success) {
    throw new AuthServiceError(
      parsed.error.issues[0]?.message || "Invalid registration details.",
      400
    );
  }

  const { name, email, phone, password } = parsed.data;

  const existingUser = await User.findOne({ email }).select("_id");

  if (existingUser) {
    throw new AuthServiceError("An account with this email already exists.", 409);
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  const user = await User.create({
    name,
    email,
    phone,
    password: hashedPassword,
    role: "staff",
    status: "pending",
    isActive: true,
  });

  return {
    success: true,
    message: "Registration successful. Please wait for Admin approval.",
    user: toAuthUser(user),
  };
}

export async function authenticateUser(input: unknown) {
  const parsed = loginSchema.safeParse(input);

  if (!parsed.success) {
    throw new AuthServiceError(
      parsed.error.issues[0]?.message || "Invalid login details.",
      400
    );
  }

  const { email, password } = parsed.data;

  // Role select nahi karna hai.
  // Email ke through Admin ya Staff automatically identify hoga.
  const user = await User.findOne({ email }).select("+password");

  if (!user) {
    throw new AuthServiceError("Invalid email or password.", 401);
  }

  const passwordMatched = await bcrypt.compare(password, user.password);

  if (!passwordMatched) {
    throw new AuthServiceError("Invalid email or password.", 401);
  }

  if (!user.isActive || user.status === "inactive") {
    throw new AuthServiceError("Your account is inactive. Contact Admin.", 403);
  }

  if (user.role === "staff" && user.status === "pending") {
    throw new AuthServiceError(
      "Your account is waiting for Admin approval.",
      403
    );
  }

  if (user.role === "staff" && user.status === "rejected") {
    throw new AuthServiceError(
      "Your registration has been rejected by Admin.",
      403
    );
  }

  if (
    user.role === "admin" &&
    (user.status !== "approved" || !user.isActive)
  ) {
    throw new AuthServiceError("Admin account is not active.", 403);
  }

  if (user.role !== "admin" && user.role !== "staff") {
    throw new AuthServiceError("Invalid account role.", 403);
  }

  return {
    success: true,
    message: "Login successful.",
    user: toAuthUser(user),
  };
}