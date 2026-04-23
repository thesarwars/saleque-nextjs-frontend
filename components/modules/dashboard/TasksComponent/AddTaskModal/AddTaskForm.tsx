"use client"

import React from "react"
import { useFormContext, Controller } from "react-hook-form"
import ReuseableShadcnInput from "@/components/shared/Form/ReuseableShadcnInput"
import ReuseableShadcnSelect from "@/components/shared/Form/ReuseableShadcnSelect"
import ReuseableShadcnDatePicker from "@/components/shared/Form/ReuseableShadcnDatePicker"
import { Label } from "@/components/ui/label"
import { assigneeOptions, priorityOptions, relatedToOptions } from "./AddTaskData"
import { TaskTagsInput } from "./TaskTagsInput"
import { RichTextEditor } from "./RichTextEditor"

export const AddTaskForm = () => {
    const { control } = useFormContext()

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
                    placeholder="Select Deal Owner" 
                    options={assigneeOptions}
                    labelClassName="text-sm font-semibold text-foreground dark:text-white"
                />
                <ReuseableShadcnDatePicker 
                    name="dueDate" 
                    label="Due Date" 
                    placeholder="Select Due Date"
                    labelClassName="text-sm font-semibold text-foreground dark:text-white"
                />
                <ReuseableShadcnSelect 
                    name="priority" 
                    label="Priority" 
                    placeholder="Select Priority" 
                    options={priorityOptions}
                    labelClassName="text-sm font-semibold text-foreground dark:text-white"
                />
                <ReuseableShadcnSelect 
                    name="relatedTo" 
                    label="Related to" 
                    placeholder="Select Related items" 
                    options={relatedToOptions}
                    labelClassName="text-sm font-semibold text-foreground dark:text-white"
                />
                
                <TaskTagsInput />
            </div>
        </>
    )
}
