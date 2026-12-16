
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { registerSchema } from "../validations/auth.validation";

type RegisterFormData = z.infer<typeof registerSchema>;

interface RegisterApiResponse {
  success: boolean;
  message: string;
  status?: string;
}

export function useRegisterViewModel() {
  const router = useRouter();

  const [serverError, setServerError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const form = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      password: "",
      confirmPassword: "",
    },
  });

  const onSubmit = async (values: RegisterFormData) => {
    setServerError("");
    setSuccessMessage("");

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "same-origin",
        body: JSON.stringify(values),
      });

      const result =
        (await response.json()) as RegisterApiResponse;

      if (!response.ok || !result.success) {
        setServerError(
          result.message || "Registration failed."
        );
        return;
      }

      setSuccessMessage(
        result.message ||
          "Registration successful. Wait for Admin approval."
      );

      form.reset();

      // User ko success message padhne ka samay dein.
      router.push("/login");
    } catch {
      setServerError(
        "Unable to connect to server. Please try again."
      );
    }
  };

  return {
    form,
    onSubmit: form.handleSubmit(onSubmit),
    serverError,
    successMessage,
    isSubmitting: form.formState.isSubmitting,
  };
}
