"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";

import { getMe } from "@/lib/auth/api";
import {
  getClientAccessToken,
  getUserProfile,
  saveUserProfile,
} from "@/lib/auth/userProfile";
import type { UserProfile } from "@/lib/auth/types";

/**
 * Gates the dashboard: unverified users go to /verify-email, verified users
 * who haven't completed or skipped the first-run wizard go to /onboarding.
 * Renders nothing — it only redirects.
 */
export function OnboardingGuard() {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const redirectFor = (profile: UserProfile | null): string | null => {
      if (!profile) return null;
      if (profile.status === "pending_verification") {
        return `/verify-email?pending=1&email=${encodeURIComponent(profile.email)}`;
      }
      if (profile.onboarding_status === "pending") {
        return "/onboarding/workspace";
      }
      return null;
    };

    // Fast path: cached session profile
    const cachedTarget = redirectFor(getUserProfile());
    if (cachedTarget) {
      router.replace(cachedTarget);
      return;
    }

    // Authoritative check (covers logins from other devices / stale cache)
    const token = getClientAccessToken();
    if (!token) return;
    getMe(token)
      .then((me) => {
        saveUserProfile(me);
        const target = redirectFor(me);
        if (target) router.replace(target);
      })
      .catch(() => {});
  }, [router, pathname]);

  return null;
}
