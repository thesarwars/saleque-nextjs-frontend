"use client"

import React from "react"
import { X } from "lucide-react"
import { useFormContext } from "react-hook-form"
import ReuseableShadcnInput from "@/components/shared/Form/ReuseableShadcnInput"
import ReuseableShadcnSelect from "@/components/shared/Form/ReuseableShadcnSelect"
import ReuseableShadcnTextarea from "@/components/shared/Form/ReuseableShadcnTextarea"
import ReuseableShadcnSwitch from "@/components/shared/Form/ReuseableShadcnSwitch"
import ReuseableShadcnDatePicker from "@/components/shared/Form/ReuseableShadcnDatePicker"
import { statusOptions, sourceOptions, TCustomField } from "./AddLeadDemoData"
import { AddLeadCustomFields } from "./AddLeadCustomFields"
import { AccountPicker } from "@/components/shared/Form/AccountPicker"
import { LeadTagsInput } from "./LeadTagsInput"

type TAddLeadFormProps = {
    dynamicFields: TCustomField[];
    setDynamicFields: React.Dispatch<React.SetStateAction<TCustomField[]>>;
}

export const AddLeadForm = ({
    dynamicFields,
    setDynamicFields
}: TAddLeadFormProps) => {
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
                    name="firstName"
                    label="First Name *"
                    placeholder="John"
                    type="text"
                />
                <ReuseableShadcnInput
                    name="middleName"
                    label="Middle Name"
                    placeholder="M."
                    type="text"
                />
                <ReuseableShadcnInput
                    name="lastName"
                    label="Last Name *"
                    placeholder="Doe"
                    type="text"
                />
                <ReuseableShadcnInput
                    name="email"
                    label="Email *" 
                    placeholder="john@example.com" 
                    type="email"
                />
                <ReuseableShadcnInput
                    name="phone"
                    label="Phone"
                    placeholder="+1 555 000 0000"
                    type="text"
                />
                <ReuseableShadcnInput
                    name="linkedinUrl"
                    label="LinkedIn URL"
                    placeholder="https://linkedin.com/in/username"
                    type="text"
                />
                <ReuseableShadcnInput 
                    name="company" 
                    label="Company *" 
                    placeholder="ABC Corp" 
                    type="text"
                />
                <ReuseableShadcnInput 
                    name="position" 
                    label="Position" 
                    placeholder="CEO, Sales etc." 
                    type="text"
                />
                <ReuseableShadcnInput 
                    name="dealPotential" 
                    label="Deal Potential ($)" 
                    placeholder="50000" 
                    type="number"
                />
            </div>

            {/* Right Column */}
            <div className="space-y-6">
                <ReuseableShadcnSelect 
                    name="status" 
                    label="Status *" 
                    placeholder="Select Status" 
                    options={statusOptions}
                />
                <ReuseableShadcnSelect 
                    name="source" 
                    label="Source *" 
                    placeholder="Select Source" 
                    options={sourceOptions}
                />
                
                <AccountPicker name="accountId" label="Account" />

                <LeadTagsInput />

                <ReuseableShadcnTextarea 
                    name="notes" 
                    label="Notes" 
                    placeholder="Additional notes about this lead..." 
                    rows={5}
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

                <AddLeadCustomFields 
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
