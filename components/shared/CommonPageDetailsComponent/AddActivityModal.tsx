"use client";

import React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import ReuseableForm from "@/components/shared/Form/ReuseableForm";
import ReuseableShadcnSelect from "@/components/shared/Form/ReuseableShadcnSelect";
import ReuseableShadcnDatePicker from "@/components/shared/Form/ReuseableShadcnDatePicker";
import ReuseableTimePicker from "@/components/shared/Form/ReuseableTimePicker";
import ReuseableShadcnTextarea from "@/components/shared/Form/ReuseableShadcnTextarea";
import Plus from "@/public/assets/saleque-icons/Plus";

import { FieldValues } from "react-hook-form";
import { toast } from "sonner";
import { createActivity } from "@/lib/activity/api";
// Define validation schema
const activitySchema = z.object({
  activityType: z.string().min(1, "Please select an activity type"),
  date: z.date({
    message: "Please pick a date",
  }),
  time: z.string().min(1, "Please select a time"),
  description: z.string().min(1, "Please enter a description"),
});

type ActivityFormValues = z.infer<typeof activitySchema>;

interface AddActivityModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** Record the activity belongs to; when provided the modal saves via the API. */
  parentKind?: "lead" | "account" | "deal" | "task";
  parentId?: string;
  onSuccess?: (data: ActivityFormValues) => void;
}

const activityOptions = [
  { label: "Notes", value: "note" },
  { label: "Email", value: "email" },
  { label: "Call", value: "call" },
  { label: "Meeting", value: "meeting" },
];

/** Combine the picked date with a "HH:MM" / "HH:MM AM" time string. */
function combineDateTime(date: Date, time: string): Date {
  const result = new Date(date);
  const match = time.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
  if (match) {
    let hours = parseInt(match[1], 10);
    const minutes = parseInt(match[2], 10);
    const meridiem = match[3]?.toUpperCase();
    if (meridiem === "PM" && hours < 12) hours += 12;
    if (meridiem === "AM" && hours === 12) hours = 0;
    result.setHours(hours, minutes, 0, 0);
  }
  return result;
}

const AddActivityModal = ({ isOpen, onClose, parentKind, parentId, onSuccess }: AddActivityModalProps) => {
  const [submitting, setSubmitting] = React.useState(false);

  const onSubmit = async (data: FieldValues) => {
    const values = data as ActivityFormValues;
    if (!parentKind || !parentId) {
      // No record context (legacy usage) — nothing to persist against
      onSuccess?.(values);
      onClose();
      return;
    }
    setSubmitting(true);
    try {
      await createActivity({
        parent_kind: parentKind,
        parent_id: parentId,
        kind: values.activityType as "note" | "email" | "call" | "meeting",
        body: values.description,
        occurred_at: combineDateTime(values.date, values.time).toISOString(),
      });
      toast.success("Activity added");
      onSuccess?.(values);
      onClose();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to add activity");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        overlayClassName="bg-black/40 backdrop-blur-sm"
        className="sm:max-w-[480px] bg-white dark:bg-[#111111] border-slate-200 dark:border-white/5 p-0 overflow-hidden rounded-2xl shadow-2xl transition-colors duration-300"
      >
        {/* Custom Header Area */}
        <div className="p-5 flex flex-col gap-1 relative">
          <div className="flex items-center justify-between group">
            <div className="flex items-center gap-3">
              <div className="shrink-0 ">
                <Plus width={22} height={22} color="currentColor" />
              </div>
              <DialogTitle className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
                Add Activity
              </DialogTitle>
            </div>
          </div>
          <DialogDescription className="text-xs font-medium text-slate-500 dark:text-white/40 mt-1 pl-8">
            Log a note, email, call, or meeting on this record.
          </DialogDescription>
        </div>

        <hr className="border-slate-100 dark:border-white/10" />

        {/* Form Area */}
        <div className="p-5">
          <ReuseableForm
            onSubmit={onSubmit}
            resolver={zodResolver(activitySchema)}
          >
            <div className="flex flex-col gap-5">
              {/* Activity Type */}
              <ReuseableShadcnSelect
                name="activityType"
                label="Activity Type"
                placeholder="Select Activity Type"
                options={activityOptions}
                parentClassName="w-full"
                triggerClassName="bg-slate-50 dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-900 dark:text-white h-11 rounded-xl focus:ring-0"
                labelClassName="text-[13px] font-medium text-slate-500 dark:text-white/40 mb-1.5"
                contentClassName="bg-white dark:bg-[#1a1a1a] border-slate-200 dark:border-white/10 text-slate-900 dark:text-white"
              />

              {/* Date & Time Row */}
              <div className="grid grid-cols-2 gap-4">
                <ReuseableShadcnDatePicker
                  name="date"
                  label="Date"
                  placeholder="DD/MM/YYYY"
                  parentClassName="w-full"
                  inputClassName="bg-slate-50 dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-900 dark:text-white h-11 rounded-xl focus:ring-0"
                  labelClassName="text-[13px] font-medium text-slate-500 dark:text-white/40 mb-1.5"
                />
                <ReuseableTimePicker
                  name="time"
                  label="Time"
                  placeholder="HH:MM D"
                  parentClassName="w-full"
                  labelClassName="text-[13px] font-medium text-slate-500 dark:text-white/40 mb-1.5"
                />
              </div>

              {/* Description */}
              <ReuseableShadcnTextarea
                name="description"
                label="Description"
                placeholder="Write Description Here..."
                rows={4}
                parentClassName="w-full"
                textareaClassName="bg-slate-50 dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-900 dark:text-white rounded-xl focus:ring-0 resize-none min-h-[100px]"
                labelClassName="text-[13px] font-medium text-slate-500 dark:text-white/40 mb-1.5"
              />

              <hr className="border-slate-100 dark:border-white/10 -mx-6 mt-2" />

              {/* Action Buttons - Right Aligned */}
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-8 h-10 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-bold text-slate-500 dark:text-white/60 hover:bg-slate-50 dark:hover:bg-white/5 transition-all active:scale-[0.98]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-8 h-10 rounded-xl bg-slate-900 dark:bg-white/10 hover:bg-slate-800 dark:hover:bg-white/20 text-xs font-bold text-white transition-all active:scale-[0.98] disabled:opacity-60"
                >
                  {submitting ? "Adding…" : "Add Activity"}
                </button>
              </div>
            </div>
          </ReuseableForm>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AddActivityModal;
