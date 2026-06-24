"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { OnboardingStep } from "@/lib/auth/api";
import { recordOnboarding, remainingSteps } from "@/lib/auth/onboarding";

interface OnboardingActionsProps {
  onContinue?: () => void;
  continueLabel?: string;
  showSkip?: boolean;
  skipLabel?: string;
  showBack?: boolean;
  backHref?: string;
  disabled?: boolean;
  type?: "button" | "submit";
  /** Which wizard step this is — skipping records this step and all later ones. */
  stepKey?: OnboardingStep;
}

const OnboardingActions = ({
  onContinue,
  continueLabel = "Continue",
  showSkip = true,
  skipLabel = "Skip for now",
  showBack = false,
  backHref,
  disabled = false,
  type = "button",
  stepKey,
}: OnboardingActionsProps) => {
  const router = useRouter();
  const [skipping, setSkipping] = useState(false);

  const handleSkip = async () => {
    setSkipping(true);
    try {
      // Record the skip so we can remind the user later
      await recordOnboarding("skipped", stepKey ? remainingSteps(stepKey) : []);
      router.push("/");
    } catch {
      toast.error("Couldn't save your progress — please try again.");
      setSkipping(false);
    }
  };

  const handleBack = () => {
    if (backHref) router.push(backHref);
  };

  return (
    <div className="flex flex-col items-center gap-4 w-full pt-2">
      <div className="flex items-center gap-3 w-full">
        {showBack && (
          <Button
            type="button"
            variant="outline"
            onClick={handleBack}
            className="h-11 px-6 rounded-xl bg-transparent border-white/10 hover:bg-white/5 text-white/70 hover:text-white font-medium transition-all"
          >
            Back
          </Button>
        )}
        <Button
          type={type}
          onClick={type === "button" ? onContinue : undefined}
          disabled={disabled || skipping}
          className="h-12 flex-1 rounded-xl text-white font-bold transition-all shadow-lg active:scale-[0.98] border-none"
          style={{ background: 'linear-gradient(90deg, #FF5E15 0%, #F42AA4 50%, #576BFF 100%)' }}
        >
          {continueLabel}
        </Button>
      </div>
      {showSkip && (
        <button
          type="button"
          onClick={handleSkip}
          disabled={skipping}
          className="text-sm text-white/40 hover:text-white/70 transition-colors font-medium disabled:opacity-60"
        >
          {skipping ? "Saving…" : skipLabel}
        </button>
      )}
    </div>
  );
};

export default OnboardingActions;
