"use client"

import React, { useEffect, useState } from "react"
import { useFormContext, useWatch } from "react-hook-form"
import { X, Plus, Loader2 } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import { createTag, listTags } from "@/lib/tag/api"
import type { Tag } from "@/lib/tag/types"
import { usePermission } from "@/lib/permissions/usePermission"

const PAGE_SIZE = 10

export const LeadTagsInput = () => {
    const { setValue, control } = useFormContext()
    const canCreateTag = usePermission("create:tag:workspace")
    const tags: string[] = useWatch({ control, name: "tags" }) || []
    const [inputValue, setInputValue] = useState("")
    const [suggestedTags, setSuggestedTags] = useState<Tag[]>([])
    const [hasMore, setHasMore] = useState(false)
    const [loadingMore, setLoadingMore] = useState(false)
    const [creating, setCreating] = useState(false)

    useEffect(() => {
        listTags({ limit: PAGE_SIZE, offset: 0 })
            .then(({ items, hasMore }) => {
                setSuggestedTags(items)
                setHasMore(hasMore)
            })
            .catch(() => {})
    }, [])

    const loadMore = async () => {
        setLoadingMore(true)
        try {
            const { items, hasMore: more } = await listTags({
                limit: PAGE_SIZE,
                offset: suggestedTags.length,
            })
            setSuggestedTags(prev => [...prev, ...items])
            setHasMore(more)
        } catch {
            // ignore
        } finally {
            setLoadingMore(false)
        }
    }

    const addTagToForm = (tagName: string) => {
        if (!tags.includes(tagName)) {
            setValue("tags", [...tags, tagName])
        }
    }

    const handleAddTag = async () => {
        const name = inputValue.trim()
        if (!name) return

        const existing = suggestedTags.find(t => t.name.toLowerCase() === name.toLowerCase())
        if (existing) {
            addTagToForm(existing.name)
            setInputValue("")
            return
        }

        // Inline-creating a new tag requires create:tag:workspace (backend 403s
        // otherwise); without it, only existing tags can be attached.
        if (!canCreateTag) {
            toast.error("You don't have permission to create new tags")
            return
        }

        setCreating(true)
        try {
            const newTag = await createTag({ name })
            setSuggestedTags(prev => [...prev, newTag].sort((a, b) => a.name.localeCompare(b.name)))
            addTagToForm(newTag.name)
            setInputValue("")
        } catch {
            addTagToForm(name)
            setInputValue("")
        } finally {
            setCreating(false)
        }
    }

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter") {
            e.preventDefault()
            handleAddTag()
        }
    }

    const removeTag = (tagToRemove: string) => {
        setValue("tags", tags.filter(t => t !== tagToRemove))
    }

    const trimmed = inputValue.trim()
    const inputIsExisting = suggestedTags.some(t => t.name.toLowerCase() === trimmed.toLowerCase())
    // Disable add for a brand-new name when the user can't create tags.
    const addDisabled = !trimmed || creating || (!inputIsExisting && !canCreateTag)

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

                <div className="flex-1 flex items-center min-w-30">
                    <Input
                        type="text"
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder={canCreateTag ? "Add a tag..." : "Select a tag..."}
                        className="border-none shadow-none focus-visible:ring-0 p-0 h-7 bg-transparent dark:bg-transparent text-sm placeholder:text-muted-foreground/60"
                    />
                    <button
                        type="button"
                        onClick={handleAddTag}
                        disabled={addDisabled}
                        className="ml-2 text-muted-foreground hover:text-foreground dark:hover:text-white transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                        title="Add tag"
                    >
                        {creating
                            ? <Loader2 className="w-4 h-4 animate-spin" />
                            : <Plus className="w-4 h-4" />
                        }
                    </button>
                </div>
            </div>

            {/* Suggested Tags */}
            {suggestedTags.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                    {suggestedTags.map((tag) => (
                        <button
                            key={tag.id}
                            type="button"
                            onClick={() => addTagToForm(tag.name)}
                            className={`flex items-center gap-1 px-2 py-1 rounded-md border border-border/50 dark:border-white/5 text-[11px] font-semibold transition-all ${
                                tags.includes(tag.name)
                                    ? "opacity-40 cursor-not-allowed text-muted-foreground border-transparent"
                                    : "bg-transparent text-muted-foreground hover:bg-muted dark:hover:bg-white/5 hover:text-foreground dark:hover:text-white"
                            }`}
                            disabled={tags.includes(tag.name)}
                        >
                            <Plus className="w-3 h-3" />
                            {tag.name}
                        </button>
                    ))}

                    {hasMore && (
                        <button
                            type="button"
                            onClick={loadMore}
                            disabled={loadingMore}
                            className="flex items-center gap-1 px-2 py-1 rounded-md border border-border/50 dark:border-white/5 text-[11px] font-semibold text-blue-500 hover:text-blue-400 transition-colors disabled:opacity-50"
                        >
                            {loadingMore
                                ? <Loader2 className="w-3 h-3 animate-spin" />
                                : null
                            }
                            {loadingMore ? "Loading…" : "Load more"}
                        </button>
                    )}
                </div>
            )}
        </div>
    )
}
