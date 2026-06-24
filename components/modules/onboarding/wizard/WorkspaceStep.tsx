"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import OnboardingStepHeader from "./OnboardingStepHeader";
import OnboardingActions from "./OnboardingActions";
import { getUserProfile, getActiveWorkspaceId } from "@/lib/auth/userProfile";
import { updateWorkspace } from "@/lib/workspace/api";

const WorkspaceStep = () => {
  const router = useRouter();
  const [saving, setSaving] = useState(false);

  const userName = getUserProfile()?.full_name?.split(" ")[0] ?? "My";
  const SUGGESTED_NAMES = [
    `${userName}'s Workspace`,
    "Sales HQ",
    "My CRM",
    "Growth Team",
  ];

  const [workspaceName, setWorkspaceName] = useState(SUGGESTED_NAMES[0]);

  const handleContinue = async () => {
    const name = workspaceName.trim();
    if (!name) return;

    const workspaceId = getActiveWorkspaceId();
    if (!workspaceId) {
      router.push("/onboarding/team");
      return;
    }

    setSaving(true);
    try {
      await updateWorkspace(workspaceId, { name });
      router.push("/onboarding/team");
    } catch {
      toast.error("Failed to save workspace name. You can rename it later in Settings.");
      router.push("/onboarding/team");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <OnboardingStepHeader
        emoji="✨"
        title="Let's name your workspace"
        description="This is where your team will manage leads, deals, and grow together."
      />

      <div className="space-y-3">
        <Label htmlFor="workspace-name" className="text-white font-bold">
          Workspace name
        </Label>
        <Input
          id="workspace-name"
          type="text"
          value={workspaceName}
          onChange={(e) => setWorkspaceName(e.target.value)}
          placeholder="e.g. Acme Sales HQ"
          className="bg-white/5 border-white/10 dark:text-white h-12 rounded-xl focus-visible:ring-[#f8a982]/50"
        />
      </div>

      {/* Suggested workspace names */}
      <div className="space-y-2.5">
        <p className="text-xs font-medium text-white/40">Example workspace names:</p>
        <div className="flex flex-wrap gap-2">
          {SUGGESTED_NAMES.map((name) => (
            <button
              key={name}
              type="button"
              onClick={() => setWorkspaceName(name)}
              className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 border ${
                workspaceName === name
                  ? "bg-[#FF5E15]/15 border-[#FF5E15]/40 text-[#FF5E15]"
                  : "bg-white/5 border-white/10 text-white/50 hover:bg-white/10 hover:text-white/70 hover:border-white/20"
              }`}
            >
              {name}
            </button>
          ))}
        </div>
      </div>

      <OnboardingActions
        onContinue={handleContinue}
        disabled={!workspaceName.trim() || saving}
        continueLabel={saving ? "Saving…" : "Continue"}
        stepKey="workspace"
      />
    </div>
  );
};

export default WorkspaceStep;
