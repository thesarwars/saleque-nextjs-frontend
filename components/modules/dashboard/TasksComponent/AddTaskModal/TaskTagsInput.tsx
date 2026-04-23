"use client"

import React, { useState } from "react"
import { useFormContext, useWatch } from "react-hook-form"
import { X, Plus } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { defaultTaskTags } from "./AddTaskData"

export const TaskTagsInput = () => {
    const { setValue, control } = useFormContext()
    const tags: string[] = useWatch({ control, name: "tags" }) || []
    const [inputValue, setInputValue] = useState("")

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter' && inputValue.trim()) {
            e.preventDefault()
            if (!tags.includes(inputValue.trim())) {
                const newTags = [...tags, inputValue.trim()]
                setValue("tags", newTags)
            }
            setInputValue("")
        }
    }

    const removeTag = (tagToRemove: string) => {
        const newTags = tags.filter(tag => tag !== tagToRemove)
        setValue("tags", newTags)
    }

    const addDefaultTag = (tagName: string) => {
        if (!tags.includes(tagName)) {
            const newTags = [...tags, tagName]
            setValue("tags", newTags)
        }
    }

    return (
        <div className="space-y-3">
            <Label className="text-sm font-semibold text-foreground dark:text-white mr-1">Tags</Label>
            
            <div className="flex flex-wrap items-center gap-2 pb-1 bg-white dark:bg-[#171716] border-b border-border/50 dark:border-white/10 group focus-within:border-foreground/30 dark:focus-within:border-white/30 transition-colors">
                {tags.map((tag) => (
                    <Badge 
                        key={tag} 
                        variant="outline" 
                        className="flex items-center gap-1 bg-transparent! border-border/50 dark:border-white/10 text-foreground dark:text-white py-1 px-2 text-xs font-semibold rounded-md"
                    >
                        {tag}
                        <button 
                            type="button" 
                            onClick={() => removeTag(tag)}
                            className="hover:text-red-500 transition-colors"
                        >
                            <X className="w-3 h-3" />
                        </button>
                    </Badge>
                ))}
                
                <div className="flex-1 flex items-center min-w-[120px]">
                    <Input
                        type="text"
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Add a tag..."
                        className="border-none shadow-none focus-visible:ring-0 p-0 h-7 bg-transparent dark:bg-transparent text-sm placeholder:text-muted-foreground/60"
                    />
                    <Plus className="w-4 h-4 text-muted-foreground ml-2 opacity-60" />
                </div>
            </div>

            {/* Default Tags */}
            <div className="flex flex-wrap gap-2 pt-1">
                {defaultTaskTags.map((tag) => (
                    <button
                        key={tag.value}
                        type="button"
                        onClick={() => addDefaultTag(tag.label)}
                        className={`flex items-center gap-1 px-2 py-1 rounded-md border border-border/50 dark:border-white/5 text-[11px] font-semibold transition-all ${
                            tags.includes(tag.label)
                            ? "opacity-40 cursor-not-allowed text-muted-foreground border-transparent"
                            : "bg-transparent text-muted-foreground hover:bg-muted dark:hover:bg-white/5 hover:text-foreground dark:hover:text-white"
                        }`}
                        disabled={tags.includes(tag.label)}
                    >
                        <Plus className="w-3 h-3" />
                        {tag.label}
                    </button>
                ))}
            </div>
        </div>
    )
}
