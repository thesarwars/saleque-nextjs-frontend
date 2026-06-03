"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { X, Plus, ChevronDown } from "lucide-react";
import OnboardingStepHeader from "./OnboardingStepHeader";
import OnboardingActions from "./OnboardingActions";

type Role = "admin" | "manager" | "member" | "viewer";

interface TeamMember {
  id: string;
  email: string;
  role: Role;
}

const ROLE_OPTIONS: { label: string; value: Role }[] = [
  { label: "Admin", value: "admin" },
  { label: "Manager", value: "manager" },
  { label: "Member", value: "member" },
  { label: "Viewer", value: "viewer" },
];

const ROLE_COLORS: Record<Role, string> = {
  admin: "text-[#FF5E15]",
  manager: "text-[#F42AA4]",
  member: "text-[#576BFF]",
  viewer: "text-white/50",
};

const TeamStep = () => {
  const router = useRouter();
  const [members, setMembers] = useState<TeamMember[]>([
    { id: crypto.randomUUID(), email: "", role: "member" },
  ]);
  const [openRoleId, setOpenRoleId] = useState<string | null>(null);

  const addMember = () => {
    setMembers((prev) => [
      ...prev,
      { id: crypto.randomUUID(), email: "", role: "member" },
    ]);
  };

  const removeMember = (id: string) => {
    setMembers((prev) => prev.filter((m) => m.id !== id));
  };

  const updateEmail = (id: string, email: string) => {
    setMembers((prev) =>
      prev.map((m) => (m.id === id ? { ...m, email } : m))
    );
  };

  const updateRole = (id: string, role: Role) => {
    setMembers((prev) =>
      prev.map((m) => (m.id === id ? { ...m, role } : m))
    );
    setOpenRoleId(null);
  };

  const handleSubmit = () => {
    const validMembers = members.filter((m) => m.email.trim());

    if (validMembers.length > 0) {
      // API call will be implemented later
      console.log("Team invitations payload:", validMembers);
    }

    router.push("/onboarding/personalization");
  };

  return (
    <div className="space-y-8">
      <OnboardingStepHeader
        emoji="👥"
        title="Bring your team in"
        description="Invite your colleagues to collaborate. You can always do this later."
      />

      <div className="space-y-3">
        <Label className="text-white font-bold">
          Team members
        </Label>

        <div className="space-y-2.5">
          {members.map((member) => (
            <div
              key={member.id}
              className="flex items-center gap-2 group animate-in fade-in slide-in-from-top-1 duration-200"
            >
              {/* Email input */}
              <div className="flex-1">
                <Input
                  type="email"
                  value={member.email}
                  onChange={(e) => updateEmail(member.id, e.target.value)}
                  placeholder="colleague@company.com"
                  className="bg-white/5 border-white/10 dark:text-white h-12 rounded-xl focus-visible:ring-[#f8a982]/50"
                />
              </div>

              {/* Role selector */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() =>
                    setOpenRoleId(openRoleId === member.id ? null : member.id)
                  }
                  className="h-12 px-3 rounded-xl bg-white/5 border border-white/10 flex items-center gap-1.5 hover:bg-white/10 transition-all min-w-[110px] justify-between text-white"
                >
                  <span
                    className={`text-sm font-medium capitalize ${ROLE_COLORS[member.role]}`}
                  >
                    {member.role}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-white/30" />
                </button>

                {openRoleId === member.id && (
                  <div className="absolute top-full right-0 mt-1 w-[140px] rounded-xl bg-[#1c1c1b] border border-white/10 shadow-xl shadow-black/40 py-1 z-50 animate-in fade-in slide-in-from-top-1 duration-150">
                    {ROLE_OPTIONS.map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => updateRole(member.id, option.value)}
                        className={`w-full px-3 py-2 text-left text-sm font-medium hover:bg-white/5 transition-colors capitalize ${
                          member.role === option.value
                            ? ROLE_COLORS[option.value]
                            : "text-white/70"
                        }`}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Remove button */}
              <button
                type="button"
                onClick={() => removeMember(member.id)}
                className="h-12 w-12 rounded-xl flex items-center justify-center text-white/50 hover:text-red-500 bg-white/5 transition-all shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        {/* Add another member */}
        <Button
          type="button"
          variant="ghost"
          onClick={addMember}
          className="h-10 rounded-xl text-white/40 hover:text-white/70 hover:bg-white/5 gap-1.5 font-medium text-sm px-3"
        >
          <Plus className="w-4 h-4" />
          Add another
        </Button>
      </div>

      <OnboardingActions
        onContinue={handleSubmit}
        continueLabel="Send Invites & Continue"
        showBack
        backHref="/onboarding/workspace"
      />
    </div>
  );
};

export default TeamStep;
