"use client";

import { useEffect, useState } from "react";
import type { FieldValues } from "react-hook-form";
import ReuseableForm from "@/components/shared/Form/ReuseableForm";
import ReuseableShadcnInput from "@/components/shared/Form/ReuseableShadcnInput";
import ReuseableShadcnSelect from "@/components/shared/Form/ReuseableShadcnSelect";
import { Button } from "@/components/ui/button";
import ReuseableModal from "@/components/shared/CommonPageComponent/ReuseableModal";
import { inviteMember, listRoles } from "@/lib/workspace/api";
import type { RoleItem } from "@/lib/workspace/types";
import { toast } from "sonner";

interface InviteMemberModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  workspaceId: string;
  onSuccess?: () => void;
}

const InviteMemberModal = ({
  isOpen,
  onOpenChange,
  workspaceId,
  onSuccess,
}: InviteMemberModalProps) => {
  const [submitting, setSubmitting] = useState(false);
  const [roles, setRoles] = useState<RoleItem[]>([]);

  useEffect(() => {
    if (!isOpen || !workspaceId) return;
    listRoles(workspaceId)
      .then(setRoles)
      .catch(() => toast.error("Failed to load roles"));
  }, [isOpen, workspaceId]);

  const roleOptions = roles.map((r) => ({
    label: r.display_name,
    value: r.id,
  }));

  const defaultRoleId = roles.find((r) => r.name === "member")?.id ?? "";

  const handleSubmit = async (data: FieldValues) => {
    setSubmitting(true);
    try {
      await inviteMember(workspaceId, {
        email: data.email,
        role_id: data.role_id,
      });
      toast.success(`Invitation sent to ${data.email}`);
      onOpenChange(false);
      onSuccess?.();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to send invite");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ReuseableModal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      title="Add New Member"
      maxWidth="500px"
    >
      <div className="p-4 sm:p-6">
        <ReuseableForm
          key={defaultRoleId}
          onSubmit={handleSubmit}
          defaultValues={{ role_id: defaultRoleId }}
        >
          <div className="flex flex-col gap-5 sm:gap-6">
            <ReuseableShadcnInput
              name="email"
              label="Email"
              type="email"
              placeholder="Enter email address"
              labelClassName="text-foreground dark:text-white font-semibold mb-2"
              inputClassName="bg-muted/30 dark:bg-white/5 border-border dark:border-white/10 text-foreground dark:text-white h-12 rounded-xl focus:ring-[#f8a982]/50 focus:border-[#f8a982]"
              parentClassName="space-y-0"
            />

            <ReuseableShadcnSelect
              name="role_id"
              label="Role"
              placeholder={roles.length === 0 ? "Loading roles…" : "Select a role"}
              options={roleOptions}
              labelClassName="text-foreground dark:text-white font-semibold mb-2"
              triggerClassName="bg-muted/30 dark:bg-white/5 border-border dark:border-white/10 text-foreground dark:text-white h-12 rounded-xl text-left"
              parentClassName="space-y-0"
              contentClassName="bg-white dark:bg-[#1a1a1a] border-border dark:border-white/10 text-foreground dark:text-white"
            />

            <div className="flex justify-end mt-2 sm:mt-4">
              <Button
                type="submit"
                disabled={submitting || roles.length === 0}
                className="w-full sm:w-auto bg-[#1c1c1b] dark:bg-white/10 hover:bg-[#1c1c1b]/90 dark:hover:bg-white/15 text-white px-10 py-6 rounded-xl text-md font-semibold transition-all shadow-lg active:scale-95"
              >
                {submitting ? "Sending…" : "Send Invite"}
              </Button>
            </div>
          </div>
        </ReuseableForm>
      </div>
    </ReuseableModal>
  );
};

export default InviteMemberModal;
