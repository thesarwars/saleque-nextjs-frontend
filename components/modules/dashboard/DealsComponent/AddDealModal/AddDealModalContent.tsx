"use client"

import React from "react"
import { AddDealHeader } from "./AddDealHeader"
import { AddDealForm } from "./AddDealForm"
import { Button } from "@/components/ui/button"
import { TCustomField } from "./AddDealsData"
import DealsIcon from "@/public/assets/saleque-icons/Deals"
import type { Pipeline } from "@/lib/pipeline/types"

type TAddDealModalContentProps = {
    onClose: () => void;
    imagePreview: string | null;
    setImagePreview: (value: string | null) => void;
    dynamicFields: TCustomField[];
    setDynamicFields: React.Dispatch<React.SetStateAction<TCustomField[]>>;
    pipelines?: Pipeline[];
    submitting?: boolean;
    lockedAccountId?: string;
}

export const AddDealModalContent = ({
    onClose,
    imagePreview,
    setImagePreview,
    dynamicFields,
    setDynamicFields,
    pipelines = [],
    submitting = false,
    lockedAccountId,
}: TAddDealModalContentProps) => {
    return (
        <div className="flex flex-col h-full max-h-[90vh]">
            {/* Header section with Icon and Close */}
            <div className="flex items-center justify-between p-7 border-b border-border/50 dark:border-white/5 bg-white dark:bg-[#171716]">
                <div className="flex items-center gap-4">
                    <div className="p-2.5 bg-[#f9fafb] dark:bg-[#10100f] rounded-lg border border-border/50 dark:border-white/5 flex items-center justify-center">
                         <DealsIcon className="w-6 h-6 text-foreground dark:text-white" />
                    </div>
                    <div>
                        <h2 className="text-2xl font-bold text-foreground dark:text-white leading-tight">Add New Deal</h2>
                        <p className="text-sm text-muted-foreground mt-1">Create a new deal opportunity. Our AI will help estimate deal value and probability.</p>
                    </div>
                </div>
            </div>

            {/* Scrollable content area */}
            <div className="flex-1 overflow-y-auto p-7 pt-5 space-y-8">
                <AddDealHeader
                    imagePreview={imagePreview}
                    setImagePreview={setImagePreview}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6 relative">
                    {/* Vertical Divider Border */}
                    <div className="hidden md:block absolute left-1/2 top-4 bottom-4 w-px bg-border/50 dark:border-white/5 -translate-x-1/2" />

                    <AddDealForm
                        dynamicFields={dynamicFields}
                        setDynamicFields={setDynamicFields}
                        pipelines={pipelines}
                        lockedAccountId={lockedAccountId}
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
                    {submitting ? "Creating..." : "Create Deal"}
                </Button>
            </div>
        </div>
    )
}
