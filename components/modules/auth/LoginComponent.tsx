/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { AuthApiError, login, oauthGoogleStart } from "@/lib/auth/api";
import { authErrorMessage } from "@/lib/auth/messages";
import { saveActiveWorkspaceId, saveUserProfile } from "@/lib/auth/userProfile";
import { setTokenInCookies } from "@/services/authServices";

import LoginForm from "./LoginForm";

const LoginComponent = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState(false);

  const handleLogin = async (data: any) => {
    setLoading(true);
    try {
      const res = await login(data.email, data.password);
      await setTokenInCookies(res.access_token);
      saveUserProfile(res.user);
      saveActiveWorkspaceId(res.workspace.id);

      if (res.verification_required) {
        toast.info("Please verify your email to unlock all features.");
        router.push(
          `/verify-email?pending=1&email=${encodeURIComponent(res.user.email)}`
        );
        return;
      }

      // Verified but never finished the first-run wizard — resume it
      if (res.user.onboarding_status === "pending") {
        router.push("/onboarding/workspace");
        return;
      }

      const next = searchParams.get("next");
      router.push(next && next.startsWith("/") ? next : "/");
    } catch (error) {
      toast.error(authErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setOauthLoading(true);
    try {
      const { auth_url } = await oauthGoogleStart();
      window.location.href = auth_url;
    } catch (error) {
      toast.error(
        error instanceof AuthApiError
          ? error.message
          : "Google sign-in is not configured yet."
      );
      setOauthLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h2 className="text-3xl font-bold tracking-tight text-white">Welcome back</h2>
        <p className="text-muted-foreground font-medium">
          Enter your credentials to access your account
        </p>
      </div>

      <div className="space-y-4">
        <button
          type="button"
          disabled={oauthLoading || loading}
          onClick={handleGoogleLogin}
          className="w-full h-12 flex items-center justify-center gap-3 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-all font-bold text-white group outline-none focus:ring-2 focus:ring-white/20 disabled:opacity-60"
        >
          <div className="relative w-5 h-5 transition-transform group-active:scale-95">
            <Image src="/assets/google.png" alt="Google" fill className="object-contain" />
          </div>
          {oauthLoading ? "Redirecting…" : "Log in with Google"}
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

      <LoginForm onSubmit={handleLogin} disabled={loading || oauthLoading} />

      <p className="text-center text-sm text-muted-foreground font-medium">
        Don&apos;t have an account?{" "}
        <Link
          href="/signup"
          className="text-white font-bold hover:text-[#f8a982] transition-colors"
        >
          Sign up
        </Link>
      </p>
    </div>
  );
};

export default LoginComponent;
