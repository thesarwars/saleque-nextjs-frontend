"use client"

import React, { useCallback, useEffect, useRef, useState } from "react"
import { ArrowLeft, Loader2, Pencil, Plus, Search, Trash2, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { listCustomFields, createCustomField, updateCustomField, deleteCustomField } from "@/lib/custom-field/api"
import type { CustomField } from "@/lib/custom-field/types"
import type { TCustomField } from "./AddAccountDemoData"
import { toast } from "sonner"

const PAGE_SIZE = 10

const FIELD_TYPES = [
    { value: "text",          label: "Text" },
    { value: "number",        label: "Number" },
    { value: "boolean",       label: "Boolean" },
    { value: "date",          label: "Date" },
    { value: "single_select", label: "Single Select" },
    { value: "multi_select",  label: "Multi Select" },
] as const

type FieldTypeValue = typeof FIELD_TYPES[number]["value"]

const TYPE_LABEL: Record<string, string> = {
    text: "TEXT", number: "NUMBER", boolean: "BOOLEAN",
    date: "DATE", single_select: "SELECT", multi_select: "MULTI",
}

export function toTCustomField(cf: CustomField): TCustomField {
    return {
        id: cf.id,
        name: cf.name,
        type: (cf.fieldType === "multi_select" ? "text" : cf.fieldType) as TCustomField["type"],
        isRequired: cf.isRequired,
        options: cf.options ? cf.options.map(o => ({ label: o, value: o.toLowerCase() })) : undefined,
    }
}

type View = "list" | "create" | "edit"

type Props = {
    dynamicFields: TCustomField[]
    setDynamicFields: React.Dispatch<React.SetStateAction<TCustomField[]>>
}

export const AddAccountCustomFields = ({ dynamicFields, setDynamicFields }: Props) => {
    const [open, setOpen] = useState(false)
    const [view, setView] = useState<View>("list")

    // list state
    const [allFields, setAllFields] = useState<CustomField[]>([])
    const [search, setSearch] = useState("")
    const [offset, setOffset] = useState(0)
    const [hasMore, setHasMore] = useState(false)
    const [loading, setLoading] = useState(false)
    const [loadingMore, setLoadingMore] = useState(false)
    const searchRef = useRef<ReturnType<typeof setTimeout> | null>(null)

    // create / edit shared form state
    const [formName, setFormName] = useState("")
    const [formType, setFormType] = useState<FieldTypeValue>("text")
    const [formRequired, setFormRequired] = useState(false)
    const [optionInput, setOptionInput] = useState("")
    const [formOptions, setFormOptions] = useState<string[]>([])
    const [saving, setSaving] = useState(false)
    const [editingField, setEditingField] = useState<CustomField | null>(null)
    const [deletingId, setDeletingId] = useState<string | null>(null)

    const needsOptions = formType === "single_select" || formType === "multi_select"
    const editNeedsOptions = editingField
        ? editingField.fieldType === "single_select" || editingField.fieldType === "multi_select"
        : false

    const fetchFields = useCallback(async (q: string, off: number, append: boolean) => {
        if (append) setLoadingMore(true); else setLoading(true)
        try {
            const res = await listCustomFields({ appliesTo: "account", search: q || undefined, limit: PAGE_SIZE, offset: off })
            setAllFields(prev => append ? [...prev, ...res.items] : res.items)
            setHasMore(res.hasMore)
            setOffset(off)
        } catch { /* silent */ } finally {
            if (append) setLoadingMore(false); else setLoading(false)
        }
    }, [])

    // Reset list state when the dialog opens — a render-time guard rather than an
    // effect, which avoids react-hooks/set-state-in-effect cascading renders.
    const [prevOpen, setPrevOpen] = useState(open)
    if (open !== prevOpen) {
        setPrevOpen(open)
        if (open) { setSearch(""); setOffset(0); setAllFields([]) }
    }

    useEffect(() => {
        if (!open) return
        // Fetching when the dialog opens is a legitimate effect (syncing with an
        // external system); the loading setState inside fetchFields is expected.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        fetchFields("", 0, false)
    }, [open, fetchFields])

    useEffect(() => {
        if (!open) return
        if (searchRef.current) clearTimeout(searchRef.current)
        searchRef.current = setTimeout(() => {
            setOffset(0); setAllFields([])
            fetchFields(search, 0, false)
        }, 300)
        return () => { if (searchRef.current) clearTimeout(searchRef.current) }
    }, [search, open, fetchFields])

    const resetForm = () => {
        setFormName(""); setFormType("text"); setFormRequired(false)
        setOptionInput(""); setFormOptions([])
    }

    const handleClose = (v: boolean) => {
        if (!v) { setView("list"); resetForm(); setEditingField(null) }
        setOpen(v)
    }

    const openEdit = (cf: CustomField, e: React.MouseEvent) => {
        e.stopPropagation()
        setEditingField(cf)
        setFormName(cf.name)
        setFormRequired(cf.isRequired)
        setFormOptions(cf.options ?? [])
        setOptionInput("")
        setView("edit")
    }

    const handleAddOption = () => {
        const t = optionInput.trim()
        if (!t || formOptions.includes(t)) return
        setFormOptions(prev => [...prev, t])
        setOptionInput("")
    }

    const handleOptionKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter") { e.preventDefault(); handleAddOption() }
    }

    const handleCreate = async () => {
        const name = formName.trim()
        if (!name) { toast.error("Field name is required"); return }
        if (needsOptions && formOptions.length === 0) { toast.error("Add at least one option"); return }
        setSaving(true)
        try {
            await createCustomField({
                name, field_type: formType, is_required: formRequired,
                applies_to: ["account"], options: needsOptions ? formOptions : undefined,
            })
            toast.success(`"${name}" created`)
            setSearch(""); setOffset(0); setAllFields([])
            fetchFields("", 0, false)
            resetForm(); setView("list")
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Failed to create field")
        } finally { setSaving(false) }
    }

    const handleUpdate = async () => {
        if (!editingField) return
        const name = formName.trim()
        if (!name) { toast.error("Field name is required"); return }
        if (editNeedsOptions && formOptions.length === 0) { toast.error("Add at least one option"); return }
        setSaving(true)
        try {
            const payload = {
                name,
                is_required: formRequired,
                options: editNeedsOptions ? formOptions : undefined,
            }
            let updated: CustomField
            try {
                updated = await updateCustomField(editingField.id, payload)
            } catch (e) {
                // Removing a select option needs confirmation (backend 409s).
                const msg = e instanceof Error ? e.message : ""
                if (!/confirm/i.test(msg)) throw e
                if (!window.confirm(`${msg}\n\nExisting values using the removed option(s) will be cleared. Continue?`)) {
                    setSaving(false); return
                }
                updated = await updateCustomField(editingField.id, { ...payload, confirm_option_removal: true })
            }
            toast.success(`"${updated.name}" updated`)
            setAllFields(prev => prev.map(f => f.id === updated.id ? updated : f))
            // also update in dynamic fields if already added
            setDynamicFields(prev => prev.map(f => f.id === updated.id ? toTCustomField(updated) : f))
            resetForm(); setEditingField(null); setView("list")
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Failed to update field")
        } finally { setSaving(false) }
    }

    const handleDelete = async (cf: CustomField, e: React.MouseEvent) => {
        e.stopPropagation()
        setDeletingId(cf.id)
        try {
            await deleteCustomField(cf.id)
            toast.success(`"${cf.name}" deleted`)
            setAllFields(prev => prev.filter(f => f.id !== cf.id))
            setDynamicFields(prev => prev.filter(f => f.id !== cf.id))
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Failed to delete field")
        } finally { setDeletingId(null) }
    }

    const handleAdd = (cf: CustomField) => {
        setDynamicFields(prev => [...prev, toTCustomField(cf)])
        setOpen(false)
    }

    const addedIds = new Set(dynamicFields.map(f => f.id))
    const available = allFields.filter(f => !addedIds.has(f.id))

    const backLabel = view === "create" ? "New Custom Field" : "Edit Field"

    return (
        <>
            <Button
                type="button" variant="outline" size="sm"
                onClick={() => { setView("list"); setOpen(true) }}
                className="gap-2 h-9 border-border/50 dark:border-white/10 hover:bg-muted dark:hover:bg-white/5 text-xs font-semibold"
            >
                <Plus className="w-4 h-4" />
                Custom Fields
            </Button>

            <Dialog open={open} onOpenChange={handleClose}>
                <DialogContent className="p-0 gap-0 max-w-sm dark:bg-[#1a1a19] dark:border-white/5 overflow-hidden">
                    {/* Header */}
                    <DialogHeader className="sticky top-0 z-10 flex flex-row items-center justify-between px-5 py-4 border-b border-border/50 dark:border-white/5 bg-white dark:bg-[#1a1a19]">
                        <div className="flex items-center gap-2">
                            {view !== "list" && (
                                <button type="button" onClick={() => { setView("list"); resetForm(); setEditingField(null) }}
                                    className="text-muted-foreground hover:text-foreground dark:hover:text-white transition-colors">
                                    <ArrowLeft className="w-4 h-4" />
                                </button>
                            )}
                            <DialogTitle className="text-sm font-semibold text-foreground dark:text-white">
                                {view === "list" ? (
                                    <button type="button" onClick={() => { resetForm(); setView("create") }}
                                        className="flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-border dark:border-white/15 bg-transparent hover:bg-muted dark:hover:bg-white/8 text-foreground dark:text-white hover:text-primary dark:hover:text-primary transition-all text-sm font-semibold">
                                        <Plus className="w-3.5 h-3.5" />
                                        Custom Fields
                                    </button>
                                ) : (
                                    <span className="flex items-center gap-2">
                                        <Plus className="w-4 h-4" />
                                        {backLabel}
                                    </span>
                                )}
                            </DialogTitle>
                        </div>
                        <button type="button" onClick={() => handleClose(false)}
                            className="text-muted-foreground hover:text-foreground dark:hover:text-white transition-colors">
                            <X className="w-4 h-4" />
                        </button>
                    </DialogHeader>

                    {/* List view */}
                    {view === "list" && (
                        <>
                            <div className="px-3 py-2.5 border-b border-border/30 dark:border-white/5">
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground pointer-events-none" />
                                    <input type="text" placeholder="Search fields..." value={search}
                                        onChange={e => setSearch(e.target.value)}
                                        className="w-full h-8 pl-8 pr-3 text-xs rounded-md bg-muted dark:bg-white/5 border border-transparent focus:border-border dark:focus:border-white/10 focus:outline-none placeholder:text-muted-foreground" />
                                    {search && (
                                        <button type="button" onClick={() => setSearch("")}
                                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                                            <X className="w-3 h-3" />
                                        </button>
                                    )}
                                </div>
                            </div>

                            <div className="overflow-y-auto max-h-64">
                                {loading ? (
                                    <div className="flex items-center justify-center py-8">
                                        <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
                                    </div>
                                ) : available.length === 0 && allFields.filter(f => addedIds.has(f.id)).length === 0 ? (
                                    <p className="px-5 py-8 text-center text-xs text-muted-foreground italic">
                                        {search ? `No fields matching "${search}".` : 'No custom fields yet. Click "+ Custom Fields" above to create one.'}
                                    </p>
                                ) : (
                                    <>
                                        {allFields.map((cf) => {
                                            const added = addedIds.has(cf.id)
                                            const isDeleting = deletingId === cf.id
                                            return (
                                                <div key={cf.id}
                                                    onClick={() => !added && handleAdd(cf)}
                                                    className={`group w-full flex items-center justify-between px-4 py-2.5 text-sm border-b border-border/30 dark:border-white/5 last:border-0 transition-colors ${added ? "opacity-40 cursor-default" : "hover:bg-muted dark:hover:bg-white/5 cursor-pointer"}`}>
                                                    <div className="flex items-center gap-2 min-w-0">
                                                        <span className="font-medium text-foreground dark:text-white truncate">{cf.name}</span>
                                                        <span className="text-[10px] font-semibold text-muted-foreground opacity-60 uppercase tracking-wide shrink-0">
                                                            {TYPE_LABEL[cf.fieldType] ?? cf.fieldType}
                                                        </span>
                                                    </div>
                                                    <div className="flex items-center gap-1 ml-2 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                                                        <button type="button" onClick={(e) => openEdit(cf, e)}
                                                            className="p-1 rounded text-muted-foreground hover:text-foreground dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 transition-colors">
                                                            <Pencil className="w-3.5 h-3.5" />
                                                        </button>
                                                        <button type="button" onClick={(e) => handleDelete(cf, e)}
                                                            disabled={isDeleting}
                                                            className="p-1 rounded text-muted-foreground hover:text-red-500 hover:bg-red-500/10 transition-colors disabled:opacity-50">
                                                            {isDeleting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                                                        </button>
                                                    </div>
                                                </div>
                                            )
                                        })}
                                        {hasMore && (
                                            <button type="button"
                                                onClick={() => fetchFields(search, offset + PAGE_SIZE, true)}
                                                disabled={loadingMore}
                                                className="w-full flex items-center justify-center gap-2 py-3 text-xs font-semibold text-primary hover:text-primary/80 transition-colors disabled:opacity-50">
                                                {loadingMore && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                                                {loadingMore ? "Loading…" : "Load more"}
                                            </button>
                                        )}
                                    </>
                                )}
                            </div>
                        </>
                    )}

                    {/* Create / Edit form */}
                    {(view === "create" || view === "edit") && (
                        <div className="px-5 py-4 flex flex-col gap-4">
                            <div className="flex flex-col gap-1.5">
                                <label className="text-xs font-medium text-muted-foreground">Field Name</label>
                                <Input placeholder="e.g. Budget, Priority..." value={formName}
                                    onChange={e => setFormName(e.target.value)}
                                    className="h-9 text-sm dark:bg-white/5 dark:border-white/10" autoFocus />
                            </div>

                            {view === "create" && (
                                <div className="flex flex-col gap-1.5">
                                    <label className="text-xs font-medium text-muted-foreground">Field Type</label>
                                    <select value={formType} onChange={e => { setFormType(e.target.value as FieldTypeValue); setFormOptions([]) }}
                                        className="h-9 w-full rounded-md border border-input bg-background dark:bg-white/5 dark:border-white/10 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
                                        {FIELD_TYPES.map(ft => <option key={ft.value} value={ft.value}>{ft.label}</option>)}
                                    </select>
                                </div>
                            )}

                            {view === "edit" && editingField && (
                                <div className="flex flex-col gap-1">
                                    <label className="text-xs font-medium text-muted-foreground">Field Type</label>
                                    <p className="text-sm text-foreground dark:text-white/60 px-1">
                                        {FIELD_TYPES.find(f => f.value === editingField.fieldType)?.label ?? editingField.fieldType}
                                        <span className="text-xs text-muted-foreground ml-2">(cannot be changed)</span>
                                    </p>
                                </div>
                            )}

                            {(view === "create" ? needsOptions : editNeedsOptions) && (
                                <div className="flex flex-col gap-1.5">
                                    <label className="text-xs font-medium text-muted-foreground">Options</label>
                                    <div className="flex gap-2">
                                        <Input placeholder="Type an option, press Enter" value={optionInput}
                                            onChange={e => setOptionInput(e.target.value)}
                                            onKeyDown={handleOptionKey}
                                            className="h-9 text-sm dark:bg-white/5 dark:border-white/10" />
                                        <Button type="button" size="sm" variant="outline" onClick={handleAddOption}
                                            className="h-9 px-3 dark:border-white/10">Add</Button>
                                    </div>
                                    {formOptions.length > 0 && (
                                        <div className="flex flex-wrap gap-1.5 mt-1">
                                            {formOptions.map(opt => (
                                                <span key={opt} className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-muted dark:bg-white/10 text-xs font-medium">
                                                    {opt}
                                                    <button type="button" onClick={() => setFormOptions(p => p.filter(o => o !== opt))}
                                                        className="text-muted-foreground hover:text-foreground">
                                                        <X className="w-3 h-3" />
                                                    </button>
                                                </span>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}

                            <label className="flex items-center gap-3 cursor-pointer select-none">
                                <div role="checkbox" aria-checked={formRequired}
                                    onClick={() => setFormRequired(v => !v)}
                                    className={`relative w-9 h-5 rounded-full transition-colors ${formRequired ? "bg-primary" : "bg-muted dark:bg-white/20"}`}>
                                    <span className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${formRequired ? "translate-x-4" : "translate-x-0"}`} />
                                </div>
                                <span className="text-sm text-foreground dark:text-white/80">Required field</span>
                            </label>

                            <div className="flex gap-2 pt-1">
                                <Button type="button" variant="outline" size="sm"
                                    onClick={() => { setView("list"); resetForm(); setEditingField(null) }}
                                    className="flex-1 h-9 dark:border-white/10">Cancel</Button>
                                <Button type="button" size="sm"
                                    onClick={view === "create" ? handleCreate : handleUpdate}
                                    disabled={saving || !formName.trim() || ((view === "create" ? needsOptions : editNeedsOptions) && formOptions.length === 0)}
                                    className="flex-1 h-9">
                                    {saving ? "Saving…" : view === "create" ? "Create Field" : "Save Changes"}
                                </Button>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </>
    )
}
