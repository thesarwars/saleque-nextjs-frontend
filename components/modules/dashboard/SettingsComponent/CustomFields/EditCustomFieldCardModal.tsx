/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useCallback, useState, useEffect } from "react";
import { FieldValues, SubmitHandler, useForm, FormProvider, useWatch } from "react-hook-form";
import { Plus, Trash2} from "lucide-react";
import { toast } from "sonner";
import ReuseableModal from "@/components/shared/CommonPageComponent/ReuseableModal";
import ReuseableShadcnInput from "@/components/shared/Form/ReuseableShadcnInput";
import ReuseableShadcnSelect from "@/components/shared/Form/ReuseableShadcnSelect";
import ReuseableShadcnSwitch from "@/components/shared/Form/ReuseableShadcnSwitch";
import ReuseableShadcnMultiSelect from "@/components/shared/Form/ReuseableShadcnMultiSelect";
import { Button } from "@/components/ui/button";
import { TCustomField, FIELD_TYPES, TOption, APPLIES_TO_OPTIONS } from "./CustomFieldsDemoData";

interface EditCustomFieldCardModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  field: TCustomField | null;
  onSave: (data: TCustomField) => Promise<boolean>;
  saving?: boolean;
}

const EditCustomFieldCardModal = ({ isOpen, onOpenChange, field, onSave, saving = false }: EditCustomFieldCardModalProps) => {
  const [options, setOptions] = useState<TOption[]>([]);
  const [newOption, setNewOption] = useState("");
  const [prevFieldId, setPrevFieldId] = useState<string | null>(null);

  const methods = useForm({
    defaultValues: {
      name: "",
      type: "" as any,
      isRequired: false,
      appliesTo: [] as string[],
    }
  });

  const { reset, control, handleSubmit } = methods;
  const fieldType = useWatch({
    control,
    name: "type",
  });

  // Adjust state during render to avoid cascading renders in useEffect (React 19 Best Practice)
  if (field && field.id !== prevFieldId) {
    setPrevFieldId(field.id);
    setOptions(field.options || []);
  }

  useEffect(() => {
    if (field) {
      reset({
        name: field.name,
        type: field.type,
        isRequired: field.isRequired,
        appliesTo: field.appliesTo,
      });
    }
  }, [field, reset]);

  const handleAddOption = useCallback(() => {
    if (newOption.trim()) {
      setOptions(prev => [...prev, { label: newOption, value: newOption.toLowerCase().replace(/\s+/g, "-") }]);
      setNewOption("");
    }
  }, [newOption]);

  const handleRemoveOption = useCallback((index: number) => {
    setOptions(prev => prev.filter((_, i) => i !== index));
  }, []);

  const handleSave: SubmitHandler<FieldValues> = useCallback(async (data) => {
    if (!field) return;

    const appliesTo: string[] = Array.isArray(data.appliesTo) ? data.appliesTo : [];
    if (appliesTo.length === 0) {
      toast.error("Select at least one record type");
      return;
    }

    const updatedField: TCustomField = {
      ...field,
      name: data.name,
      type: data.type,
      isRequired: data.isRequired,
      options: (data.type === 'single-select' || data.type === 'multi-select') ? options : undefined,
      appliesTo,
    };

    const ok = await onSave(updatedField);
    if (ok) onOpenChange(false);
  }, [field, options, onSave, onOpenChange]);

  const fieldTypeOptions = FIELD_TYPES.map(type => ({
    label: type.label,
    value: type.type
  }));

  const showOptions = fieldType === 'single-select' || fieldType === 'multi-select';

  return (
    <ReuseableModal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      title="Edit Custom Field"
      maxWidth="600px"
    >
      <div className="p-6 pt-2">
        <FormProvider {...methods}>
          <form onSubmit={handleSubmit(handleSave)}>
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

            <div className="mb-6">
              <ReuseableShadcnMultiSelect
                name="appliesTo"
                label="Applies To"
                placeholder="Select record types"
                options={APPLIES_TO_OPTIONS}
              />
            </div>

            <div className="flex items-center justify-between p-4 rounded-xl bg-muted/20 dark:bg-white/5 border border-border dark:border-white/10 mb-6">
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

            {showOptions && (
              <div className="space-y-4 mb-8">
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-medium text-muted-foreground">Options</label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <input
                        type="text"
                        value={newOption}
                        onChange={(e) => setNewOption(e.target.value)}
                        placeholder="Add an Options"
                        className="w-full h-11 px-4 bg-muted/20 dark:bg-white/5 border border-border dark:border-white/10 rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-[#f8a982]/50 transition-all"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddOption();
                          }
                        }}
                      />
                      <button
                        type="button"
                        onClick={handleAddOption}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-[#f8a982] transition-colors"
                      >
                        <Plus size={18} />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="space-y-2 max-h-48 overflow-y-auto pr-1 custom-scrollbar">
                  {options.map((option, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-3 rounded-xl bg-muted/20 dark:bg-white/5 border border-border dark:border-white/10 group"
                    >
                      <span className="text-sm text-foreground dark:text-white font-medium">
                        {option.label}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveOption(index)}
                        className="text-muted-foreground hover:text-red-500 transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                  {options.length === 0 && (
                    <p className="text-xs text-center text-muted-foreground py-4 border border-dashed border-border dark:border-white/10 rounded-xl">
                      No options added yet.
                    </p>
                  )}
                </div>
              </div>
            )}

            <div className="flex justify-end pt-4 border-t border-border dark:border-white/10">
              <Button
                type="submit"
                disabled={saving}
                className="bg-muted dark:bg-[#2c2c2b] hover:bg-muted/80 dark:hover:bg-[#3c3c3b] text-foreground dark:text-white rounded-xl px-8 h-12 text-sm font-bold transition-all shadow-lg active:scale-95 border-none disabled:opacity-60"
              >
                {saving ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </form>
        </FormProvider>
      </div>
    </ReuseableModal>
  );
};

export default EditCustomFieldCardModal;
