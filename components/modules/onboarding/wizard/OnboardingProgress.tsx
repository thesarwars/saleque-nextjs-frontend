"use client";

import { cn } from "@/lib/utils";

interface OnboardingProgressProps {
  currentStep: number;
  totalSteps: number;
  steps: { label: string; path: string }[];
}

const OnboardingProgress = ({
  currentStep,
  totalSteps,
  steps,
}: OnboardingProgressProps) => {
  const progressPercent = ((currentStep) / totalSteps) * 100;

  return (
    <div className="w-full space-y-3">
      {/* Progress bar */}
      <div className="h-1 w-full rounded-full bg-white/10 overflow-hidden">
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#FF5E15] to-[#F42AA4] transition-all duration-500 ease-out"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Step indicators */}
      <div className="flex items-center justify-between">
        {steps.map((step, index) => (
          <div
            key={step.path}
            className="flex items-center gap-2"
          >
            <div
              className={cn(
                "w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 shrink-0",
                index < currentStep
                  ? "bg-gradient-to-r from-[#FF5E15] to-[#F42AA4] text-white"
                  : index === currentStep
                    ? "border-2 border-[#FF5E15] text-[#FF5E15]"
                    : "border border-white/20 text-white/30"
              )}
            >
              {index < currentStep ? (
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 12 12"
                  fill="none"
                >
                  <path
                    d="M2 6L5 9L10 3"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              ) : (
                index + 1
              )}
            </div>
            <span
              className={cn(
                "text-xs font-medium transition-colors duration-300 hidden sm:block",
                index <= currentStep
                  ? "text-white/80"
                  : "text-white/30"
              )}
            >
              {step.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default OnboardingProgress;
