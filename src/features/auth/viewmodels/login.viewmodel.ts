"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { loginSchema } from "../validations/auth.validation";

type LoginInput = z.infer<typeof loginSchema>;

interface LoginResponse {
  success: boolean;
  message: string;
  user?: {
    id: string;
    name: string;
    email: string;
    role: "admin" | "staff";
    status: string;
  };
}

export function useLoginViewModel() {
  const router = useRouter();

  const [serverError, setServerError] = useState("");

  const form = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (values: LoginInput) => {
    setServerError("");

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "same-origin",
        body: JSON.stringify(values),
      });

      const result: LoginResponse = await response.json();

      if (!response.ok || !result.success || !result.user) {
        setServerError(result.message || "Login failed. Please try again.");
        return;
      }

      // Role backend se verify hokar aaya hai.
      if (result.user.role === "admin") {
        router.replace("/admin/dashboard");
        return;
      }

      if (result.user.role === "staff") {
        router.replace("/staff/dashboard");
        return;
      }

      setServerError("Your account role is not valid.");
    } catch {
      setServerError("Unable to connect to server. Please try again.");
    }
  };

  return {
    form,
    onSubmit,
    serverError,
    isSubmitting: form.formState.isSubmitting,
  };
}