"use client"

import React, { useState, useEffect } from "react"
import { FormProvider, useForm, FieldValues } from "react-hook-form"
import { useSearchParams } from "next/navigation"
import { format } from "date-fns"
import { toast } from "sonner"

import Plus from "@/public/assets/saleque-icons/Plus"
import DropdownSVGComponent from "@/public/assets/saleque-icons/Dropdown"
import ReuseableModal from "@/components/shared/CommonPageComponent/ReuseableModal"

import { TCustomField } from "./AddDealsData"
import { AddDealModalContent } from "./AddDealModalContent"
import { createDeal } from "@/lib/deal/api"
import { tagRecord } from "@/lib/tag/api"
import { listPipelines } from "@/lib/pipeline/api"
import { usePermission } from "@/lib/permissions/usePermission"
import type { Pipeline } from "@/lib/pipeline/types"

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/** Prefill values seeded from convert-to-deal (all fields optional). */
export interface DealPrefill {
    /** Deal title — maps from lead full_name */
    name?: string;
    /** Contact's full name — maps from lead full_name */
    contactName?: string;
    /** Contact email — maps from lead email */
    contactEmail?: string;
    /** Deal value in dollars (prefill provides cents — caller converts) */
    amount?: string;
    /** Source string — maps from lead source */
    source?: string;
    /** Account id to pre-link — maps from lead account_id */
    accountId?: string | null;
}

interface AddDealModalProps {
    children?: React.ReactNode;
    defaultStage?: string;
    /** Pre-fill and lock the account_id (used from account detail "Add Deal" CTA) */
    defaultAccountId?: string | null;
    onSuccess?: (dealId: string) => void;
    /** Button label override */
    label?: string;
    /** Hide the dropdown arrow */
    showDropdown?: boolean;
    /** Fully-controlled open state (optional — omit to let the modal self-manage) */
    controlledOpen?: boolean;
    onControlledOpenChange?: (open: boolean) => void;
    /** Pre-fill form values (from convert-to-deal flow) */
    prefill?: DealPrefill | null;
}

