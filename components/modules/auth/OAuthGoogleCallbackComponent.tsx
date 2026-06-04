"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { getMe } from "@/lib/auth/api";
import { saveUserProfile } from "@/lib/auth/userProfile";
import { setTokenInCookies } from "@/services/authServices";

const ERROR_MESSAGES: Record<string, string> = {
  E_OAUTH_DENIED: "Google sign-in was cancelled.",
  E_OAUTH_STATE: "Sign-in session expired. Please try again.",
  E_OAUTH_EMAIL: "We could not read your Google email.",
};

export default function OAuthGoogleCallbackComponent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [message, setMessage] = useState("Completing sign-in…");

  useEffect(() => {
    const error = searchParams.get("error");
    const accessToken = searchParams.get("access_token");

    if (error) {
      setMessage(ERROR_MESSAGES[error] ?? "Google sign-in failed.");
      toast.error(ERROR_MESSAGES[error] ?? "Google sign-in failed.");
      const t = setTimeout(() => router.replace("/login"), 2000);
      return () => clearTimeout(t);
    }

    if (!accessToken) {
      setMessage("Missing sign-in token. Try again from the login page.");
      const t = setTimeout(() => router.replace("/login"), 2000);
      return () => clearTimeout(t);
    }

    (async () => {
      try {
        await setTokenInCookies(accessToken);
        try {
          const me = await getMe(accessToken);
          saveUserProfile(me);
        } catch {
          // Profile can be loaded from the dropdown later.
        }
        toast.success("Signed in with Google.");
        router.replace("/");
      } catch {
        setMessage("Could not save your session.");
        router.replace("/login");
      }
    })();
  }, [searchParams, router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0e0e0d] p-6">
      <p className="text-white font-medium text-center">{message}</p>
    </div>
  );
}
