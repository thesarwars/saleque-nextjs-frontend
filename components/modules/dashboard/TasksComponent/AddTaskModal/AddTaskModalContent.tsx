"use client"

import React from "react"
import { AddTaskForm } from "./AddTaskForm"
import { Button } from "@/components/ui/button"
import TasksList from "@/public/assets/saleque-icons/TasksList"
import { X } from "lucide-react"
import type { UseAttachmentUploadReturn } from "@/hooks/useAttachmentUpload"
import type { TCustomField } from "./AddTaskData"

type TAddTaskModalContentProps = {
    onClose: () => void;
    submitting?: boolean;
    heading?: string;
    subheading?: string;
    submitLabel?: string;
    submittingLabel?: string;
    showTags?: boolean;
    /** Uploader instance from useAttachmentUpload(). When provided, shows the attachment field. */
    attachmentUploader?: UseAttachmentUploadReturn;
    /** When true, hides the Related To select (the parent is already pre-linked via modal props). */
    hideRelatedTo?: boolean;
    /** Custom-field state — omit to hide the custom-fields section (e.g. edit mode). */
    dynamicFields?: TCustomField[];
    setDynamicFields?: React.Dispatch<React.SetStateAction<TCustomField[]>>;
}

export const AddTaskModalContent = ({
    onClose,
    submitting = false,
    heading = "Add New Task",
    subheading = "Create a new task with AI-powered suggestions for assignment and scheduling.",
    submitLabel = "Create Task",
    submittingLabel = "Creating…",
    showTags = true,
    attachmentUploader,
    hideRelatedTo = false,
    dynamicFields,
    setDynamicFields,
}: TAddTaskModalContentProps) => {
    return (
        <div className="flex flex-col h-full max-h-[90vh]">
            {/* Header section */}
            <div className="flex items-center justify-between p-7 border-b border-border/50 dark:border-white/5 bg-white dark:bg-[#171716]">
                <div className="flex items-center gap-4">
                    <div className="p-2.5 bg-[#f9fafb] dark:bg-[#10100f] rounded-lg border border-border/50 dark:border-white/5 flex items-center justify-center">
                         <TasksList className="w-6 h-6 text-foreground dark:text-white" />
                    </div>
                    <div>
                        <h2 className="text-2xl font-bold text-foreground dark:text-white leading-tight font-sans">{heading}</h2>
                        <p className="text-sm text-muted-foreground mt-1 font-medium">{subheading}</p>
                    </div>
                </div>
                <button
                    type="button"
                    onClick={onClose}
                    className="p-2 hover:bg-muted dark:hover:bg-white/5 rounded-full transition-colors text-muted-foreground hover:text-foreground"
                >
                    <X className="w-6 h-6" />
                </button>
            </div>

            {/* Scrollable content area */}
            <div className="flex-1 overflow-y-auto p-7 pt-5 space-y-8 custom-scrollbar">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6 relative">
                    {/* Vertical Divider Border */}
                    <div className="hidden md:block absolute left-1/2 top-4 bottom-4 w-px bg-border/50 dark:border-white/5 -translate-x-1/2" />

                    <AddTaskForm
                        showTags={showTags}
                        attachmentUploader={attachmentUploader}
                        hideRelatedTo={hideRelatedTo}
                        dynamicFields={dynamicFields}
                        setDynamicFields={setDynamicFields}
                    />
                </div>
            </div>

            {/* Sticky footer */}
            <div className="p-7 border-t border-border/50 dark:border-white/5 flex justify-end gap-3 bg-white dark:bg-[#171716]">
                <Button 
                    variant="outline" 
                    type="button" 
                    onClick={onClose}
                    className="px-10 h-11 bg-transparent border-neutral-200 dark:border-white/10 hover:bg-muted dark:hover:bg-white/5 text-foreground dark:text-white rounded-lg font-semibold"
                >
                    Cancel
                </Button>
                <Button
                    type="submit"
                    disabled={submitting}
                    className="px-10 h-11 bg-[#2b2b2b] dark:bg-white/10 hover:bg-black dark:hover:bg-white/15 text-white font-semibold rounded-lg disabled:opacity-60"
                >
                    {submitting ? submittingLabel : submitLabel}
                </Button>
            </div>
        </div>
    )
}
