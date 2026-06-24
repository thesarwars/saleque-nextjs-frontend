"use client"

import React, { useEffect } from "react"
import { X } from "lucide-react"
import { useFormContext, useWatch } from "react-hook-form"
import ReuseableShadcnInput from "@/components/shared/Form/ReuseableShadcnInput"
import ReuseableShadcnSelect from "@/components/shared/Form/ReuseableShadcnSelect"
import ReuseableShadcnDatePicker from "@/components/shared/Form/ReuseableShadcnDatePicker"
import ReuseableShadcnTextarea from "@/components/shared/Form/ReuseableShadcnTextarea"
import ReuseableShadcnSwitch from "@/components/shared/Form/ReuseableShadcnSwitch"
import { priorityOptions, leadSourceOptions, TCustomField } from "./AddDealsData"
import { AddDealCustomFields } from "./AddDealCustomFields"
import { DealTagsInput } from "./DealTagsInput"
import { AccountPicker } from "@/components/shared/Form/AccountPicker"
import type { Pipeline } from "@/lib/pipeline/types"
import { Label } from "@/components/ui/label"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"

type TAddDealFormProps = {
    dynamicFields: TCustomField[];
    setDynamicFields: React.Dispatch<React.SetStateAction<TCustomField[]>>;
    pipelines?: Pipeline[];
    lockedAccountId?: string;
}

export const AddDealForm = ({
    dynamicFields,
    setDynamicFields,
    pipelines = [],
    lockedAccountId,
}: TAddDealFormProps) => {
    const { unregister, setValue, control } = useFormContext()
    const selectedPipelineId: string = useWatch({ control, name: "pipelineId" }) ?? ""

    const selectedPipeline = pipelines.find((p) => p.id === selectedPipelineId)
    const stageOptions = (selectedPipeline?.statuses ?? []).map((s) => ({
        label: s.name,
        value: s.id,
    }))

    // When pipeline changes, reset stageId to the first stage of the new pipeline
    useEffect(() => {
        if (!selectedPipelineId || !selectedPipeline) return
        const firstStage = selectedPipeline.statuses[0]
        if (firstStage) {
            setValue("stageId", firstStage.id)
        }
    }, [selectedPipelineId]) // eslint-disable-line react-hooks/exhaustive-deps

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

                {/* Pipeline Picker */}
                {pipelines.length > 0 && (
                    <div className="space-y-2">
                        <Label className="text-sm font-semibold text-foreground dark:text-white">
                            Pipeline *
                        </Label>
                        <Select
                            value={selectedPipelineId}
                            onValueChange={(val) => setValue("pipelineId", val)}
                        >
                            <SelectTrigger className="h-10 bg-white dark:bg-[#171716] border-border/50 dark:border-white/10 text-sm">
                                <SelectValue placeholder="Select pipeline" />
                            </SelectTrigger>
                            <SelectContent className="dark:bg-[#1a1a19] dark:border-white/5">
                                {pipelines.map((p) => (
                                    <SelectItem key={p.id} value={p.id}>
                                        {p.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                )}

                {/* Stage Picker — driven by selected pipeline */}
                {stageOptions.length > 0 && (
                    <ReuseableShadcnSelect
                        name="stageId"
                        label="Stage *"
                        placeholder="Select Stage"
                        options={stageOptions}
                    />
                )}

                <ReuseableShadcnInput
                    name="amount"
                    label="Deal Amount ($)"
                    placeholder="50000"
                    type="number"
                />
                <ReuseableShadcnInput
                    name="probability"
                    label="Win Probability (%)"
                    placeholder="50"
                    type="number"
                />
                <ReuseableShadcnInput
                    name="contactName"
                    label="Primary Contact Name"
                    placeholder="John Doe"
                    type="text"
                />
                <ReuseableShadcnInput
                    name="contactEmail"
                    label="Contact Email"
                    placeholder="john@example.com"
                    type="email"
                />
            </div>

            {/* Right Column */}
            <div className="space-y-6">
                <ReuseableShadcnDatePicker
                    name="closedDate"
                    label="Expected Close Date"
                    placeholder="Select Date"
                />
                <ReuseableShadcnSelect
                    name="priority"
                    label="Priority"
                    placeholder="Select Priority"
                    options={priorityOptions}
                />
                <ReuseableShadcnSelect
                    name="source"
                    label="Lead Source"
                    placeholder="Select Source"
                    options={leadSourceOptions}
                />

                {/* Account picker — locked when opened from account detail */}
                {lockedAccountId ? (
                    <div className="space-y-2">
                        <Label className="text-sm font-semibold text-foreground dark:text-white">Account</Label>
                        <div className="h-10 px-3 flex items-center rounded-md border border-border/50 dark:border-white/10 bg-muted/30 dark:bg-white/5 text-sm text-muted-foreground cursor-not-allowed">
                            Linked to current account
                        </div>
                    </div>
                ) : (
                    <AccountPicker name="accountId" label="Account" />
                )}

                <DealTagsInput />

                {/* Dynamic Fields Section */}
                <div className="space-y-4 pt-2">
                    {dynamicFields.map((field) => (
                        <div
                            key={field.id}
                            className="relative group animate-in fade-in slide-in-from-top-1 duration-300"
                        >
                            {renderDynamicField(field)}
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

                <ReuseableShadcnTextarea
                    name="notes"
                    label="Deal Notes"
                    placeholder="Provide additional details about this deal..."
                    rows={4}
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
            return <ReuseableShadcnInput name={fieldName} label={label} placeholder="0" type="number" />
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
