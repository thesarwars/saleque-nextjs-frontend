"use client"

import React, { useState, useEffect } from "react"
import { FormProvider, useForm, FieldValues } from "react-hook-form"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import Plus from "@/public/assets/saleque-icons/Plus"
import DropdownSVGComponent from "@/public/assets/saleque-icons/Dropdown"

import { TCustomField } from "./AddDealsData"
import { AddDealModalContent } from "./AddDealModalContent"

interface AddDealModalProps {
    children?: React.ReactNode;
    defaultStage?: string;
}

export const AddDealModal = ({ children, defaultStage }: AddDealModalProps) => {
    const [open, setOpen] = useState(false)
    const [imagePreview, setImagePreview] = useState<string | null>(null)
    const [dynamicFields, setDynamicFields] = useState<TCustomField[]>([])

    const methods = useForm({
        defaultValues: {
            name: "",
            company: "",
            primaryContact: "",
            contactEmail: "",
            amount: "",
            stage: defaultStage || "Discovery",
            probability: "25 %",
            owner: "",
            closedDate: "",
            priority: "",
            source: "",
            tags: [],
            notes: "",
        }
    })

    // Reset form with defaultStage when it changes or modal opens
    useEffect(() => {
        if (open && defaultStage) {
            methods.setValue("stage", defaultStage);
        }
    }, [open, defaultStage, methods]);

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
            formData.append("dealImage", "image_data_here")
        }

        console.log("Deal FormData ready to submit:", Object.fromEntries(formData.entries()))
        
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
        <Dialog open={open} onOpenChange={(isOpen) => { if (isOpen) setOpen(true); else handleClose() }}>
            <DialogTrigger asChild>
                {children ? children : (
                    <div className="flex items-center bg-white dark:bg-[#1c1c1b] text-foreground dark:text-white rounded-lg border border-border dark:border-white/10 overflow-hidden shadow-sm shadow-black/5 dark:shadow-black/20 group transition-all cursor-pointer">
                        <button className="flex items-center gap-2 px-5 py-2.5 hover:bg-muted dark:hover:bg-white/5 transition-all font-semibold text-sm border-r border-border dark:border-white/10">
                            <Plus width={16} height={16} color="currentColor" />
                            Add Deal
                        </button>
                        <div className="px-3 py-2.5 hover:bg-muted dark:hover:bg-white/5 transition-all">
                            <DropdownSVGComponent width={18} height={18} color="currentColor" className="opacity-60 group-hover:opacity-100 transition-opacity" />
                        </div>
                    </div>
                )}
            </DialogTrigger>
            <DialogContent
                overlayClassName="bg-black/40 backdrop-blur-sm"
                className="w-[90vw] max-w-[1200px] p-0 overflow-hidden bg-white dark:bg-[#171716] border-neutral-200 dark:border-white/5"
            >
                <DialogTitle className="sr-only">Add New Deal</DialogTitle>
                <DialogDescription className="sr-only">Fill in the form to add a new deal to your pipeline.</DialogDescription>
                <FormProvider {...methods}>
                    <form onSubmit={methods.handleSubmit(onSubmit)}>
                        <AddDealModalContent
                            onClose={handleClose}
                            imagePreview={imagePreview}
                            setImagePreview={setImagePreview}
                            dynamicFields={dynamicFields}
                            setDynamicFields={setDynamicFields}
                        />
                    </form>
                </FormProvider>
            </DialogContent>
        </Dialog>
    )
}
