"use client";

import ReuseableModal from "@/components/shared/CommonPageComponent/ReuseableModal";
import ReuseableForm from "@/components/shared/Form/ReuseableForm";
import ReuseableShadcnInput from "@/components/shared/Form/ReuseableShadcnInput";
import { Button } from "@/components/ui/button";

interface AddPipelineModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: { name: string }) => void;
}

const AddPipelineModal = ({
  isOpen,
  onClose,
  onSubmit,
}: AddPipelineModalProps) => {
  return (
    <ReuseableModal
      isOpen={isOpen}
      onOpenChange={(open) => !open && onClose()}
      title="Create New Pipeline"
      maxWidth="500px"
    >
      <div className="p-8">
        <ReuseableForm
          onSubmit={(data) => {
            onSubmit(data as { name: string });
            onClose();
          }}
          defaultValues={{ name: "" }}
        >
          <div className="flex flex-col gap-8">
            <ReuseableShadcnInput
              type="text"
              name="name"
              label="Pipeline Name"
              placeholder="Enter pipeline name (e.g. 2nd pipeline)"
              labelClassName="text-foreground dark:text-white font-semibold mb-2"
              inputClassName="bg-muted/30 dark:bg-white/5 border-border dark:border-white/10 text-foreground dark:text-white h-12 rounded-xl focus:ring-[#f8a982]/50 focus:border-[#f8a982]"
              parentClassName="space-y-0"
            />

            <div className="flex justify-end">
              <Button
                type="submit"
                className="bg-[#1c1c1b] dark:bg-white/10 hover:bg-[#1c1c1b]/90 dark:hover:bg-white/15 text-white px-10 py-6 rounded-xl text-md font-semibold transition-all shadow-lg active:scale-95"
              >
                Create Pipeline
              </Button>
            </div>
          </div>
        </ReuseableForm>
      </div>
    </ReuseableModal>
  );
};

export default AddPipelineModal;