export const AddDealModal = ({
    children,
    defaultStage,
    defaultAccountId = null,
    onSuccess,
    label = "Add Deal",
    showDropdown = true,
    controlledOpen,
    onControlledOpenChange,
    prefill,
}: AddDealModalProps) => {
    const [internalOpen, setInternalOpen] = useState(false)
    const open = controlledOpen !== undefined ? controlledOpen : internalOpen
    const setOpen = (val: boolean) => {
        if (controlledOpen !== undefined) {
            onControlledOpenChange?.(val)
        } else {
            setInternalOpen(val)
        }
    }
    const [imagePreview, setImagePreview] = useState<string | null>(null)
    const [dynamicFields, setDynamicFields] = useState<TCustomField[]>([])
    const [submitting, setSubmitting] = useState(false)
    const [pipelines, setPipelines] = useState<Pipeline[]>([])

    const canCreate = usePermission("create:deal")
    const searchParams = useSearchParams()

    // Prefer the pipeline the board is currently showing (?pipeline=<id>); fall
    // back to the workspace default. This keeps the modal in sync with the board.
    const urlPipelineId = searchParams.get("pipeline")
    const defaultPipeline =
        (urlPipelineId ? pipelines.find((p) => p.id === urlPipelineId) : undefined) ??
        pipelines.find((p) => p.isDefault) ??
        pipelines[0] ??
        null
    const defaultStageId = defaultPipeline?.statuses[0]?.id ?? ""

    const methods = useForm({
        defaultValues: {
            name: "",
            contactName: "",
            contactEmail: "",
            amount: "",
            pipelineId: "",
            stageId: defaultStage || "",
            probability: "",
            closedDate: "",
            priority: "",
            source: "",
            accountId: defaultAccountId,
            tags: [] as string[],
        }
    })

    // Load pipelines once on mount so we can set defaults
    useEffect(() => {
        listPipelines("deal")
            .then(setPipelines)
            .catch(() => { /* non-fatal */ })
    }, [])

    // Once pipelines are loaded, set default pipelineId + stageId if not already set
    useEffect(() => {
        if (!pipelines.length) return
        const current = methods.getValues("pipelineId")
        if (current) return // already set
        if (defaultPipeline) {
            methods.setValue("pipelineId", defaultPipeline.id)
            if (!methods.getValues("stageId") && defaultPipeline.statuses.length > 0) {
                methods.setValue("stageId", defaultPipeline.statuses[0].id)
            }
        }
    }, [pipelines, methods, defaultPipeline])

    // When the modal opens, default the pipeline (and stage) to the board's
    // currently-selected pipeline so it matches what the user was looking at.
    // Also seed any prefill values supplied by the convert-to-deal flow.
    useEffect(() => {
        if (!open) return
        methods.setValue("accountId", prefill?.accountId !== undefined ? (prefill.accountId ?? null) : defaultAccountId)
        if (defaultPipeline) {
            methods.setValue("pipelineId", defaultPipeline.id)
        }
        if (defaultStage) {
            methods.setValue("stageId", defaultStage)
        } else if (defaultStageId) {
            methods.setValue("stageId", defaultStageId)
        }
        // Seed prefill fields (convert-to-deal flow)
        if (prefill) {
            if (prefill.name) methods.setValue("name", prefill.name)
            if (prefill.contactName) methods.setValue("contactName", prefill.contactName)
            if (prefill.contactEmail) methods.setValue("contactEmail", prefill.contactEmail)
            if (prefill.amount) methods.setValue("amount", prefill.amount)
            if (prefill.source) methods.setValue("source", prefill.source)
        }
    }, [open, defaultAccountId, defaultStage, defaultStageId, defaultPipeline, prefill, methods])

    const onSubmit = async (data: FieldValues) => {
        const pipelineId: string = data.pipelineId || defaultPipeline?.id || ""
        const stageId: string = data.stageId || defaultStageId || ""

        if (!pipelineId || !stageId) {
            toast.error("Please select a pipeline and stage")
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
            const deal = await createDeal({
                name: data.name,
                pipeline_id: pipelineId,
                stage_id: stageId,
                amount_cents: data.amount ? Math.round(parseFloat(data.amount) * 100) : undefined,
                priority: data.priority || undefined,
                source: data.source || undefined,
                account_id: data.accountId || undefined,
                contact_name: data.contactName || undefined,
                contact_email: data.contactEmail || undefined,
                // Backend expects a calendar date (YYYY-MM-DD). The picker holds a JS Date;
                // format in local time so the user's chosen day isn't shifted by the UTC offset.
                close_date: data.closedDate ? format(new Date(data.closedDate), "yyyy-MM-dd") : undefined,
                win_probability: data.probability ? parseFloat(data.probability) : undefined,
                ...(Object.keys(customFields).length > 0 ? { custom_fields: customFields } : {}),
            })

            // Attach tags
            const selectedTags: string[] = data.tags ?? []
            await Promise.allSettled(
                selectedTags.map((name) => tagRecord("deal", deal.id, { name }))
            )

            toast.success("Deal created successfully")
            handleClose()
            onSuccess?.(deal.id)
            window.dispatchEvent(new Event("data-refresh"))
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Failed to create deal")
        } finally {
            setSubmitting(false)
        }
    }

    const handleClose = () => {
        setOpen(false)
        methods.reset({
            name: "",
            contactName: "",
            contactEmail: "",
            amount: "",
            pipelineId: defaultPipeline?.id ?? "",
            stageId: defaultPipeline?.statuses[0]?.id ?? "",
            probability: "",
            closedDate: "",
            priority: "",
            source: "",
            accountId: defaultAccountId,
            tags: [],
        })
        setImagePreview(null)
        setDynamicFields([])
    }

    if (!canCreate) return null

    if (children) {
        // Controlled trigger mode (e.g. account detail CTA)
        return (
            <ReuseableModal
                isOpen={open}
                onOpenChange={(isOpen) => { if (isOpen) setOpen(true); else handleClose() }}
                trigger={<span onClick={() => setOpen(true)}>{children}</span>}
                maxWidth="1200px"
                className="w-[90vw]"
                title="Add New Deal"
                description="Fill in the form to add a new deal to your pipeline."
                showHeader={false}
            >
                <FormProvider {...methods}>
                    <form onSubmit={methods.handleSubmit(onSubmit)}>
                        <AddDealModalContent
                            onClose={handleClose}
                            imagePreview={imagePreview}
                            setImagePreview={setImagePreview}
                            dynamicFields={dynamicFields}
                            setDynamicFields={setDynamicFields}
                            pipelines={pipelines}
                            submitting={submitting}
                            lockedAccountId={defaultAccountId ?? undefined}
                        />
                    </form>
                </FormProvider>
            </ReuseableModal>
        )
    }

    return (
        <div className="flex items-center bg-white dark:bg-[#1c1c1b] text-foreground dark:text-white rounded-lg border border-border dark:border-white/10 overflow-hidden shadow-sm shadow-black/5 dark:shadow-black/20 group transition-all">
            <ReuseableModal
                isOpen={open}
                onOpenChange={(isOpen) => { if (isOpen) setOpen(true); else handleClose() }}
                trigger={
                    <button className={`flex items-center gap-2 px-5 py-2.5 hover:bg-muted dark:hover:bg-white/5 transition-all font-semibold text-sm cursor-pointer ${showDropdown ? "border-r border-border dark:border-white/10" : ""}`}>
                        <Plus width={16} height={16} color="currentColor" />
                        {label}
                    </button>
                }
                maxWidth="1200px"
                className="w-[90vw]"
                title="Add New Deal"
                description="Fill in the form to add a new deal to your pipeline."
                showHeader={false}
            >
                <FormProvider {...methods}>
                    <form onSubmit={methods.handleSubmit(onSubmit)}>
                        <AddDealModalContent
                            onClose={handleClose}
                            imagePreview={imagePreview}
                            setImagePreview={setImagePreview}
                            dynamicFields={dynamicFields}
                            setDynamicFields={setDynamicFields}
                            pipelines={pipelines}
                            submitting={submitting}
                            lockedAccountId={defaultAccountId ?? undefined}
                        />
                    </form>
                </FormProvider>
            </ReuseableModal>

            {showDropdown && (
                <div className="px-3 py-2.5 hover:bg-muted dark:hover:bg-white/5 transition-all">
                    <DropdownSVGComponent width={18} height={18} color="currentColor" className="opacity-60 group-hover:opacity-100 transition-opacity" />
                </div>
            )}
        </div>
    )
}
