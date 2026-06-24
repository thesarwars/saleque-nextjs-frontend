"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { completeOnboarding } from "@/lib/onboarding/api";
import { getUserProfile, saveUserProfile } from "@/lib/auth/userProfile";
import OnboardingStepHeader from "./OnboardingStepHeader";
import OnboardingActions from "./OnboardingActions";

interface IndustryOption {
  id: string;
  label: string;
  emoji: string;
}

const INDUSTRY_OPTIONS: IndustryOption[] = [
  { id: "real-estate", label: "Real Estate", emoji: "🏠" },
  { id: "saas", label: "SaaS", emoji: "💻" },
  { id: "consulting", label: "Consulting", emoji: "📊" },
  { id: "e-commerce", label: "E-Commerce", emoji: "🛒" },
  { id: "marketing", label: "Marketing & Ads", emoji: "📣" },
  { id: "healthcare", label: "Healthcare", emoji: "🏥" },
  { id: "finance", label: "Finance & Banking", emoji: "💰" },
  { id: "education", label: "Education", emoji: "📚" },
  { id: "manufacturing", label: "Manufacturing", emoji: "🏭" },
  { id: "legal", label: "Legal Services", emoji: "⚖️" },
  { id: "insurance", label: "Insurance", emoji: "🛡️" },
  { id: "other", label: "Other", emoji: "🚀" },
];

const PersonalizationStep = () => {
  const router = useRouter();
  const [selectedIndustry, setSelectedIndustry] = useState<string | null>(null);
  const [finishing, setFinishing] = useState(false);

  const handleFinish = async () => {
    if (selectedIndustry) {
      localStorage.setItem("onboarding_industry", selectedIndustry);
    }
    setFinishing(true);
    try {
      // Resolve the selected id to its human-readable label for backend storage.
      const sellsDescription = selectedIndustry
        ? (INDUSTRY_OPTIONS.find((o) => o.id === selectedIndustry)?.label ?? selectedIndustry)
        : undefined;

      // POST /onboarding/complete — persists sells_description on the workspace
      // AND performs the same status transition as /auth/me/onboarding.
      const result = await completeOnboarding({ sellsDescription });

      // Mirror the completed status into the cached session profile so the
      // dashboard gate (which reads localStorage) sees the transition immediately,
      // replicating the side-effect that recordOnboarding("completed") would have done.
      const profile = getUserProfile();
      if (profile) {
        saveUserProfile({ ...profile, onboarding_status: result.onboarding_status });
      }

      router.push("/");
    } catch {
      toast.error("Couldn't save your progress — please try again.");
      setFinishing(false);
    }
  };

  return (
    <div className="space-y-8">
      <OnboardingStepHeader
        emoji="🎯"
        title="What do you sell?"
        description="This helps us personalize your workspace with AI prompt templates tailored to your industry."
      />

      {/* Industry cards grid — Jira-inspired */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
        {INDUSTRY_OPTIONS.map((option) => (
          <button
            key={option.id}
            type="button"
            onClick={() => setSelectedIndustry(option.id)}
            className={cn(
              "flex items-center gap-3 p-3.5 rounded-xl border text-left transition-all duration-200 group",
              selectedIndustry === option.id
                ? "bg-[#FF5E15]/10 border-[#FF5E15]/40 ring-1 ring-[#FF5E15]/20"
                : "bg-white/[0.03] border-white/10 hover:bg-white/[0.06] hover:border-white/20"
            )}
          >
            <span className="text-xl shrink-0 group-hover:scale-110 transition-transform duration-200">
              {option.emoji}
            </span>
            <span
              className={cn(
                "text-sm font-medium transition-colors duration-200",
                selectedIndustry === option.id
                  ? "text-white"
                  : "text-white/60 group-hover:text-white/80"
              )}
            >
              {option.label}
            </span>
            {/* Selection indicator */}
            {selectedIndustry === option.id && (
              <div className="ml-auto shrink-0 w-5 h-5 rounded-full bg-gradient-to-r from-[#FF5E15] to-[#F42AA4] flex items-center justify-center animate-in zoom-in-50 duration-200">
                <svg
                  width="10"
                  height="10"
                  viewBox="0 0 12 12"
                  fill="none"
                >
                  <path
                    d="M2 6L5 9L10 3"
                    stroke="white"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            )}
          </button>
        ))}
      </div>

      <OnboardingActions
        onContinue={handleFinish}
        continueLabel={finishing ? "Finishing…" : "Get Started"}
        disabled={finishing}
        showBack
        backHref="/onboarding/team"
        skipLabel="Skip & go to dashboard"
        stepKey="personalization"
      />
    </div>
  );
};

export default PersonalizationStep;
