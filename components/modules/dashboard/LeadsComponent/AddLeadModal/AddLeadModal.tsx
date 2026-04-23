"use client"

import  { useState } from "react"
import { FormProvider, useForm, FieldValues } from "react-hook-form"

import Plus from "@/public/assets/saleque-icons/Plus"
import DropdownSVGComponent from "@/public/assets/saleque-icons/Dropdown"
import ReuseableModal from "@/components/shared/CommonPageComponent/ReuseableModal"

import { TCustomField } from "@/components/modules/dashboard/LeadsComponent/AddLeadModal/AddLeadDemoData"
import { AddLeadModalContent } from "./AddLeadModalContent"

export const AddLeadModal = () => {
    const [open, setOpen] = useState(false)
    const [imagePreview, setImagePreview] = useState<string | null>(null)
    const [dynamicFields, setDynamicFields] = useState<TCustomField[]>([])

    const methods = useForm({
        defaultValues: {
            name: "",
            email: "",
            phone: "",
            company: "",
            position: "",
            dealPotential: "",
            status: "",
            source: "",
            tags: [],
            notes: "",
        }
    })

    const onSubmit = (data: FieldValues) => {
        const formData = new FormData()
        Object.keys(data).forEach(key => {
            if (key === 'tags' && Array.isArray(data[key])) {
                formData.append(key, JSON.stringify(data[key]))
            } else {
                formData.append(key, data[key])
            }
        })
        
        // Add dynamic fields
        dynamicFields.forEach(field => {
            formData.append(`custom_${field.id}`, data[`custom_${field.id}`])
        })

        if (imagePreview) {
            // In a real app, you'd append the actual File object
            formData.append("profileImage", "image_data_here")
        }

        console.log("Lead FormData ready to submit:", Object.fromEntries(formData.entries()))
        
        setOpen(false)
        methods.reset()
        setImagePreview(null)
        setDynamicFields([])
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
                    />
                </form>
            </FormProvider>
        </ReuseableModal>
    )
}
