"use client"

import React from "react"
import { useFormContext, Controller } from "react-hook-form"
import ReuseableShadcnInput from "@/components/shared/Form/ReuseableShadcnInput"
import ReuseableShadcnSelect from "@/components/shared/Form/ReuseableShadcnSelect"
import ReuseableShadcnDatePicker from "@/components/shared/Form/ReuseableShadcnDatePicker"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { priorityOptions } from "./AddTaskData"
import { useWorkspaceMemberOptions } from "@/lib/workspace/useWorkspaceMemberOptions"
import { useRelatedRecordOptions } from "@/lib/task/useRelatedRecordOptions"
import { TaskTagsInput } from "./TaskTagsInput"
import { RichTextEditor } from "./RichTextEditor"
import { RepeatPicker } from "./RepeatPicker"
import { AttachmentUploader } from "@/components/shared/AttachmentUploader"
import type { UseAttachmentUploadReturn } from "@/hooks/useAttachmentUpload"

interface AddTaskFormProps {
    /** Hide the tags input (e.g. in edit mode, where tag un-linking isn't supported). */
    showTags?: boolean;
    /** Uploader instance — when provided, renders the Attachments field below tags. */
    attachmentUploader?: UseAttachmentUploadReturn;
    /**
     * When true the "Related To" select is hidden because the task is being
     * pre-linked to a specific parent record via explicit parentKind/parentId
     * props on the modal — the select would be ignored on submit anyway.
     */
    hideRelatedTo?: boolean;
}

export const AddTaskForm = ({ showTags = true, attachmentUploader, hideRelatedTo = false }: AddTaskFormProps) => {
    const { control } = useFormContext()
    const { options: assigneeOptions, loading: assigneeLoading } = useWorkspaceMemberOptions()
    const { options: relatedToOptions, loading: relatedToLoading } = useRelatedRecordOptions()

    return (
        <>
            {/* Left Column */}
            <div className="space-y-6">
                <ReuseableShadcnInput 
                    name="title" 
                    label="Task Title" 
                    placeholder="Enter Task Title" 
                    type="text"
                    labelClassName="text-sm font-semibold text-foreground dark:text-white"
                />
                
                <div className="space-y-3">
                    <Label className="text-sm font-semibold text-foreground dark:text-white">Task Descriptions</Label>
                    <Controller
                        name="description"
                        control={control}
                        render={({ field }) => (
                            <RichTextEditor 
                                value={field.value} 
                                onChange={field.onChange} 
                            />
                        )}
                    />
                </div>
            </div>

            {/* Right Column */}
            <div className="space-y-6">
                <ReuseableShadcnSelect
                    name="assignTo"
                    label="Assign To"
                    placeholder={assigneeLoading ? "Loading members…" : "Select team member"}
                    options={assigneeOptions}
                    disabled={assigneeLoading}
                    labelClassName="text-sm font-semibold text-foreground dark:text-white"
                />
                <ReuseableShadcnDatePicker
                    name="dueDate"
                    label="Due Date"
                    placeholder="Select Due Date"
                    labelClassName="text-sm font-semibold text-foreground dark:text-white"
                />
                <div className="space-y-3">
                    <Label className="text-sm font-semibold text-foreground dark:text-white">Estimate</Label>
                    <div className="flex items-center gap-3">
                        <div className="relative flex-1">
                            <Controller
                                name="estimateHours"
                                control={control}
                                render={({ field }) => (
                                    <Input
                                        type="number"
                                        min={0}
                                        placeholder="0"
                                        className="pr-12"
                                        {...field}
                                        value={field.value ?? ""}
                                    />
                                )}
                            />
                            <span className="absolute inset-y-0 right-4 flex items-center text-xs text-muted-foreground pointer-events-none">hrs</span>
                        </div>
                        <div className="relative flex-1">
                            <Controller
                                name="estimateMinutes"
                                control={control}
                                render={({ field }) => (
                                    <Input
                                        type="number"
                                        min={0}
                                        max={59}
                                        placeholder="0"
                                        className="pr-12"
                                        {...field}
                                        value={field.value ?? ""}
                                    />
                                )}
                            />
                            <span className="absolute inset-y-0 right-4 flex items-center text-xs text-muted-foreground pointer-events-none">min</span>
                        </div>
                    </div>
                </div>
                <ReuseableShadcnSelect
                    name="priority"
                    label="Priority"
                    placeholder="Select Priority"
                    options={priorityOptions}
                    labelClassName="text-sm font-semibold text-foreground dark:text-white"
                />
                <RepeatPicker />
                {!hideRelatedTo && (
                    <ReuseableShadcnSelect
                        name="relatedTo"
                        label="Related To"
                        placeholder={relatedToLoading ? "Loading records…" : "Link to a record"}
                        options={relatedToOptions}
                        disabled={relatedToLoading}
                        labelClassName="text-sm font-semibold text-foreground dark:text-white"
                    />
                )}
                
                {showTags && <TaskTagsInput />}

                {attachmentUploader && (
                    <div className="space-y-3">
                        <Label className="text-sm font-semibold text-foreground dark:text-white">
                            Attachments
                        </Label>
                        <AttachmentUploader
                            files={attachmentUploader.files}
                            onFilesAdd={attachmentUploader.addFiles}
                            onRemove={attachmentUploader.removeFile}
                            label="Attach Files"
                        />
                    </div>
                )}
            </div>
        </>
    )
}
