"use client";

import React, { useCallback } from "react";
import { FieldValues } from "react-hook-form";
import ReuseableModal from "@/components/shared/CommonPageComponent/ReuseableModal";
import ReuseableForm from "@/components/shared/Form/ReuseableForm";
import ReuseableShadcnInput from "@/components/shared/Form/ReuseableShadcnInput";
import ReuseableShadcnSelect from "@/components/shared/Form/ReuseableShadcnSelect";
import ReuseableShadcnSwitch from "@/components/shared/Form/ReuseableShadcnSwitch";
import { Button } from "@/components/ui/button";
import { FIELD_TYPES } from "./CustomFieldsDemoData";

interface AddFieldModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (data: FieldValues) => void;
}

const AddFieldModal = ({ isOpen, onOpenChange, onAdd }: AddFieldModalProps) => {
  const handleAdd = useCallback((data: FieldValues) => {
    onAdd(data);
    onOpenChange(false);
  }, [onAdd, onOpenChange]);

  const fieldTypeOptions = FIELD_TYPES.map(type => ({
    label: type.label,
    value: type.type
  }));

  return (
    <ReuseableModal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      title="Create Custom Field"
      maxWidth="600px"
    >
      <div className="p-6 pt-2">
        <ReuseableForm onSubmit={handleAdd} defaultValues={{ isRequired: false }}>
          <div className="grid grid-cols-2 gap-4 mb-6 pt-5">
            <ReuseableShadcnInput
              type="text"
              name="name"
              label="Field Name"
              placeholder="Enter field name"
            />
            <ReuseableShadcnSelect
              name="type"
              label="Field Type"
              placeholder="Select field type"
              options={fieldTypeOptions}
            />
          </div>

          <div className="flex items-center justify-between p-4 rounded-xl bg-muted/20 dark:bg-white/5 border border-border dark:border-white/10 mb-8">
            <div className="space-y-0.5">
              <h4 className="text-sm font-semibold text-foreground dark:text-white">
                Required field
              </h4>
              <p className="text-xs text-muted-foreground">
                Make this field mandatory
              </p>
            </div>
            <ReuseableShadcnSwitch
              name="isRequired"
              label=""
              switchClassName="data-[state=checked]:bg-[#f8a982] dark:data-[state=checked]:bg-[#f8a982] data-[state=checked]:border-[#f8a982] dark:[&_[data-slot=switch-thumb]]:bg-white"
            />
          </div>

          <div className="flex justify-end pt-4 border-t border-border dark:border-white/10">
            <Button
              type="submit"
              className="bg-muted dark:bg-white/10 hover:bg-muted/80 dark:hover:bg-white/20 text-foreground dark:text-white rounded-xl px-8 h-12 text-sm font-bold transition-all shadow-lg active:scale-95 border-none"
            >
              Create Field
            </Button>
          </div>
        </ReuseableForm>
      </div>
    </ReuseableModal>
  );
};

export default AddFieldModal;
