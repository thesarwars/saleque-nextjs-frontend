/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";


import ReuseableForm from "@/components/shared/Form/ReuseableForm";
import ReuseableShadcnInput from "@/components/shared/Form/ReuseableShadcnInput";
import ReuseableShadcnSelect from "@/components/shared/Form/ReuseableShadcnSelect";
import { Button } from "@/components/ui/button";
import ReuseableModal from "@/components/shared/CommonPageComponent/ReuseableModal";

interface InviteMemberModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: any) => void;
}

const roleOptions = [
  { label: "Admin", value: "admin" },
  { label: "Editor", value: "editor" },
  { label: "User", value: "user" },
  { label: "Viewer", value: "viewer" },
];

const InviteMemberModal = ({
  isOpen,
  onOpenChange,
  onSubmit,
}: InviteMemberModalProps) => {
  return (
    <ReuseableModal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      title="Add New Member"
      maxWidth="500px"
    >
      <div className="p-4 sm:p-6">
        <ReuseableForm
          onSubmit={onSubmit}
          defaultValues={{ role: "user" }}
        >
          <div className="flex flex-col gap-5 sm:gap-6">
            <ReuseableShadcnInput
              name="email"
              label="Email"
              type="email"
              placeholder="Enter your email"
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

            <div className="flex justify-end mt-2 sm:mt-4">
              <Button
                type="submit"
                className="w-full sm:w-auto bg-[#1c1c1b] dark:bg-white/10 hover:bg-[#1c1c1b]/90 dark:hover:bg-white/15 text-white px-10 py-6 rounded-xl text-md font-semibold transition-all shadow-lg active:scale-95"
              >
                Send Invite
              </Button>
            </div>
          </div>
        </ReuseableForm>
      </div>
    </ReuseableModal>
  );
};

export default InviteMemberModal;
