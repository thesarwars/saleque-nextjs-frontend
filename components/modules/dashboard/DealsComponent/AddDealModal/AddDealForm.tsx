"use client"

import React from "react"
import { X } from "lucide-react"
import { useFormContext } from "react-hook-form"
import ReuseableShadcnInput from "@/components/shared/Form/ReuseableShadcnInput"
import ReuseableShadcnSelect from "@/components/shared/Form/ReuseableShadcnSelect"
import ReuseableShadcnTextarea from "@/components/shared/Form/ReuseableShadcnTextarea"
import ReuseableShadcnSwitch from "@/components/shared/Form/ReuseableShadcnSwitch"
import ReuseableShadcnDatePicker from "@/components/shared/Form/ReuseableShadcnDatePicker"
import { stageOptions, priorityOptions, leadSourceOptions, TCustomField } from "./AddDealsData"
import { AddDealCustomFields } from "./AddDealCustomFields"
import { DealTagsInput } from "./DealTagsInput"

type TAddDealFormProps = {
    dynamicFields: TCustomField[];
    setDynamicFields: React.Dispatch<React.SetStateAction<TCustomField[]>>;
}

export const AddDealForm = ({
    dynamicFields,
    setDynamicFields
}: TAddDealFormProps) => {
    const { unregister } = useFormContext()

    const removeField = (fieldId: string) => {
        unregister(`custom_${fieldId}`)
        setDynamicFields(prev => prev.filter(f => f.id !== fieldId))
    }

    return (
        <>
            {/* Left Column */}
            <div className="space-y-6">
                <ReuseableShadcnInput 
                    name="name" 
                    label="Deal Name *" 
                    placeholder="E.g. Enterprise License" 
                    type="text"
                />
                <ReuseableShadcnInput 
                    name="company" 
                    label="Company *" 
                    placeholder="ABC Corp" 
                    type="text"
                />
                <ReuseableShadcnInput 
                    name="primaryContact" 
                    label="Primary Contact Name *" 
                    placeholder="John Doe" 
                    type="text"
                />
                <ReuseableShadcnInput 
                    name="contactEmail" 
                    label="Contact Email *" 
                    placeholder="john@example.com" 
                    type="email"
                />
                <ReuseableShadcnInput 
                    name="amount" 
                    label="Deal Amount ($) *" 
                    placeholder="50000" 
                    type="number"
                />
                <ReuseableShadcnSelect 
                    name="stage" 
                    label="Stage *" 
                    placeholder="Select Stage" 
                    options={stageOptions}
                />
                <ReuseableShadcnInput 
                    name="probability" 
                    label="Win Probability (%)" 
                    placeholder="50" 
                    type="number"
                />
            </div>

            {/* Right Column */}
            <div className="space-y-6">
                <ReuseableShadcnInput 
                    name="owner" 
                    label="Deal Owner *" 
                    placeholder="Select Owner" 
                    type="text"
                />
                <ReuseableShadcnDatePicker 
                    name="closedDate" 
                    label="Expected Closed Date *" 
                    placeholder="Select Date"
                />
                <ReuseableShadcnSelect 
                    name="priority" 
                    label="Priority *" 
                    placeholder="Select Priority" 
                    options={priorityOptions}
                />
                <ReuseableShadcnSelect 
                    name="source" 
                    label="Lead source *" 
                    placeholder="Select Source" 
                    options={leadSourceOptions}
                />
                
                <DealTagsInput />

                <ReuseableShadcnTextarea 
                    name="notes" 
                    label="Deal Notes" 
                    placeholder="Provide additional details about this deal..." 
                    rows={4}
                />

                {/* Dynamic Fields Section */}
                <div className="space-y-4 pt-2">
                    {dynamicFields.map((field) => (
                        <div 
                            key={field.id} 
                            className="relative group animate-in fade-in slide-in-from-top-1 duration-300"
                        >
                            {renderDynamicField(field)}
                            {/* Remove button */}
                            <button
                                type="button"
                                onClick={() => removeField(field.id)}
                                title={`Remove ${field.name}`}
                                className="absolute top-0 right-0 p-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-red-500 hover:bg-red-500/10"
                            >
                                <X className="w-3.5 h-3.5" />
                            </button>
                        </div>
                    ))}
                </div>

                <AddDealCustomFields 
                    dynamicFields={dynamicFields}
                    setDynamicFields={setDynamicFields}
                />
            </div>
        </>
    )
}

const renderDynamicField = (field: TCustomField) => {
    const fieldName = `custom_${field.id}`
    const label = field.isRequired ? `${field.name} *` : field.name

    switch (field.type) {
        case "text":
            return <ReuseableShadcnInput name={fieldName} label={label} placeholder={`Enter ${field.name}`} type="text" />
        case "number":
            return <ReuseableShadcnInput name={fieldName} label={label} placeholder={`0`} type="number" />
        case "date":
            return <ReuseableShadcnDatePicker name={fieldName} label={label} placeholder={`Select ${field.name}`} />
        case "boolean":
            return <ReuseableShadcnSwitch name={fieldName} label={label} />
        case "select":
            return <ReuseableShadcnSelect name={fieldName} label={label} placeholder={`Select ${field.name}`} options={field.options || []} />
        default:
            return null
    }
}
