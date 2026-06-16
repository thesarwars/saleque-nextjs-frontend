"use client"

import React from "react"
import { useFormContext, Controller } from "react-hook-form"
import ReuseableShadcnInput from "@/components/shared/Form/ReuseableShadcnInput"
import ReuseableShadcnSelect from "@/components/shared/Form/ReuseableShadcnSelect"
import ReuseableShadcnDatePicker from "@/components/shared/Form/ReuseableShadcnDatePicker"
import { AssigneePicker } from "@/components/shared/Form/AssigneePicker"
import { RecordPicker } from "@/components/shared/Form/RecordPicker"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { priorityOptions } from "./AddTaskData"
import { TaskTagsInput } from "./TaskTagsInput"
import { RichTextEditor } from "./RichTextEditor"

interface AddTaskFormProps {
    /** Hide the tags input (e.g. in edit mode, where tag un-linking isn't supported). */
    showTags?: boolean;
}

export const AddTaskForm = ({ showTags = true }: AddTaskFormProps) => {
    const { control, setValue, watch } = useFormContext()

    const assigneeValue = watch("assigneeUserId") as string | null
    const relatedKind = watch("parentKind") as string | null
    const relatedId = watch("parentId") as string | null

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
                {/* Real assignee picker — yields a user_id UUID */}
                <AssigneePicker
                    value={assigneeValue ?? null}
                    onChange={(userId) => setValue("assigneeUserId", userId)}
                    label="Assign To"
                    placeholder="Select assignee…"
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

                {/* Real record picker — yields parentKind + parentId */}
                <RecordPicker
                    value={{
                        parentKind: (relatedKind as "lead" | "account" | "deal" | null) ?? null,
                        parentId: relatedId ?? null,
                    }}
                    onChange={({ parentKind, parentId }) => {
                        setValue("parentKind", parentKind)
                        setValue("parentId", parentId)
                    }}
                    label="Related To"
                />

                {showTags && <TaskTagsInput />}
            </div>
        </>
    )
}
