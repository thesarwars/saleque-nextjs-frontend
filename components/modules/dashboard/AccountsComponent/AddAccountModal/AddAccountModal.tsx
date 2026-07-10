"use client"

import React, { useState } from "react"
import { FormProvider, useForm, FieldValues } from "react-hook-form"
import { toast } from "sonner"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import Plus from "@/public/assets/saleque-icons/Plus"

import { TCustomField } from "./AddAccountDemoData"
import { AddAccountModalContent } from "./AddAccountModalContent"
import { createAccount } from "@/lib/account/api"
import { tagRecord } from "@/lib/tag/api"
import { getActiveWorkspaceId } from "@/lib/auth/userProfile"
import { usePermission } from "@/lib/permissions/usePermission"

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

interface AddAccountModalProps {
    /** Controlled trigger content (e.g. topbar quick-add launcher); omit to use the default button UI. */
    children?: React.ReactNode;
    onSuccess?: () => void;
    /** Fully-controlled open state (optional — omit to let the modal self-manage) */
    controlledOpen?: boolean;
    onControlledOpenChange?: (open: boolean) => void;
}

export const AddAccountModal = ({ children, onSuccess, controlledOpen, onControlledOpenChange }: AddAccountModalProps) => {
    const canCreate = usePermission("create:account")
    const [internalOpen, setInternalOpen] = useState(false)
    const open = controlledOpen !== undefined ? controlledOpen : internalOpen
    const setOpen = (val: boolean) => {
        if (controlledOpen !== undefined) {
            onControlledOpenChange?.(val)
        } else {
            setInternalOpen(val)
        }
    }
    const [submitting, setSubmitting] = useState(false)
    const [imagePreview, setImagePreview] = useState<string | null>(null)
    const [dynamicFields, setDynamicFields] = useState<TCustomField[]>([])

    const methods = useForm({
        defaultValues: {
            name: "",
            industry: "",
            website: "",
            phone: "",
            email: "",
            employees: "",
            address: "",
            revenue: "",
            region: "",
            status: "",
            marketSegments: [],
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
            const account = await createAccount({
                name: data.name,
                industry: data.industry || undefined,
                website: data.website || undefined,
                phone: data.phone || undefined,
                email: data.email || undefined,
                size_employees: data.employees ? parseInt(data.employees, 10) : undefined,
                address: data.address || undefined,
                revenue_cents: data.revenue
                    ? Math.round(parseFloat(String(data.revenue).replace(/[^0-9.]/g, "")) * 100)
                    : undefined,
                region: data.region || undefined,
                status: data.status || "Seed",
                ...(Object.keys(customFields).length > 0 ? { custom_fields: customFields } : {}),
            })
            // Market segments are saved as tags alongside regular tags
            const selectedTags: string[] = [...(data.tags ?? []), ...(data.marketSegments ?? [])]
            await Promise.allSettled(
                selectedTags.map((name) => tagRecord("account", account.id, { name }))
            )
            toast.success("Account created successfully")
            handleClose()
            onSuccess?.()
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Failed to create account")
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

    // Requires create permission to add accounts.
    // null = still loading — keep visible; false = loaded and denied — hide.
    if (canCreate === false) return null

    return (
        <Dialog open={open} onOpenChange={(isOpen) => { if (isOpen) setOpen(true); else handleClose() }}>
            <DialogTrigger asChild>
                {children ? children : (
                    <div className="flex items-center bg-white dark:bg-[#1c1c1b] text-foreground dark:text-white rounded-lg border border-border dark:border-white/10 overflow-hidden shadow-sm shadow-black/5 dark:shadow-black/20 group transition-all cursor-pointer">
                        <button className="flex items-center gap-2 px-5 py-2.5 hover:bg-muted dark:hover:bg-white/5 transition-all font-semibold text-sm">
                            <Plus width={16} height={16} color="currentColor" />
                            Add Account
                        </button>
                    </div>
                )}
            </DialogTrigger>
            <DialogContent
                overlayClassName="bg-black/40 backdrop-blur-sm"
                className="w-[90vw] max-w-[1200px] p-0 overflow-hidden bg-white dark:bg-[#171716] border-neutral-200 dark:border-white/5"
            >
                <DialogTitle className="sr-only">Add New Account</DialogTitle>
                <DialogDescription className="sr-only">Fill in the details to create a new account profile.</DialogDescription>
                <FormProvider {...methods}>
                    <form onSubmit={methods.handleSubmit(onSubmit)} className="min-w-0">
                        <AddAccountModalContent
                            onClose={handleClose}
                            imagePreview={imagePreview}
                            setImagePreview={setImagePreview}
                            dynamicFields={dynamicFields}
                            setDynamicFields={setDynamicFields}
                            submitting={submitting}
                        />
                    </form>
                </FormProvider>
            </DialogContent>
        </Dialog>
    )
}
