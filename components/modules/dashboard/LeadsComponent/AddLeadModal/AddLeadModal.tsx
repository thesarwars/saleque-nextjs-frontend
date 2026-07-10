"use client"

import { useState, type ReactNode } from "react"
import { FormProvider, useForm, FieldValues } from "react-hook-form"
import { toast } from "sonner"
import { Download, Upload } from "lucide-react"

import Plus from "@/public/assets/saleque-icons/Plus"
import DropdownSVGComponent from "@/public/assets/saleque-icons/Dropdown"
import ReuseableModal from "@/components/shared/CommonPageComponent/ReuseableModal"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

import { TCustomField } from "@/components/modules/dashboard/LeadsComponent/AddLeadModal/AddLeadDemoData"
import { AddLeadModalContent } from "./AddLeadModalContent"
import { CsvImportWizard } from "@/components/modules/csv/CsvImportWizard"
import { CsvExportModal } from "@/components/modules/csv/CsvExportModal"
import { createLead } from "@/lib/lead/api"
import { tagRecord } from "@/lib/tag/api"
import { getActiveWorkspaceId } from "@/lib/auth/userProfile"
import { usePermission } from "@/lib/permissions/usePermission"

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

interface AddLeadModalProps {
    /** Controlled trigger content (e.g. topbar quick-add launcher); omit to use the default button UI. */
    children?: ReactNode;
    onSuccess?: () => void;
    onImportSuccess?: () => void;
    /** Button text — e.g. "Add Contact" when used from an account page */
    label?: string;
    /** Pre-select an account (account detail "Add Contact" CTA) */
    defaultAccountId?: string | null;
    /** Hide the CSV import dropdown arrow */
    showImport?: boolean;
    /** Fully-controlled open state (optional — omit to let the modal self-manage) */
    controlledOpen?: boolean;
    onControlledOpenChange?: (open: boolean) => void;
}

