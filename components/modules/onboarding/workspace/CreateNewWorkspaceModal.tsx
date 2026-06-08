"use client"

import { useEffect, useMemo, useState } from "react"
import { FieldValues } from "react-hook-form"
import { toast } from "sonner"
import { createWorkspace, inviteMember, listRoles, switchWorkspace } from "@/lib/workspace/api"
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
import { Input } from "@/components/ui/input"
import { Loader2, X, Plus, ChevronDown, Users } from "lucide-react"
import PlusIcon from "@/public/assets/saleque-icons/Plus"
import WorkspaceIcon from "@/public/assets/saleque-icons/LeadChart"
import { saveActiveWorkspaceId } from "@/lib/auth/userProfile"
import type { RoleItem } from "@/lib/workspace/types"

type TOption = { label: string; value: string }
type RoleName = "admin" | "manager" | "member" | "viewer"

interface TeamMember {
    id: string
    email: string
    role: RoleName
}

const ROLE_OPTIONS: { label: string; value: RoleName }[] = [
    { label: "Admin", value: "admin" },
    { label: "Manager", value: "manager" },
    { label: "Member", value: "member" },
    { label: "Viewer", value: "viewer" },
]

const ROLE_COLORS: Record<RoleName, string> = {
    admin: "text-[#FF5E15]",
    manager: "text-[#F42AA4]",
    member: "text-[#576BFF]",
    viewer: "text-foreground/40 dark:text-white/40",
}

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

