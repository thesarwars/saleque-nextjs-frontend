"use client";

import React, { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import OnboardingProgress from "@/components/modules/onboarding/wizard/OnboardingProgress";
import { getUserProfile } from "@/lib/auth/userProfile";

const ONBOARDING_STEPS = [
  { label: "Workspace", path: "/onboarding/workspace" },
  { label: "Team", path: "/onboarding/team" },
  { label: "Personalize", path: "/onboarding/personalization" },
];

interface OnboardingLayoutProps {
  children: React.ReactNode;
}

const OnboardingLayout = ({ children }: OnboardingLayoutProps) => {
  const pathname = usePathname();
  const router = useRouter();

  // Email must be verified before onboarding
  useEffect(() => {
    const profile = getUserProfile();
    if (profile?.status === "pending_verification") {
      router.replace(`/verify-email?pending=1&email=${encodeURIComponent(profile.email)}`);
    }
  }, [router]);
  const currentStepIndex = ONBOARDING_STEPS.findIndex(
    (step) => step.path === pathname
  );
  const currentStep = currentStepIndex === -1 ? 0 : currentStepIndex;

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-[#0e0e0d] selection:bg-[#f8a982]/30 relative overflow-hidden">
      {/* Background ambient effects */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-[-15%] left-[-10%] w-[35%] h-[35%] bg-[#FF5E15] blur-[180px] rounded-full opacity-[0.08]" />
        <div className="absolute bottom-[-15%] right-[-10%] w-[35%] h-[35%] bg-[#576BFF] blur-[180px] rounded-full opacity-[0.08]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[50%] h-[50%] bg-[#F42AA4] blur-[200px] rounded-full opacity-[0.03]" />
      </div>

      {/* Main wizard container */}
      <div className="relative z-10 w-full max-w-3xl mx-auto px-6 py-10 sm:py-16 flex flex-col gap-8">
        {/* Logo / Brand */}
       <div className="text-center flex items-center justify-center gap-3">
  {/* Wordmark */}
  <div className="flex items-baseline gap-[1px]">
    <span
      className="text-[1.8rem] font-semibold tracking-[0.18em] uppercase text-white/90"
      style={{ fontFamily: "'Cormorant Garamond', 'Didot', 'Playfair Display', Georgia, serif", letterSpacing: "0.2em" }}
    >
      SALEQUE
    </span>
    <span
      className="text-[1.8rem] font-medium bg-gradient-to-r from-[#FF5E15] via-[#F42AA4] to-[#576BFF] bg-clip-text text-transparent"
      style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", lineHeight: 1 }}
    >
      .
    </span>
  </div>
</div>

        {/* Glass Card */}
        <div
          className="
            relative overflow-hidden rounded-2xl
            bg-white/[0.04] backdrop-blur-xl backdrop-saturate-150
            border border-white/[0.08]
            shadow-[0_8px_60px_-10px_rgba(0,0,0,0.5)]
            ring-1 ring-inset ring-white/[0.05]
          "
        >
          {/* Decorative gradient sheen */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 -z-0 bg-gradient-to-br from-white/[0.06] via-transparent to-transparent"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -top-20 -right-20 -z-0 h-44 w-44 rounded-full bg-[#FF5E15]/10 blur-3xl"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -bottom-16 -left-16 -z-0 h-36 w-36 rounded-full bg-[#576BFF]/10 blur-3xl"
          />

          {/* Card Header — Progress Stepper */}
          <div className="relative z-10 px-6 sm:px-8 pt-6 sm:pt-8 pb-5 border-b border-white/[0.06]">
            <OnboardingProgress
              currentStep={currentStep}
              totalSteps={ONBOARDING_STEPS.length}
              steps={ONBOARDING_STEPS}
            />
          </div>

          {/* Card Body — Step Content */}
          <div className="relative z-10 px-6 sm:px-8 py-8 animate-in fade-in slide-in-from-bottom-3 duration-500">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};

export default OnboardingLayout;
