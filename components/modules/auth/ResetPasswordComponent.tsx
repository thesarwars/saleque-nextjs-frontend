/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import ResetPasswordForm from "./ResetPasswordForm";


const ResetPasswordComponent = () => {
  const router = useRouter();
  const [success, setSuccess] = useState(false);

  const handleSubmit = (data: any) => {
    // Simulate API call — replace with real auth service
    setSuccess(true);
    setTimeout(() => router.push("/login"), 1500);
  };

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h2 className="text-3xl font-bold tracking-tight text-white">
          Set new password
        </h2>
        <p className="text-muted-foreground font-medium">
          {success
            ? "Password updated — redirecting you to login…"
            : "Your new password must be different from previous ones."}
        </p>
      </div>

      <ResetPasswordForm onSubmit={handleSubmit} disabled={success} />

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
