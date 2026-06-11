"use client"

import React from "react"
import { AddAccountHeader } from "./AddAccountHeader"
import { AddAccountForm } from "./AddAccountForm"
import { Button } from "@/components/ui/button"
import { TCustomField } from "./AddAccountDemoData"
import User from "@/public/assets/saleque-icons/User"

type TAddAccountModalContentProps = {
    onClose: () => void;
    imagePreview: string | null;
    setImagePreview: (value: string | null) => void;
    dynamicFields: TCustomField[];
    setDynamicFields: React.Dispatch<React.SetStateAction<TCustomField[]>>;
    submitting?: boolean;
}

export const AddAccountModalContent = ({
    onClose,
    imagePreview,
    setImagePreview,
    dynamicFields,
    setDynamicFields,
    submitting = false,
}: TAddAccountModalContentProps) => {
    return (
        <div className="flex flex-col h-full max-h-[90vh]">
            {/* Header section with Icon and Close */}
            <div className="flex items-center justify-between p-7 border-b border-border/50 dark:border-white/5 bg-white dark:bg-[#171716]">
                <div className="flex items-center gap-4">
                    <div className="p-2.5 bg-[#f9fafb] dark:bg-[#10100f] rounded-lg border border-border/50 dark:border-white/5 flex items-center justify-center">
                         <User className="w-6 h-6 text-foreground dark:text-white" />
                    </div>
                    <div>
                        <h2 className="text-2xl font-bold text-foreground dark:text-white leading-tight">Add New Account</h2>
                        <p className="text-sm text-muted-foreground mt-1">Create a new account profile. Our AI will help enrich company data automatically.</p>
                    </div>
                </div>
            </div>

            {/* Scrollable content area */}
            <div className="flex-1 overflow-y-auto p-7 pt-5 space-y-8">
                <AddAccountHeader 
                    imagePreview={imagePreview}
                    setImagePreview={setImagePreview}
                />
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6 relative">
                    {/* Vertical Divider Border */}
                    <div className="hidden md:block absolute left-1/2 top-4 bottom-4 w-px bg-border/50 dark:border-white/5 -translate-x-1/2" />
                    
                    <AddAccountForm 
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
                    {submitting ? "Creating..." : "Create Account"}
                </Button>
            </div>
        </div>
    )
}
