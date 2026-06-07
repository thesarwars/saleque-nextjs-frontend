"use client"

import { useMemo, useState } from "react"
import { FieldValues } from "react-hook-form"
import { toast } from "sonner"
import { createWorkspace } from "@/lib/workspace/api"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"

import ReuseableForm from "@/components/shared/Form/ReuseableForm"
import ReuseableShadcnInput from "@/components/shared/Form/ReuseableShadcnInput"
import ReuseableShadcnSelect from "@/components/shared/Form/ReuseableShadcnSelect"
import ReuseableTimezoneSelect from "@/components/shared/Form/ReuseableTimezoneSelect"

import { Button } from "@/components/ui/button"
import { Loader2 } from "lucide-react"
import Plus from "@/public/assets/saleque-icons/Plus"
import WorkspaceIcon from "@/public/assets/saleque-icons/LeadChart"

type TOption = { label: string; value: string }

const currencyOptions: TOption[] = [
    { label: "US Dollar (USD) — $", value: "USD" },
    { label: "Euro (EUR) — €", value: "EUR" },
    { label: "British Pound (GBP) — £", value: "GBP" },
    { label: "Bangladeshi Taka (BDT) — ৳", value: "BDT" },
    { label: "Indian Rupee (INR) — ₹", value: "INR" },
    { label: "Japanese Yen (JPY) — ¥", value: "JPY" },
    { label: "Canadian Dollar (CAD) — C$", value: "CAD" },
    { label: "Australian Dollar (AUD) — A$", value: "AUD" },
]

const localeOptions: TOption[] = [
    { label: "English (United States) — en-US", value: "en-US" },
    // { label: "English (United Kingdom) — en-GB", value: "en-GB" },
    // { label: "Bengali (Bangladesh) — bn-BD", value: "bn-BD" },
    { label: "Spanish (Spain) — es-ES", value: "es-ES" },
    { label: "French (France) — fr-FR", value: "fr-FR" },
    { label: "German (Germany) — de-DE", value: "de-DE" },
    { label: "Japanese (Japan) — ja-JP", value: "ja-JP" },
    { label: "Arabic (UAE) — ar-AE", value: "ar-AE" },
]

const dateFormatOptions: TOption[] = [
    { label: "MM/DD/YYYY (US)", value: "MM/DD/YYYY" },
    { label: "DD/MM/YYYY (EU/UK)", value: "DD/MM/YYYY" },
    { label: "YYYY-MM-DD (ISO 8601)", value: "YYYY-MM-DD" },
    { label: "DD-MMM-YYYY (e.g. 12-Jan-2026)", value: "DD-MMM-YYYY" },
    { label: "MMM DD, YYYY (e.g. Jan 12, 2026)", value: "MMM DD, YYYY" },
]

// Generate half-hour steps from 00:00 to 23:30
const buildTimeOptions = (): TOption[] => {
    const options: TOption[] = []
    for (let h = 0; h < 24; h++) {
        for (const m of [0, 30]) {
            const hh = String(h).padStart(2, "0")
            const mm = String(m).padStart(2, "0")
            const value = `${hh}:${mm}`
            const displayHour = h === 0 ? 12 : h > 12 ? h - 12 : h
            const ampm = h < 12 ? "AM" : "PM"
            const display = `${displayHour}:${mm} ${ampm}`
            options.push({ label: display, value })
        }
    }
    return options
}

interface CreateNewWorkspaceModalProps {
    trigger?: React.ReactNode
    onCreated?: (data: FieldValues) => void
    onOpenChange?: (open: boolean) => void
    controlledOpen?: boolean
    defaultValues?: {
        name?: string
        timezone?: string
        currency?: string
        locale?: string
        date_format?: string
        working_hours_start?: string
        working_hours_end?: string
    }
}