const buildTimeOptions = (): TOption[] => {
    const options: TOption[] = []
    for (let h = 0; h < 24; h++) {
        for (const m of [0, 30]) {
            const hh = String(h).padStart(2, "0")
            const mm = String(m).padStart(2, "0")
            const value = `${hh}:${mm}`
            const displayHour = h === 0 ? 12 : h > 12 ? h - 12 : h
            const ampm = h < 12 ? "AM" : "PM"
            options.push({ label: `${displayHour}:${mm} ${ampm}`, value })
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

    // Step 1 = workspace form, Step 2 = invite members
    const [step, setStep] = useState<1 | 2>(1)
    const [submitting, setSubmitting] = useState(false)
    const [createdWorkspaceId, setCreatedWorkspaceId] = useState<string | null>(null)

    // Invite step state
    const [members, setMembers] = useState<TeamMember[]>([
        { id: crypto.randomUUID(), email: "", role: "member" },
    ])
    const [openRoleId, setOpenRoleId] = useState<string | null>(null)
    const [roles, setRoles] = useState<RoleItem[]>([])
    const [sending, setSending] = useState(false)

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

    // Load roles once we have the workspace ID (after step 1)
    useEffect(() => {
        if (!createdWorkspaceId) return
        listRoles(createdWorkspaceId).then(setRoles).catch(() => {})
    }, [createdWorkspaceId])

    // ── Step 1: create workspace ─────────────────────────────────────────────

    const handleWorkspaceSubmit = async (data: FieldValues) => {
        setSubmitting(true)
        try {
            const workspace = await createWorkspace({
                name: data.name,
                timezone: data.timezone || undefined,
                currency: data.currency || undefined,
                locale: data.locale || undefined,
                date_format: data.date_format || undefined,
            })

            // Switch context to the new workspace so invite calls are correctly scoped
            try {
                const switched = await switchWorkspace(workspace.id)
                document.cookie = `accessToken=${encodeURIComponent(switched.access_token)}; path=/; max-age=900; SameSite=Lax`
                saveActiveWorkspaceId(workspace.id)
            } catch {
                // If switch fails, invites will fail gracefully in step 2
            }

            setCreatedWorkspaceId(workspace.id)
            if (onCreated) onCreated(data)
            toast.success(`Workspace "${workspace.name}" created.`)
            setStep(2)
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Failed to create workspace.")
        } finally {
            setSubmitting(false)
        }
    }

    // ── Step 2: invite members ───────────────────────────────────────────────

    const roleIdFor = (roleName: RoleName): string | null =>
        roles.find((r) => r.name === roleName)?.id ?? null

    const addMember = () =>
        setMembers((prev) => [...prev, { id: crypto.randomUUID(), email: "", role: "member" }])

    const removeMember = (id: string) =>
        setMembers((prev) => prev.filter((m) => m.id !== id))

    const updateEmail = (id: string, email: string) =>
        setMembers((prev) => prev.map((m) => (m.id === id ? { ...m, email } : m)))

    const updateRole = (id: string, role: RoleName) => {
        setMembers((prev) => prev.map((m) => (m.id === id ? { ...m, role } : m)))
        setOpenRoleId(null)
    }

    const handleSendInvites = async () => {
        const valid = members.filter((m) => m.email.trim())

        if (valid.length === 0 || !createdWorkspaceId) {
            handleClose()
            return
        }

        setSending(true)
        const results = await Promise.allSettled(
            valid.map((m) => {
                const role_id = roleIdFor(m.role)
                if (!role_id) return Promise.reject(new Error(`Unknown role: ${m.role}`))
                return inviteMember(createdWorkspaceId, { email: m.email.trim(), role_id })
            })
        )

        const succeeded = results.filter((r) => r.status === "fulfilled").length
        const failed = results.filter((r) => r.status === "rejected").length

        if (failed === 0) {
            toast.success(succeeded === 1 ? "Invite sent!" : `${succeeded} invites sent!`)
        } else if (succeeded > 0) {
            toast.warning(`${succeeded} invite(s) sent, ${failed} failed.`)
        } else {
            toast.error("Failed to send invites. You can invite team members from Settings later.")
        }

        setSending(false)
        handleClose()
    }

    // ── Shared ───────────────────────────────────────────────────────────────

    const handleClose = () => {
        if (submitting || sending) return
        setInternalOpen(false)
        if (onOpenChange) onOpenChange(false)
        // Reset state after the close animation
        setTimeout(() => {
            setStep(1)
            setCreatedWorkspaceId(null)
            setMembers([{ id: crypto.randomUUID(), email: "", role: "member" }])
            setRoles([])
        }, 300)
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
                                <PlusIcon width={16} height={16} color="currentColor" />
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
                {/* Glassmorphism sheen */}
                <div
                    aria-hidden
                    className="pointer-events-none absolute inset-0 z-0 bg-linear-to-br from-white/60 via-transparent to-transparent dark:from-white/6 dark:via-transparent dark:to-transparent"
                />
                <div
                    aria-hidden
                    className="pointer-events-none absolute -top-24 -right-24 z-0 h-56 w-56 rounded-full bg-[#FF5E15]/15 blur-3xl dark:bg-[#FF5E15]/10"
                />

                <div className="relative z-10 flex flex-col max-h-[90vh]">
                    {/* ── Step indicator ─────────────────────────────────────── */}
                    <div className="flex items-center gap-2 px-6 pt-5 pb-0">
                        {([1, 2] as const).map((s) => (
                            <div
                                key={s}
                                className={`h-1.5 w-10 rounded-full transition-all duration-300 ${
                                    s <= step ? "bg-[#FF5E15]" : "bg-black/10 dark:bg-white/10"
                                }`}
                            />
                        ))}
                        <span className="ml-1 text-xs text-foreground/30 dark:text-white/30 font-medium">
                            Step {step} of 2
                        </span>
                    </div>

                    {/* ── Header ─────────────────────────────────────────────── */}
                    <div className="flex items-start justify-between gap-4 px-6 pt-4 pb-5 border-b border-white/30 dark:border-white/10 bg-white/40 dark:bg-white/2">
                        <div className="flex items-center gap-3">
                            <div className="p-2.5 rounded-lg bg-white/70 dark:bg-white/[0.06] border border-white/40 dark:border-white/10 flex items-center justify-center">
                                {step === 1 ? (
                                    <WorkspaceIcon className="w-5 h-5 text-foreground dark:text-white" />
                                ) : (
                                    <Users className="w-5 h-5 text-foreground dark:text-white" />
                                )}
                            </div>
                            <div>
                                <DialogTitle className="text-xl font-bold text-foreground dark:text-white leading-tight">
                                    {step === 1 ? "Create New Workspace" : "Invite Team Members"}
                                </DialogTitle>
                                <DialogDescription className="text-sm text-muted-foreground mt-0.5">
                                    {step === 1
                                        ? "Set up the basics for your new workspace."
                                        : "Invite colleagues to collaborate. You can always do this later."}
                                </DialogDescription>
                            </div>
                        </div>
                    </div>

                    {/* ── Step 1: Workspace form ──────────────────────────────── */}
                    {step === 1 && (
                        <ReuseableForm defaultValues={initialDefaults} onSubmit={handleWorkspaceSubmit}>
                            <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin">
                                <ReuseableShadcnInput
                                    name="name"
                                    label="Workspace Name"
                                    placeholder="e.g. Acme Sales HQ"
                                    type="text"
                                    parentClassName="w-full"
                                    inputClassName="border-neutral-300 bg-white/60 dark:border-white/15 dark:bg-white/5"
                                />
                                <ReuseableTimezoneSelect
                                    name="timezone"
                                    label="Timezone"
                                    placeholder="Select timezone"
                                    triggerClassName="border-neutral-300 bg-white/60 dark:border-white/15 dark:bg-white/5"
                                />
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
                                <ReuseableShadcnSelect
                                    name="date_format"
                                    label="Date Format"
                                    placeholder="Select date format"
                                    options={dateFormatOptions}
                                />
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

                            <div className="p-5 border-t border-white/30 dark:border-white/10 bg-white/40 dark:bg-white/2 flex flex-col-reverse sm:flex-row sm:justify-end gap-3">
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
                                    {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                    {submitting ? "Creating..." : "Create & Continue"}
                                </Button>
                            </div>
                        </ReuseableForm>
                    )}

                    {/* ── Step 2: Invite members ──────────────────────────────── */}
                    {step === 2 && (
                        <>
                            <div className="flex-1 overflow-y-auto p-6 space-y-4 scrollbar-thin">
                                <div className="space-y-2.5">
                                    {members.map((member) => (
                                        <div
                                            key={member.id}
                                            className="flex items-center gap-2 animate-in fade-in slide-in-from-top-1 duration-200"
                                        >
                                            <div className="flex-1">
                                                <Input
                                                    type="email"
                                                    value={member.email}
                                                    onChange={(e) => updateEmail(member.id, e.target.value)}
                                                    placeholder="colleague@company.com"
                                                    className="h-11 rounded-xl bg-white/60 dark:bg-white/5 border-neutral-300 dark:border-white/10 dark:text-white focus-visible:ring-[#FF5E15]/30"
                                                />
                                            </div>

                                            {/* Role selector */}
                                            <div className="relative">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setOpenRoleId(openRoleId === member.id ? null : member.id)
                                                    }
                                                    className="h-11 px-3 rounded-xl bg-white/60 dark:bg-white/5 border border-neutral-300 dark:border-white/10 flex items-center gap-1.5 hover:bg-white/80 dark:hover:bg-white/10 transition-all min-w-27.5 justify-between"
                                                >
                                                    <span className={`text-sm font-medium capitalize ${ROLE_COLORS[member.role]}`}>
                                                        {member.role}
                                                    </span>
                                                    <ChevronDown className="w-3.5 h-3.5 text-foreground/30 dark:text-white/30" />
                                                </button>

                                                {openRoleId === member.id && (
                                                    <div className="absolute top-full right-0 mt-1 w-35 rounded-xl bg-white dark:bg-[#1c1c1b] border border-neutral-200 dark:border-white/10 shadow-xl py-1 z-50 animate-in fade-in slide-in-from-top-1 duration-150">
                                                        {ROLE_OPTIONS.map((option) => (
                                                            <button
                                                                key={option.value}
                                                                type="button"
                                                                onClick={() => updateRole(member.id, option.value)}
                                                                className={`w-full px-3 py-2 text-left text-sm font-medium hover:bg-neutral-50 dark:hover:bg-white/5 transition-colors capitalize ${
                                                                    member.role === option.value
                                                                        ? ROLE_COLORS[option.value]
                                                                        : "text-foreground/70 dark:text-white/70"
                                                                }`}
                                                            >
                                                                {option.label}
                                                            </button>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>

                                            {/* Remove */}
                                            <button
                                                type="button"
                                                onClick={() => removeMember(member.id)}
                                                className="h-11 w-11 rounded-xl flex items-center justify-center text-foreground/40 dark:text-white/40 hover:text-red-500 bg-white/60 dark:bg-white/5 border border-neutral-300 dark:border-white/10 transition-all shrink-0"
                                            >
                                                <X className="w-4 h-4" />
                                            </button>
                                        </div>
                                    ))}
                                </div>

                                <Button
                                    type="button"
                                    variant="ghost"
                                    onClick={addMember}
                                    className="h-9 rounded-xl text-foreground/40 dark:text-white/40 hover:text-foreground/70 dark:hover:text-white/70 hover:bg-white/40 dark:hover:bg-white/5 gap-1.5 font-medium text-sm px-3"
                                >
                                    <Plus className="w-4 h-4" />
                                    Add another
                                </Button>
                            </div>

                            <div className="p-5 border-t border-white/30 dark:border-white/10 bg-white/40 dark:bg-white/2 flex flex-col-reverse sm:flex-row sm:justify-between gap-3">
                                <Button
                                    type="button"
                                    variant="ghost"
                                    onClick={handleClose}
                                    disabled={sending}
                                    className="px-4 h-10 rounded-lg text-foreground/50 dark:text-white/40 hover:text-foreground/80 dark:hover:text-white/70 hover:bg-white/30 dark:hover:bg-white/5 text-sm"
                                >
                                    Skip for now
                                </Button>
                                <Button
                                    type="button"
                                    onClick={handleSendInvites}
                                    disabled={sending}
                                    className="px-6 h-10 rounded-lg bg-neutral-900 dark:bg-white/10 hover:bg-neutral-800 dark:hover:bg-white/15 text-white font-semibold"
                                >
                                    {sending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                    {sending ? "Sending…" : "Send Invites"}
                                </Button>
                            </div>
                        </>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    )
}

export default CreateNewWorkspaceModal