export const AddLeadModal = ({
    children,
    onSuccess,
    onImportSuccess,
    label = "Add Lead",
    defaultAccountId = null,
    showImport = true,
    controlledOpen,
    onControlledOpenChange,
}: AddLeadModalProps) => {
    const [internalOpen, setInternalOpen] = useState(false)
    const open = controlledOpen !== undefined ? controlledOpen : internalOpen
    const setOpen = (val: boolean) => {
        if (controlledOpen !== undefined) {
            onControlledOpenChange?.(val)
        } else {
            setInternalOpen(val)
        }
    }
    const [importOpen, setImportOpen] = useState(false)
    const [exportOpen, setExportOpen] = useState(false)
    const canCreate = usePermission("create:lead")
    const [submitting, setSubmitting] = useState(false)
    const [imagePreview, setImagePreview] = useState<string | null>(null)
    const [dynamicFields, setDynamicFields] = useState<TCustomField[]>([])

    const methods = useForm({
        defaultValues: {
            firstName: "",
            lastName: "",
            email: "",
            phone: "",
            linkedinUrl: "",
            company: "",
            position: "",
            dealPotential: "",
            status: "",
            source: "",
            accountId: defaultAccountId,
            tags: [],
            notes: "",
        }
    })

    const onSubmit = async (data: FieldValues) => {
        const workspaceId = getActiveWorkspaceId()
        if (!workspaceId) {
            toast.error("No active workspace selected")
            return
        }
        // Collect dynamic custom-field values into a {custom_field_id: value} map;
        // required fields are enforced by the backend on create.
        const customFields: Record<string, unknown> = {}
        dynamicFields.forEach((field) => {
            if (!UUID_RE.test(field.id)) return
            const val = data[`custom_${field.id}`]
            if (val === undefined || val === "" || val === null) return
            customFields[field.id] = val
        })

        setSubmitting(true)
        try {
            const lead = await createLead({
                first_name: data.firstName,
                last_name: data.lastName,
                company_name: data.company || undefined,
                title: data.position || undefined,
                email: data.email || undefined,
                phone: data.phone || undefined,
                status: data.status || "Natural",
                source: data.source || undefined,
                deal_potential_cents: data.dealPotential
                    ? Math.round(parseFloat(data.dealPotential) * 100)
                    : undefined,
                linkedin_url: data.linkedinUrl || undefined,
                notes: data.notes || undefined,
                account_id: data.accountId || undefined,
                ...(Object.keys(customFields).length > 0 ? { custom_fields: customFields } : {}),
            })
            const selectedTags: string[] = data.tags ?? []
            await Promise.allSettled(
                selectedTags.map((name) => tagRecord("lead", lead.id, { name }))
            )
            toast.success("Lead created successfully")
            handleClose()
            onSuccess?.()
            // Refresh any mounted list/grid views.
            window.dispatchEvent(new Event("data-refresh"))
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Failed to create lead")
        } finally {
            setSubmitting(false)
        }
    }

    const handleClose = () => {
        setOpen(false)
        methods.reset()
        setImagePreview(null)
        setDynamicFields([])
    }

    // Requires create permission to add leads/contacts.
    // null = still loading — keep visible; false = loaded and denied — hide.
    if (canCreate === false) return null

    if (children) {
        // Controlled trigger mode (e.g. topbar quick-add launcher) — no CSV
        // import/export UI, just the create form driven by controlledOpen.
        return (
            <ReuseableModal
                isOpen={open}
                onOpenChange={(isOpen) => { if (isOpen) setOpen(true); else handleClose() }}
                trigger={<span onClick={() => setOpen(true)}>{children}</span>}
                maxWidth="1200px"
                className="w-[90vw]"
                title="Add New Lead"
                description="Fill in the form to add a new lead to your pipeline."
                showHeader={false}
            >
                <FormProvider {...methods}>
                    <form onSubmit={methods.handleSubmit(onSubmit)}>
                        <AddLeadModalContent
                            onClose={handleClose}
                            imagePreview={imagePreview}
                            setImagePreview={setImagePreview}
                            dynamicFields={dynamicFields}
                            setDynamicFields={setDynamicFields}
                            submitting={submitting}
                        />
                    </form>
                </FormProvider>
            </ReuseableModal>
        )
    }

    return (
        <>
            <div className="flex items-center bg-white dark:bg-[#1c1c1b] text-foreground dark:text-white rounded-lg border border-border dark:border-white/10 overflow-hidden shadow-sm shadow-black/5 dark:shadow-black/20 group transition-all">
                {/* Add Lead button — only this triggers the modal */}
                <ReuseableModal
                    isOpen={open}
                    onOpenChange={(isOpen) => { if (isOpen) setOpen(true); else handleClose() }}
                    trigger={
                        <button className={`flex items-center gap-2 px-5 py-2.5 hover:bg-muted dark:hover:bg-white/5 transition-all font-semibold text-sm cursor-pointer ${showImport ? "border-r border-border dark:border-white/10" : ""}`}>
                            <Plus width={16} height={16} color="currentColor" />
                            {label}
                        </button>
                    }
                    maxWidth="1200px"
                    className="w-[90vw]"
                    title="Add New Lead"
                    description="Fill in the form to add a new lead to your pipeline."
                    showHeader={false}
                >
                    <FormProvider {...methods}>
                        <form onSubmit={methods.handleSubmit(onSubmit)}>
                            <AddLeadModalContent
                                onClose={handleClose}
                                imagePreview={imagePreview}
                                setImagePreview={setImagePreview}
                                dynamicFields={dynamicFields}
                                setDynamicFields={setDynamicFields}
                                submitting={submitting}
                            />
                        </form>
                    </FormProvider>
                </ReuseableModal>

                {/* Dropdown arrow — opens import menu */}
                {showImport && (
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <button className="px-3 py-2.5 hover:bg-muted dark:hover:bg-white/5 transition-all cursor-pointer outline-none">
                            <DropdownSVGComponent width={18} height={18} color="currentColor" className="opacity-60 group-hover:opacity-100 transition-opacity" />
                        </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-44 dark:bg-[#1a1a19] dark:border-white/5">
                        <DropdownMenuItem
                            onClick={() => setImportOpen(true)}
                            className="gap-2 text-sm cursor-pointer"
                        >
                            <Upload className="w-4 h-4" />
                            Import from CSV
                        </DropdownMenuItem>
                        <DropdownMenuItem
                            onClick={() => setExportOpen(true)}
                            className="gap-2 text-sm cursor-pointer"
                        >
                            <Download className="w-4 h-4" />
                            Export to CSV
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
                )}
            </div>

            <CsvImportWizard
                open={importOpen}
                onOpenChange={setImportOpen}
                recordType="leads"
                onSuccess={() => {
                    onImportSuccess?.()
                    window.dispatchEvent(new Event("data-refresh"))
                }}
            />
            <CsvExportModal
                open={exportOpen}
                onOpenChange={setExportOpen}
                recordType="leads"
            />
        </>
    )
}
