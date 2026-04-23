"use client"

import React from "react"
import { X } from "lucide-react"
import { useFormContext } from "react-hook-form"
import ReuseableShadcnInput from "@/components/shared/Form/ReuseableShadcnInput"
import ReuseableShadcnSelect from "@/components/shared/Form/ReuseableShadcnSelect"
import ReuseableShadcnTextarea from "@/components/shared/Form/ReuseableShadcnTextarea"
import ReuseableShadcnSwitch from "@/components/shared/Form/ReuseableShadcnSwitch"
import ReuseableShadcnDatePicker from "@/components/shared/Form/ReuseableShadcnDatePicker"
import { 
    industryOptions, 
    regionOptions, 
    statusOptions, 
    marketSegmentOptions, 
    accountTagOptions, 
    TCustomField 
} from "./AddAccountDemoData"
import { AddAccountCustomFields } from "./AddAccountCustomFields"
import { AccountTagsInput } from "./AccountTagsInput"

type TAddAccountFormProps = {
    dynamicFields: TCustomField[];
    setDynamicFields: React.Dispatch<React.SetStateAction<TCustomField[]>>;
}

export const AddAccountForm = React.memo(({
    dynamicFields,
    setDynamicFields
}: TAddAccountFormProps) => {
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
                    label="Company Name *" 
                    placeholder="Enter Company Name" 
                    type="text"
                />
                <ReuseableShadcnSelect 
                    name="industry" 
                    label="Industry *" 
                    placeholder="Select Industry" 
                    options={industryOptions}
                />
                <ReuseableShadcnInput 
                    name="website" 
                    label="Website" 
                    placeholder="Enter Website" 
                    type="text"
                />
                <ReuseableShadcnInput 
                    name="phone" 
                    label="Phone" 
                    placeholder="Enter Phone Number" 
                    type="text"
                />
                <ReuseableShadcnInput 
                    name="email" 
                    label="Email" 
                    placeholder="Enter Email" 
                    type="email"
                />
                <ReuseableShadcnInput 
                    name="employees" 
                    label="Number of Employees" 
                    placeholder="250" 
                    type="number"
                />
                <ReuseableShadcnInput 
                    name="address" 
                    label="Address" 
                    placeholder="Enter Address" 
                    type="text"
                />
            </div>

            {/* Right Column */}
            <div className="space-y-6">
                <ReuseableShadcnInput 
                    name="revenue" 
                    label="Annual Revenue" 
                    placeholder="Enter Annual Revenue" 
                    type="text"
                />
                <div className="grid grid-cols-2 gap-4">
                    <ReuseableShadcnSelect 
                        name="region" 
                        label="Region" 
                        placeholder="Select Region" 
                        options={regionOptions}
                    />
                    <ReuseableShadcnSelect 
                        name="status" 
                        label="Status" 
                        placeholder="Select Status" 
                        options={statusOptions}
                    />
                </div>
                
                <AccountTagsInput 
                    name="marketSegments" 
                    label="Market Segments" 
                    placeholder="Add a segment..." 
                    suggestions={marketSegmentOptions}
                />

                <AccountTagsInput 
                    name="tags" 
                    label="Tags" 
                    placeholder="Add a tag..." 
                    suggestions={accountTagOptions}
                />

                <ReuseableShadcnTextarea 
                    name="notes" 
                    label="Notes" 
                    placeholder="Additional notes about this Account..." 
                    rows={5}
                />

                {/* Dynamic Fields Section */}
                <div className="space-y-4 pt-2">
                    {dynamicFields.map((field) => (
                        <div 
                            key={field.id} 
                            className="relative group animate-in fade-in slide-in-from-top-1 duration-300"
                        >
                            <DynamicFieldRenderer field={field} />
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

                <AddAccountCustomFields 
                    dynamicFields={dynamicFields}
                    setDynamicFields={setDynamicFields}
                />
            </div>
        </>
    )
})

AddAccountForm.displayName = "AddAccountForm"

const DynamicFieldRenderer = React.memo(({ field }: { field: TCustomField }) => {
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
})

DynamicFieldRenderer.displayName = "DynamicFieldRenderer"
