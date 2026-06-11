"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { resendVerification, verifyEmail } from "@/lib/auth/api";
import { authErrorMessage } from "@/lib/auth/messages";
import { saveUserProfile } from "@/lib/auth/userProfile";
import { setTokenInCookies } from "@/services/authServices";

export default function VerifyEmailComponent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const pending = searchParams.get("pending");
  const email = searchParams.get("email");

  const [status, setStatus] = useState<"idle" | "verifying" | "done" | "error">(
    token ? "verifying" : "idle"
  );
  const [resendLoading, setResendLoading] = useState(false);

  // Cross-tab sync: if another tab verifies, the storage event fires here
  useEffect(() => {
    if (token || !pending) return;
    const onStorage = (e: StorageEvent) => {
      if (e.key !== "saleque_user_profile") return;
      try {
        const profile = e.newValue ? JSON.parse(e.newValue) : null;
        if (profile && profile.status !== "pending_verification") {
          router.replace(profile.onboarding_status === "pending" ? "/onboarding/workspace" : "/");
        }
      } catch {
        // ignore parse errors
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [token, pending, router]);

  useEffect(() => {
    if (!token) return;

    let cancelled = false;
    (async () => {
      try {
        const res = await verifyEmail(token);
        if (cancelled) return;
        await setTokenInCookies(res.access_token);
        saveUserProfile(res.user);
        setStatus("done");
        if (res.already_verified) {
          toast.info("Your email is already verified.");
        } else {
          toast.success("Email verified successfully.");
        }
        // Straight into the first-run wizard unless it was already completed/skipped
        router.replace(
          res.user.onboarding_status === "pending" ? "/onboarding/workspace" : "/"
        );
      } catch (error) {
        if (cancelled) return;
        setStatus("error");
        toast.error(authErrorMessage(error));
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [token, router]);

  const handleResend = async () => {
    if (!email) {
      toast.error("Sign in again or sign up to resend verification.");
      return;
    }
    setResendLoading(true);
    try {
      await resendVerification(email);
      toast.success("If an account exists, a verification email has been sent.");
    } catch (error) {
      toast.error(authErrorMessage(error));
    } finally {
      setResendLoading(false);
    }
  };

  if (token) {
    return (
      <div className="space-y-4">
        <h2 className="text-3xl font-bold tracking-tight text-white">Verify email</h2>
        <p className="text-muted-foreground font-medium">
          {status === "verifying" && "Confirming your email…"}
          {status === "done" && "Redirecting to your workspace…"}
          {status === "error" && "This verification link is invalid or expired."}
        </p>
        {status === "error" && (
          <Link href="/login" className="text-white font-bold hover:text-[#f8a982]">
            Back to login
          </Link>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold tracking-tight text-white">Check your inbox</h2>
      <p className="text-muted-foreground font-medium">
        {pending
          ? "We sent a verification link to your email. Open it to activate your account."
          : "Use the link in your verification email, or resend below."}
      </p>
      {email && (
        <button
          type="button"
          disabled={resendLoading}
          onClick={handleResend}
          className="w-full h-12 rounded-xl text-white font-bold border border-white/10 bg-white/5 hover:bg-white/10 transition-all disabled:opacity-60"
        >
          {resendLoading ? "Sending…" : "Resend verification email"}
        </button>
      )}
      <Link href="/login" className="block text-center text-white font-bold hover:text-[#f8a982]">
        Back to login
      </Link>
    </div>
  );
}
