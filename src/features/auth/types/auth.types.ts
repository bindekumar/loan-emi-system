
import type {
  UserRole,
  UserStatus,
} from "../models/User.model";

// Registration Request
export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  phone: string;
}

// Login Request
export interface LoginInput {
  email: string;
  password: string;
  role: UserRole;
}

// Authenticated User
export interface AuthUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  status: UserStatus;
}

// Authentication Response
export interface AuthResponse {
  success: boolean;
  message: string;
  user?: AuthUser;
}

// API Error Response
export interface AuthError {
  success: false;
  message: string;
  errors?: Record<string, string>;
}

// Registration Response
export interface RegisterResponse {
  success: boolean;
  message: string;
  status?: UserStatus;
}

// Login Response
export interface LoginResponse {
  success: boolean;
  message: string;
  user?: AuthUser;
}

// Staff Approval Input
export interface StaffApprovalInput {
  staffId: string;
  status: "approved" | "rejected";
}
