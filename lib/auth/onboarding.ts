import { updateOnboarding, type OnboardingStep } from "@/lib/auth/api";
import { getClientAccessToken, getUserProfile, saveUserProfile } from "@/lib/auth/userProfile";

export const ONBOARDING_STEPS: OnboardingStep[] = ["workspace", "team", "personalization"];

/** Steps from `step` (inclusive) to the end — what gets recorded when skipping out. */
export function remainingSteps(step: OnboardingStep): OnboardingStep[] {
  return ONBOARDING_STEPS.slice(ONBOARDING_STEPS.indexOf(step));
}

/**
 * Persist the onboarding outcome on the backend and mirror it into the cached
 * session profile (which the dashboard gate reads).
 */
export async function recordOnboarding(
  status: "completed" | "skipped",
  skippedSteps: OnboardingStep[] = []
): Promise<void> {
  const token = getClientAccessToken();
  if (token) {
    await updateOnboarding(token, status, skippedSteps);
  }
  const profile = getUserProfile();
  if (profile) {
    saveUserProfile({ ...profile, onboarding_status: status });
  }
}