export const CreateNewWorkspaceModal = ({
    trigger,
    onCreated,
    onOpenChange,
    controlledOpen,
    defaultValues,
}: CreateNewWorkspaceModalProps) => {
    const [internalOpen, setInternalOpen] = useState(false)
    const open = controlledOpen !== undefined ? controlledOpen : internalOpen
    const [submitting, setSubmitting] = useState(false)

    const timeOptions = useMemo(() => buildTimeOptions(), [])

    const initialDefaults = {
        name: defaultValues?.name ?? "",
        timezone: defaultValues?.timezone ?? "",
        currency: defaultValues?.currency ?? "USD",
        locale: defaultValues?.locale ?? "en-US",
        date_format: defaultValues?.date_format ?? "MM/DD/YYYY",
        working_hours_start: defaultValues?.working_hours_start ?? "09:00",
        working_hours_end: defaultValues?.working_hours_end ?? "17:30",
    }

    const handleSubmit = async (data: FieldValues) => {
        setSubmitting(true)
        try {
            const workspace = await createWorkspace({
                name: data.name,
                timezone: data.timezone || undefined,
                currency: data.currency || undefined,
                locale: data.locale || undefined,
                date_format: data.date_format || undefined,
            })
            toast.success(`Workspace "${workspace.name}" created.`)
            if (onCreated) onCreated(data)
            handleClose()
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Failed to create workspace.")
        } finally {
            setSubmitting(false)
        }
    }

    const handleClose = () => {
        if (submitting) return
        setInternalOpen(false)
        if (onOpenChange) onOpenChange(false)
    }

    return (
        <Dialog
            open={open}
            onOpenChange={(isOpen) => {
                if (isOpen) setInternalOpen(true)
                else handleClose()
                if (onOpenChange) onOpenChange(isOpen)
            }}
        >
            {controlledOpen === undefined && (
                <DialogTrigger asChild>
                    {trigger ?? (
                        <div className="flex items-center bg-white dark:bg-[#1c1c1b] text-foreground dark:text-white rounded-lg border border-border dark:border-white/10 overflow-hidden shadow-sm shadow-black/5 dark:shadow-black/20 group transition-all cursor-pointer">
                            <button
                                type="button"
                                className="flex items-center gap-2 px-5 py-2.5 hover:bg-muted dark:hover:bg-white/5 transition-all font-semibold text-sm border-r border-border dark:border-white/10"
                            >
                                <Plus width={16} height={16} color="currentColor" />
                                New Workspace
                            </button>
                            <div className="px-3 py-2.5 group-hover:bg-muted dark:group-hover:bg-white/5 transition-all">
                                <span className="text-xs font-semibold text-[#FF5E15]">⌘N</span>
                            </div>
                        </div>
                    )}
                </DialogTrigger>
            )}

            <DialogContent
                overlayClassName="bg-black/50 backdrop-blur-md"
                showCloseButton={false}
                className="
                    w-[92vw] max-w-[680px] p-0 overflow-hidden
                    bg-white/70 dark:bg-[#171716]/70
                    backdrop-blur-xl backdrop-saturate-150
                    border border-white/40 dark:border-white/10
                    shadow-[0_8px_60px_-10px_rgba(0,0,0,0.25)]
                    rounded-2xl
                    ring-1 ring-inset ring-white/20 dark:ring-white/5
                "
            >
                {/* Decorative gradient sheen (glassmorphism highlight) */}
                <div
                    aria-hidden
                    className="
                        pointer-events-none absolute inset-0 -z-0
                        bg-gradient-to-br
                        from-white/60 via-transparent to-transparent
                        dark:from-white/[0.06] dark:via-transparent dark:to-transparent
                    "
                />
                <div
                    aria-hidden
                    className="
                        pointer-events-none absolute -top-24 -right-24 -z-0
                        h-56 w-56 rounded-full
                        bg-[#FF5E15]/15 blur-3xl
                        dark:bg-[#FF5E15]/10
                    "
                />

                <div className="relative z-10 flex flex-col max-h-[90vh]">
                    {/* Header */}
                    <div className="flex items-start justify-between gap-4 p-6 border-b border-white/30 dark:border-white/10 bg-white/40 dark:bg-white/[0.02]">
                        <div className="flex items-center gap-3">
                            <div className="p-2.5 rounded-lg bg-white/70 dark:bg-white/[0.06] border border-white/40 dark:border-white/10 flex items-center justify-center">
                                <WorkspaceIcon className="w-5 h-5 text-foreground dark:text-white" />
                            </div>
                            <div>
                                <DialogTitle className="text-xl font-bold text-foreground dark:text-white leading-tight">
                                    Create New Workspace
                                </DialogTitle>
                                <DialogDescription className="text-sm text-muted-foreground mt-0.5">
                                    Set up the basics for your new workspace.
                                </DialogDescription>
                            </div>
                        </div>
                    </div>

                    {/* Form body */}
                    <ReuseableForm defaultValues={initialDefaults} onSubmit={handleSubmit}>
                        <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin">
                            {/* Workspace Name — full width */}
                            <ReuseableShadcnInput
                                name="name"
                                label="Workspace Name"
                                placeholder="e.g. Acme Sales HQ"
                                type="text"
                                parentClassName="w-full"
                                inputClassName="border-neutral-300 bg-white/60 dark:border-white/15 dark:bg-white/5"
                            />

                            {/* Timezone — full width because the list is long */}
                            <ReuseableTimezoneSelect
                                name="timezone"
                                label="Timezone"
                                placeholder="Select timezone"
                                triggerClassName="border-neutral-300 bg-white/60 dark:border-white/15 dark:bg-white/5"
                            />

                            {/* Currency + Locale */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                <ReuseableShadcnSelect
                                    name="currency"
                                    label="Currency"
                                    placeholder="Select currency"
                                    options={currencyOptions}
                                />
                                <ReuseableShadcnSelect
                                    name="locale"
                                    label="Locale"
                                    placeholder="Select locale"
                                    options={localeOptions}
                                />
                            </div>

                            {/* Date Format */}
                            <ReuseableShadcnSelect
                                name="date_format"
                                label="Date Format"
                                placeholder="Select date format"
                                options={dateFormatOptions}
                            />

                            {/* Working Hours — start / end */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                <ReuseableShadcnSelect
                                    name="working_hours_start"
                                    label="Working Hours Start"
                                    placeholder="Start time"
                                    options={timeOptions}
                                />
                                <ReuseableShadcnSelect
                                    name="working_hours_end"
                                    label="Working Hours End"
                                    placeholder="End time"
                                    options={timeOptions}
                                />
                            </div>
                        </div>

                        {/* Footer */}
                        <div className="p-5 border-t border-white/30 dark:border-white/10 bg-white/40 dark:bg-white/[0.02] flex flex-col-reverse sm:flex-row sm:justify-end gap-3">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={handleClose}
                                disabled={submitting}
                                className="px-6 h-10 rounded-lg bg-transparent border-neutral-200 dark:border-white/10 hover:bg-white/40 dark:hover:bg-white/5"
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={submitting}
                                className="px-6 h-10 rounded-lg bg-neutral-900 dark:bg-white/10 hover:bg-neutral-800 dark:hover:bg-white/15 text-white font-semibold"
                            >
                                {submitting && (
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                )}
                                {submitting ? "Creating..." : "Create Workspace"}
                            </Button>
                        </div>
                    </ReuseableForm>
                </div>
            </DialogContent>
        </Dialog>
    )
}

export default CreateNewWorkspaceModal
