"use client";

import { useState } from "react";
import ReuseableForm from "@/components/shared/Form/ReuseableForm";
import ReuseableShadcnInput from "@/components/shared/Form/ReuseableShadcnInput";
import ReuseableShadcnSelect from "@/components/shared/Form/ReuseableShadcnSelect";
import { Button } from "@/components/ui/button";
import ReuseableModal from "@/components/shared/CommonPageComponent/ReuseableModal";
import { inviteMember } from "@/lib/workspace/api";
import { toast } from "sonner";

interface InviteMemberModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  workspaceId: string;
  onSuccess?: () => void;
}

const roleOptions = [
  { label: "Admin", value: "admin" },
  { label: "Member", value: "member" },
  { label: "Viewer", value: "viewer" },
];

const InviteMemberModal = ({
  isOpen,
  onOpenChange,
  workspaceId,
  onSuccess,
}: InviteMemberModalProps) => {
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (data: { email: string; role: string }) => {
    setSubmitting(true);
    try {
      await inviteMember(workspaceId, {
        email: data.email,
        role_id: data.role,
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
      <div className="p-6">
        <ReuseableForm onSubmit={handleSubmit} defaultValues={{ role: "member" }}>
          <div className="flex flex-col gap-6">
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
              name="role"
              label="Role"
              placeholder="Select a role"
              options={roleOptions}
              labelClassName="text-foreground dark:text-white font-semibold mb-2"
              triggerClassName="bg-muted/30 dark:bg-white/5 border-border dark:border-white/10 text-foreground dark:text-white h-12 rounded-xl text-left"
              parentClassName="space-y-0"
              contentClassName="bg-white dark:bg-[#1a1a1a] border-border dark:border-white/10 text-foreground dark:text-white"
            />

            <div className="flex justify-end mt-4">
              <Button
                type="submit"
                disabled={submitting}
                className="bg-[#1c1c1b] dark:bg-white/10 hover:bg-[#1c1c1b]/90 dark:hover:bg-white/15 text-white px-10 py-6 rounded-xl text-md font-semibold transition-all shadow-lg active:scale-95"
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
