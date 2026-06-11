"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { X, Plus, ChevronDown } from "lucide-react";
import { toast } from "sonner";
import OnboardingStepHeader from "./OnboardingStepHeader";
import OnboardingActions from "./OnboardingActions";
import { getActiveWorkspaceId } from "@/lib/auth/userProfile";
import { listRoles, inviteMember } from "@/lib/workspace/api";
import type { RoleItem } from "@/lib/workspace/types";

type RoleName = "admin" | "manager" | "member" | "viewer";

interface TeamMember {
  id: string;
  email: string;
  role: RoleName;
}

const ROLE_OPTIONS: { label: string; value: RoleName }[] = [
  { label: "Admin", value: "admin" },
  { label: "Manager", value: "manager" },
  { label: "Member", value: "member" },
  { label: "Viewer", value: "viewer" },
];

const ROLE_COLORS: Record<RoleName, string> = {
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
  const [roles, setRoles] = useState<RoleItem[]>([]);
  const [sending, setSending] = useState(false);

  const workspaceId = getActiveWorkspaceId();

  useEffect(() => {
    if (!workspaceId) return;
    listRoles(workspaceId).then(setRoles).catch(() => {});
  }, [workspaceId]);

  // Map role name → UUID
  const roleIdFor = (roleName: RoleName): string | null =>
    roles.find((r) => r.name === roleName)?.id ?? null;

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

  const updateRole = (id: string, role: RoleName) => {
    setMembers((prev) =>
      prev.map((m) => (m.id === id ? { ...m, role } : m))
    );
    setOpenRoleId(null);
  };

  const handleSubmit = async () => {
    const validMembers = members.filter((m) => m.email.trim());

    if (validMembers.length === 0 || !workspaceId) {
      router.push("/onboarding/personalization");
      return;
    }

    setSending(true);
    const results = await Promise.allSettled(
      validMembers.map((m) => {
        const role_id = roleIdFor(m.role);
        if (!role_id) return Promise.reject(new Error(`Unknown role: ${m.role}`));
        return inviteMember(workspaceId, { email: m.email.trim(), role_id });
      })
    );

    const succeeded = results.filter((r) => r.status === "fulfilled").length;
    const failed = results.filter((r) => r.status === "rejected").length;

    if (failed === 0) {
      toast.success(
        succeeded === 1
          ? "Invite sent!"
          : `${succeeded} invites sent!`
      );
    } else if (succeeded > 0) {
      toast.warning(`${succeeded} invite(s) sent, ${failed} failed.`);
    } else {
      toast.error("Failed to send invites. You can invite team members from Settings later.");
    }

    setSending(false);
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
        <Label className="text-white font-bold">Team members</Label>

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
                  className="h-12 px-3 rounded-xl bg-white/5 border border-white/10 flex items-center gap-1.5 hover:bg-white/10 transition-all min-w-27.5 justify-between text-white"
                >
                  <span className={`text-sm font-medium capitalize ${ROLE_COLORS[member.role]}`}>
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
        continueLabel={sending ? "Sending…" : "Send Invites & Continue"}
        disabled={sending}
        showBack
        backHref="/onboarding/workspace"
        stepKey="team"
      />
    </div>
  );
};

export default TeamStep;
