"use client"

import React, { useState } from "react"
import { useFormContext, useWatch } from "react-hook-form"
import { X, Plus } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { toast } from "sonner"
import { usePermission } from "@/lib/permissions/usePermission"

interface AccountTagsInputProps {
    name: string;
    label: string;
    placeholder?: string;
    suggestions?: string[];
}

export const AccountTagsInput = React.memo(({
    name,
    label,
    placeholder = "Add a tag...",
    suggestions = []
}: AccountTagsInputProps) => {
    const { control, setValue } = useFormContext()
    const canCreateTag = usePermission("create:tag:workspace")
    const tags: string[] = useWatch({ control, name }) || []
    const [inputValue, setInputValue] = useState("")

    const addTag = (tag: string) => {
        const trimmed = tag.trim()
        if (trimmed && !tags.includes(trimmed)) {
            setValue(name, [...tags, trimmed], { shouldDirty: true })
        }
        setInputValue("")
    }

    const removeTag = (tagToRemove: string) => {
        setValue(name, tags.filter((t: string) => t !== tagToRemove), { shouldDirty: true })
    }

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter" && inputValue.trim()) {
            e.preventDefault()
            const value = inputValue.trim()
            // Typed values that aren't a known suggestion are inline-created as
            // tags on submit, which needs create:tag:workspace.
            const isSuggested = suggestions.some(s => s.toLowerCase() === value.toLowerCase())
            if (!isSuggested && !canCreateTag) {
                toast.error("You don't have permission to create new tags")
                return
            }
            addTag(inputValue)
        }
    }

    return (
        <div className="space-y-3">
            <Label className="text-sm font-semibold text-foreground dark:text-white mr-1">
                {label}
            </Label>
            
            <div className="flex flex-wrap items-center gap-2 pb-1 bg-transparent border-b border-border/50 dark:border-white/10 group focus-within:border-foreground/30 dark:focus-within:border-white/30 transition-colors">
                {tags.map((tag: string) => (
                    <Badge 
                        key={tag} 
                        variant="outline" 
                        className="flex items-center gap-1.5 bg-transparent! border-border/50 dark:border-white/10 text-foreground dark:text-white py-1 px-2 text-xs font-semibold rounded-md"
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
                        placeholder={placeholder}
                        className="border-none shadow-none focus-visible:ring-0 p-0 h-7 bg-transparent dark:bg-transparent text-sm placeholder:text-muted-foreground/60 dark:text-white"
                    />
                    <Plus className="w-4 h-4 text-muted-foreground ml-2 opacity-60" />
                </div>
            </div>

            {/* Suggestions */}
            {suggestions.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                    {suggestions.map((suggestion) => {
                        const isSelected = tags.includes(suggestion)
                        return (
                            <button
                                key={suggestion}
                                type="button"
                                onClick={() => addTag(suggestion)}
                                className={cn(
                                    "flex items-center gap-1 px-2 py-1 rounded-md border border-border/50 dark:border-white/5 text-[11px] font-semibold transition-all",
                                    isSelected
                                        ? "opacity-40 cursor-not-allowed text-muted-foreground border-transparent"
                                        : "bg-transparent text-muted-foreground hover:bg-muted dark:hover:bg-white/5 hover:text-foreground dark:hover:text-white"
                                )}
                                disabled={isSelected}
                            >
                                <Plus className="w-3 h-3" />
                                {suggestion}
                            </button>
                        )
                    })}
                </div>
            )}
        </div>
    )
})

AccountTagsInput.displayName = "AccountTagsInput"
