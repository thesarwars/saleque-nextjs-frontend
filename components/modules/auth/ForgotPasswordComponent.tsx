/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";

import { forgotPassword } from "@/lib/auth/api";
import { authErrorMessage } from "@/lib/auth/messages";

import ForgotPasswordForm from "./ForgotPasswordForm";

const ForgotPasswordComponent = () => {
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (data: any) => {
    setLoading(true);
    try {
      await forgotPassword(data.email);
      setSubmittedEmail(data.email);
      toast.success("If an account exists, we sent reset instructions.");
    } catch (error) {
      toast.error(authErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h2 className="text-3xl font-bold tracking-tight text-white">Forgot password?</h2>
        <p className="text-muted-foreground font-medium">
          {submittedEmail
            ? `We sent a reset link to ${submittedEmail}. Check your inbox.`
            : "No worries, we’ll send you reset instructions."}
        </p>
      </div>

      {!submittedEmail ? (
        <ForgotPasswordForm onSubmit={handleSubmit} disabled={loading} />
      ) : (
        <button
          type="button"
          onClick={() => setSubmittedEmail(null)}
          className="w-full h-12 rounded-xl text-white font-bold border border-white/10 bg-white/5 hover:bg-white/10 transition-all"
        >
          Didn’t get the email? Try again
        </button>
      )}

      <p className="text-center text-sm text-muted-foreground font-medium">
        Remembered your password?{" "}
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

export default ForgotPasswordComponent;
