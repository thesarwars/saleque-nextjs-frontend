"use client"

import React from "react"
import { Plus } from "lucide-react"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { customFieldsDemoData, TCustomField } from "./AddDealsData"

type TAddDealCustomFieldsProps = {
    dynamicFields: TCustomField[];
    setDynamicFields: React.Dispatch<React.SetStateAction<TCustomField[]>>;
}

export const AddDealCustomFields = ({
    dynamicFields,
    setDynamicFields
}: TAddDealCustomFieldsProps) => {
    const handleAddField = (field: TCustomField) => {
        // Only add if not already present
        if (!dynamicFields.some(f => f.id === field.id)) {
            setDynamicFields(prev => [...prev, field])
        }
    }

    // Filter out fields that are already added
    const availableFields = customFieldsDemoData.filter(
        field => !dynamicFields.some(df => df.id === field.id)
    )

    return (
        <div className="pt-2">
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button 
                        variant="outline" 
                        size="sm"
                        className="gap-2 h-9 border-border/50 dark:border-white/10 hover:bg-muted dark:hover:bg-white/5 text-xs font-semibold"
                    >
                        <Plus className="w-4 h-4" />
                        Add More Fields
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-56 dark:bg-[#1a1a19] dark:border-white/5 shadow-xl">
                    {availableFields.length === 0 ? (
                        <div className="p-2 text-xs text-muted-foreground text-center">No more fields available</div>
                    ) : (
                        availableFields.map((field) => (
                            <DropdownMenuItem 
                                key={field.id}
                                onClick={() => handleAddField(field)}
                                className="text-xs cursor-pointer focus:bg-muted dark:focus:bg-white/5"
                            >
                                {field.name}
                                <span className="ml-auto text-[10px] opacity-50 uppercase">{field.type}</span>
                            </DropdownMenuItem>
                        ))
                    )}
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
    )
}
