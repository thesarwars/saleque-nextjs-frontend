"use client";

import { useEffect, useState } from "react";
import { X, MailWarning } from "lucide-react";
import { toast } from "sonner";

import { resendVerification } from "@/lib/auth/api";
import { getUserProfile, PROFILE_UPDATED_EVENT } from "@/lib/auth/userProfile";

export function EmailVerificationBanner() {
  const [email, setEmail] = useState<string | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    const check = () => {
      const profile = getUserProfile();
      setEmail(profile?.status === "pending_verification" ? profile.email : null);
    };
    check();
    window.addEventListener(PROFILE_UPDATED_EVENT, check);
    return () => window.removeEventListener(PROFILE_UPDATED_EVENT, check);
  }, []);

  if (!email || dismissed) return null;

  const handleResend = async () => {
    setSending(true);
    try {
      await resendVerification(email);
      toast.success("Verification email sent — check your inbox.");
    } catch {
      toast.error("Failed to send. Please try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex items-center gap-3 px-4 py-2.5 bg-amber-500/10 border-b border-amber-500/20 text-sm">
      <MailWarning className="w-4 h-4 text-amber-500 shrink-0" />
      <p className="flex-1 text-amber-200/90">
        Your email address is not verified yet.{" "}
        <span className="text-amber-400/70">Didn&apos;t receive the email?</span>
      </p>
      <button
        onClick={handleResend}
        disabled={sending}
        className="shrink-0 text-xs font-semibold text-amber-400 hover:text-amber-300 underline underline-offset-2 disabled:opacity-50 transition-colors"
      >
        {sending ? "Sending…" : "Resend verification email"}
      </button>
      <button
        onClick={() => setDismissed(true)}
        className="shrink-0 p-0.5 text-amber-500/60 hover:text-amber-400 transition-colors"
        aria-label="Dismiss"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
