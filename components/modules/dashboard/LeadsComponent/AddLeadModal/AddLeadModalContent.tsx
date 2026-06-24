"use client"

import React from "react"
import { AddLeadHeader } from "@/components/modules/dashboard/LeadsComponent/AddLeadModal/AddLeadHeader"
import { AddLeadForm } from "@/components/modules/dashboard/LeadsComponent/AddLeadModal/AddLeadForm"
import { Button } from "@/components/ui/button"
import { TCustomField } from "@/components/modules/dashboard/LeadsComponent/AddLeadModal/AddLeadDemoData"
import LeadChart from "@/public/assets/saleque-icons/LeadChart"

type TAddLeadModalContentProps = {
    onClose: () => void;
    imagePreview: string | null;
    setImagePreview: (value: string | null) => void;
    dynamicFields: TCustomField[];
    setDynamicFields: React.Dispatch<React.SetStateAction<TCustomField[]>>;
    submitting?: boolean;
}

export const AddLeadModalContent = ({
    onClose,
    imagePreview,
    setImagePreview,
    dynamicFields,
    setDynamicFields,
    submitting = false,
}: TAddLeadModalContentProps) => {
    return (
        <div className="flex flex-col h-full max-h-[90vh]">
            {/* Header section with Icon and Close */}
            <div className="flex items-center justify-between p-7 border-b border-border/50 dark:border-white/5 bg-white dark:bg-[#171716]">
                <div className="flex items-center gap-4">
                    <div className="p-2.5 bg-[#f9fafb] dark:bg-[#10100f] rounded-lg border border-border/50 dark:border-white/5 flex items-center justify-center">
                         <LeadChart className="w-6 h-6 text-foreground dark:text-white" />
                    </div>
                    <div>
                        <h2 className="text-2xl font-bold text-foreground dark:text-white leading-tight">Add New Lead</h2>
                        <p className="text-sm text-muted-foreground mt-1">Add a new lead to your pipeline. Use natural language or fill out the form manually.</p>
                    </div>
                </div>
                {/* redundant close X icon removed here, as DialogContent has its own or we only need one */}
            </div>

            {/* Scrollable content area */}
            <div className="flex-1 overflow-y-auto p-7 pt-5 space-y-8">
                <AddLeadHeader 
                    imagePreview={imagePreview}
                    setImagePreview={setImagePreview}
                />
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6 relative">
                    {/* Vertical Divider Border */}
                    <div className="hidden md:block absolute left-1/2 top-4 bottom-4 w-px bg-border/50 dark:border-white/5 -translate-x-1/2" />
                    
                    <AddLeadForm 
                        dynamicFields={dynamicFields}
                        setDynamicFields={setDynamicFields}
                    />
                </div>
            </div>

            {/* Sticky footer */}
            <div className="p-7 border-t border-border/50 dark:border-white/5 flex justify-end gap-3 bg-white dark:bg-[#171716]">
                <Button 
                    variant="outline" 
                    type="button" 
                    onClick={onClose}
                    className="px-10 h-11 bg-transparent border-neutral-200 dark:border-white/10 hover:bg-muted dark:hover:bg-white/5 text-foreground dark:text-white rounded-lg"
                >
                    Cancel
                </Button>
                <Button
                    type="submit"
                    disabled={submitting}
                    className="px-10 h-11 bg-neutral-900 dark:bg-white/10 hover:bg-neutral-800 dark:hover:bg-white/15 text-white font-semibold rounded-lg"
                >
                    {submitting ? "Creating..." : "Create Lead"}
                </Button>
            </div>
        </div>
    )
}
