"use client"

import { useState } from "react"
import { FormProvider, useForm, FieldValues } from "react-hook-form"
import { toast } from "sonner"

import Plus from "@/public/assets/saleque-icons/Plus"
import DropdownSVGComponent from "@/public/assets/saleque-icons/Dropdown"
import ReuseableModal from "@/components/shared/CommonPageComponent/ReuseableModal"

import { TCustomField } from "@/components/modules/dashboard/LeadsComponent/AddLeadModal/AddLeadDemoData"
import { AddLeadModalContent } from "./AddLeadModalContent"
import { createLead } from "@/lib/lead/api"
import { getActiveWorkspaceId } from "@/lib/auth/userProfile"

interface AddLeadModalProps {
  onSuccess?: () => void;
}

export const AddLeadModal = ({ onSuccess }: AddLeadModalProps) => {
    const [open, setOpen] = useState(false)
    const [submitting, setSubmitting] = useState(false)
    const [imagePreview, setImagePreview] = useState<string | null>(null)
    const [dynamicFields, setDynamicFields] = useState<TCustomField[]>([])

    const methods = useForm({
        defaultValues: {
            name: "",
            email: "",
            phone: "",
            linkedinUrl: "",
            company: "",
            position: "",
            dealPotential: "",
            status: "",
            source: "",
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
        setSubmitting(true)
        try {
            await createLead({
                full_name: data.name,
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
            })
            toast.success("Lead created successfully")
            handleClose()
            onSuccess?.()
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

    return (
        <ReuseableModal
            isOpen={open}
            onOpenChange={(isOpen) => { if (isOpen) setOpen(true); else handleClose() }}
            trigger={
                <div className="flex items-center bg-white dark:bg-[#1c1c1b] text-foreground dark:text-white rounded-lg border border-border dark:border-white/10 overflow-hidden shadow-sm shadow-black/5 dark:shadow-black/20 group transition-all cursor-pointer">
                    <button className="flex items-center gap-2 px-5 py-2.5 hover:bg-muted dark:hover:bg-white/5 transition-all font-semibold text-sm border-r border-border dark:border-white/10">
                        <Plus width={16} height={16} color="currentColor" />
                        Add Lead
                    </button>
                    <div className="px-3 py-2.5 hover:bg-muted dark:hover:bg-white/5 transition-all">
                        <DropdownSVGComponent width={18} height={18} color="currentColor" className="opacity-60 group-hover:opacity-100 transition-opacity" />
                    </div>
                </div>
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
    )
}
