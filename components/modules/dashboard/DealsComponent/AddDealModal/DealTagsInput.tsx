"use client"

import React, { useState, useEffect } from "react"
import { useFormContext, useWatch } from "react-hook-form"
import { X, Plus } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import { listTags } from "@/lib/tag/api"
import type { Tag } from "@/lib/tag/types"
import { usePermission } from "@/lib/permissions/usePermission"

export const DealTagsInput = () => {
    const { setValue, control } = useFormContext()
    const canCreateTag = usePermission("create:tag:workspace")
    const tags: string[] = useWatch({ control, name: "tags" }) || []
    const [inputValue, setInputValue] = useState("")
    const [available, setAvailable] = useState<Tag[]>([])

    // Fetch real workspace tags for the suggestion chips.
    useEffect(() => {
        let cancelled = false
        listTags({ limit: 100 })
            .then((res) => {
                if (!cancelled) setAvailable(res.items)
            })
            .catch(() => {
                /* non-fatal — free-text entry still works */
            })
        return () => {
            cancelled = true
        }
    }, [])

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter" && inputValue.trim()) {
            e.preventDefault()
            const name = inputValue.trim()
            // A typed name that isn't an existing workspace tag would be
            // inline-created server-side, which needs create:tag:workspace.
            const isExisting = available.some(t => t.name.toLowerCase() === name.toLowerCase())
            if (!isExisting && !canCreateTag) {
                toast.error("You don't have permission to create new tags")
                return
            }
            if (!tags.includes(name)) {
                setValue("tags", [...tags, name])
            }
            setInputValue("")
        }
    }

    const removeTag = (tagToRemove: string) => {
        setValue("tags", tags.filter((tag) => tag !== tagToRemove))
    }

    const addTag = (tagName: string) => {
        if (!tags.includes(tagName)) setValue("tags", [...tags, tagName])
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
                        <button type="button" onClick={() => removeTag(tag)} className="hover:text-red-500 transition-colors">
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
                        placeholder={canCreateTag ? "Add a tag..." : "Select a tag..."}
                        className="border-none shadow-none focus-visible:ring-0 p-0 h-7 bg-transparent dark:bg-transparent text-sm placeholder:text-muted-foreground/60"
                    />
                    <Plus className="w-4 h-4 text-muted-foreground ml-2 opacity-60" />
                </div>
            </div>

            {/* Suggested workspace tags */}
            {available.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                    {available.map((tag) => (
                        <button
                            key={tag.id}
                            type="button"
                            onClick={() => addTag(tag.name)}
                            disabled={tags.includes(tag.name)}
                            className={`flex items-center gap-1 px-2 py-1 rounded-md border border-border/50 dark:border-white/5 text-[11px] font-semibold transition-all ${
                                tags.includes(tag.name)
                                    ? "opacity-40 cursor-not-allowed text-muted-foreground border-transparent"
                                    : "bg-transparent text-muted-foreground hover:bg-muted dark:hover:bg-white/5 hover:text-foreground dark:hover:text-white"
                            }`}
                            style={tag.color ? { borderColor: `${tag.color}55` } : undefined}
                        >
                            <Plus className="w-3 h-3" />
                            {tag.name}
                        </button>
                    ))}
                </div>
            )}
        </div>
    )
}
