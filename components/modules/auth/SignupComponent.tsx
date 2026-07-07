/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { AuthApiError, oauthGoogleStart, signup } from "@/lib/auth/api";
import { isPasswordPolicyMet } from "@/components/shared/Form/PasswordStrengthIndicator";
import { authErrorMessage } from "@/lib/auth/messages";
import { saveActiveWorkspaceId, saveUserProfile, getUserProfile } from "@/lib/auth/userProfile";
import { setTokenInCookies } from "@/services/authServices";
import { acceptInvite } from "@/lib/workspace/api";

import SignupForm from "./SignupForm";

const SignupComponent = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState(false);

  const next = searchParams.get("next");
  const prefillEmail = searchParams.get("email") ?? "";
  const inviteToken = next?.match(/^\/accept-invite\/(.+)$/)?.[1] ?? null;

  const handleSignup = async (data: any) => {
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
      const fullName = [data.firstName, data.middleName, data.lastName]
        .map((part: string | undefined) => part?.trim())
        .filter(Boolean)
        .join(" ");
      const res = await signup({
        email: data.email,
        password: data.password,
        first_name: data.firstName,
        middle_name: data.middleName || null,
        last_name: data.lastName,
        phone: (data.phone?.replace(/\D/g, "").length ?? 0) >= 7 ? data.phone : null,
      });

      await setTokenInCookies(res.access_token);
      saveUserProfile({
        id: res.user_id,
        email: data.email,
        full_name: fullName,
        status: "pending_verification",
      });
      saveActiveWorkspaceId(res.workspace_id);

      if (inviteToken) {
        // Ensure the token is readable in document.cookie before acceptInvite calls apiFetch
        document.cookie = `accessToken=${encodeURIComponent(res.access_token)}; path=/; max-age=900; SameSite=Lax`;
        try {
          const inviteResult = await acceptInvite(inviteToken);
          await setTokenInCookies(inviteResult.access_token);
          saveActiveWorkspaceId(inviteResult.workspace_id);
          // Email proved by invite link — update local profile so banner doesn't show
          const profile = getUserProfile();
          if (profile) saveUserProfile({ ...profile, status: "active" });
          toast.success("Welcome! You've joined the workspace.");
          router.push("/");
        } catch {
          toast.success("Account created! Please accept your invite to join the workspace.");
          router.push(next!);
        }
        return;
      }

      if (res.email_sent) {
        toast.success("Account created. Check your email to verify your address.");
      } else {
        toast.success("Account created.");
      }

      // Email must be verified before onboarding/dashboard — the guard enforces this too
      router.push(`/verify-email?pending=1&email=${encodeURIComponent(data.email)}`);
    } catch (error) {
      toast.error(authErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignup = async () => {
    setOauthLoading(true);
    try {
      const { auth_url } = await oauthGoogleStart();
      window.location.href = auth_url;
    } catch (error) {
      toast.error(
        error instanceof AuthApiError
          ? error.message
          : "Google sign-up is not configured yet."
      );
      setOauthLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h2 className="text-3xl font-bold tracking-tight text-white">Create account</h2>
        <p className="text-muted-foreground font-medium">
          Fill in the details to get started
        </p>
      </div>

      <div className="space-y-4">
        <button
          type="button"
          disabled={oauthLoading || loading}
          onClick={handleGoogleSignup}
          className="w-full h-12 flex items-center justify-center gap-3 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-all font-bold text-white group outline-none focus:ring-2 focus:ring-white/20 disabled:opacity-60"
        >
          <div className="relative w-5 h-5 transition-transform group-active:scale-95">
            <Image src="/assets/google.png" alt="Google" fill className="object-contain" />
          </div>
          {oauthLoading ? "Redirecting…" : "Sign up with Google"}
        </button>

        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-white/5"></span>
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-[#0e0e0d] px-4 text-muted-foreground font-bold tracking-wider">
              Or continue with
            </span>
          </div>
        </div>
      </div>

      <SignupForm
        onSubmit={handleSignup}
        disabled={loading || oauthLoading}
        defaultValues={prefillEmail ? { email: prefillEmail } : undefined}
      />

      <p className="text-center text-sm text-muted-foreground font-medium">
        Already have an account?{" "}
        <Link
          href="/login"
          className="text-white font-bold hover:text-[#f8a982] transition-colors"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
};

export default SignupComponent;
