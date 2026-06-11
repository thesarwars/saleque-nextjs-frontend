/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { resetPassword } from "@/lib/auth/api";
import { authErrorMessage } from "@/lib/auth/messages";
import { isPasswordPolicyMet } from "@/components/shared/Form/PasswordStrengthIndicator";

import ResetPasswordForm from "./ResetPasswordForm";

const ResetPasswordComponent = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (data: any) => {
    if (!token) {
      toast.error("Reset link is invalid or missing. Request a new one.");
      return;
    }
    if (data.password !== data.confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }
    if (!isPasswordPolicyMet(data.password ?? "")) {
      toast.error("Password must be at least 10 characters and include a letter and a digit.");
      return;
    }

    setLoading(true);
    try {
      await resetPassword(token, data.password);
      setSuccess(true);
      toast.success("Password updated.");
      setTimeout(() => router.push("/login"), 1500);
    } catch (error) {
      toast.error(authErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  if (!token && !success) {
    return (
      <div className="space-y-6">
        <h2 className="text-3xl font-bold tracking-tight text-white">Invalid reset link</h2>
        <p className="text-muted-foreground font-medium">
          Request a new password reset email to continue.
        </p>
        <Link
          href="/forgot-password"
          className="inline-block text-white font-bold hover:text-[#f8a982] transition-colors"
        >
          Forgot password
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h2 className="text-3xl font-bold tracking-tight text-white">Set new password</h2>
        <p className="text-muted-foreground font-medium">
          {success
            ? "Password updated — redirecting you to login…"
            : "Your new password must be different from previous ones."}
        </p>
      </div>

      <ResetPasswordForm onSubmit={handleSubmit} disabled={success || loading} />

      <p className="text-center text-sm text-muted-foreground font-medium">
        Remembered your old password?{" "}
        <Link
          href="/login"
          className="text-white font-bold hover:text-[#f8a982] transition-colors"
        >
          Back to login
        </Link>
      </p>
    </div>
  );
};

export default ResetPasswordComponent;
