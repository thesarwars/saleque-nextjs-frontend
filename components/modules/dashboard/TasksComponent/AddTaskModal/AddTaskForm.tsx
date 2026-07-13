"use client"

import React from "react"
import { X } from "lucide-react"
import { useFormContext, Controller } from "react-hook-form"
import ReuseableShadcnInput from "@/components/shared/Form/ReuseableShadcnInput"
import ReuseableShadcnSelect from "@/components/shared/Form/ReuseableShadcnSelect"
import ReuseableShadcnDatePicker from "@/components/shared/Form/ReuseableShadcnDatePicker"
import ReuseableShadcnSwitch from "@/components/shared/Form/ReuseableShadcnSwitch"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { priorityOptions, TCustomField } from "./AddTaskData"
import { AddTaskCustomFields } from "./AddTaskCustomFields"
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
    /**
     * Custom-field state — when omitted (e.g. edit mode) the custom-fields
     * section is hidden entirely, since there is nowhere to persist changes.
     */
    dynamicFields?: TCustomField[];
    setDynamicFields?: React.Dispatch<React.SetStateAction<TCustomField[]>>;
}

export const AddTaskForm = ({
    showTags = true,
    attachmentUploader,
    hideRelatedTo = false,
    dynamicFields = [],
    setDynamicFields,
}: AddTaskFormProps) => {
    const { control, unregister } = useFormContext()
    const { options: assigneeOptions, loading: assigneeLoading } = useWorkspaceMemberOptions()
    const { options: relatedToOptions, loading: relatedToLoading } = useRelatedRecordOptions()

    const removeField = (fieldId: string) => {
        unregister(`custom_${fieldId}`)
        setDynamicFields?.(prev => prev.filter(f => f.id !== fieldId))
    }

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

                {setDynamicFields && (
                    <>
                        {/* Dynamic Fields Section */}
                        <div className="space-y-4 pt-2">
                            {dynamicFields.map((field) => (
                                <div
                                    key={field.id}
                                    className="relative group animate-in fade-in slide-in-from-top-1 duration-300"
                                >
                                    {renderDynamicField(field)}
                                    <button
                                        type="button"
                                        onClick={() => removeField(field.id)}
                                        title={`Remove ${field.name}`}
                                        className="absolute top-0 right-0 p-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-red-500 hover:bg-red-500/10"
                                    >
                                        <X className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                            ))}
                        </div>

                        <AddTaskCustomFields
                            dynamicFields={dynamicFields}
                            setDynamicFields={setDynamicFields}
                        />
                    </>
                )}
            </div>
        </>
    )
}

const renderDynamicField = (field: TCustomField) => {
    const fieldName = `custom_${field.id}`
    const label = field.isRequired ? `${field.name} *` : field.name

    switch (field.type) {
        case "text":
            return <ReuseableShadcnInput name={fieldName} label={label} placeholder={`Enter ${field.name}`} type="text" />
        case "number":
            return <ReuseableShadcnInput name={fieldName} label={label} placeholder="0" type="number" />
        case "date":
            return <ReuseableShadcnDatePicker name={fieldName} label={label} placeholder={`Select ${field.name}`} />
        case "boolean":
            return <ReuseableShadcnSwitch name={fieldName} label={label} />
        case "select":
            return <ReuseableShadcnSelect name={fieldName} label={label} placeholder={`Select ${field.name}`} options={field.options || []} />
        default:
            return null
    }
}
