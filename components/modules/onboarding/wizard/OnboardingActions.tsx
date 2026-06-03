"use client";

import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

interface OnboardingActionsProps {
  onContinue?: () => void;
  continueLabel?: string;
  showSkip?: boolean;
  skipLabel?: string;
  showBack?: boolean;
  backHref?: string;
  disabled?: boolean;
  type?: "button" | "submit";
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
}: OnboardingActionsProps) => {
  const router = useRouter();

  const handleSkip = () => {
    router.push("/");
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
          disabled={disabled}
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
          className="text-sm text-white/40 hover:text-white/70 transition-colors font-medium"
        >
          {skipLabel}
        </button>
      )}
    </div>
  );
};

export default OnboardingActions;
