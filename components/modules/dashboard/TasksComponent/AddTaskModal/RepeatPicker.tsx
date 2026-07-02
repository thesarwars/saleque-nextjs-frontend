"use client"

import React from "react"
import { Controller, useFormContext, useWatch } from "react-hook-form"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import {
    RECURRENCE_PRESET_ORDER,
    RECURRENCE_PRESET_LABELS,
    RECURRENCE_SPAWN_ON_LABELS,
    validateCustomRrule,
    type RecurrencePreset,
} from "@/lib/task/recurrence"

/**
 * "Repeat" picker (EPIC-19 / STORY-073) — used in both the Add Task and Edit
 * Task modals via react-hook-form's shared FormProvider context.
 *
 * Form fields (declared in the parent's `useForm({ defaultValues })`):
 *  - `repeatPreset`: RecurrencePreset ("none" | "daily" | "weekdays" | "weekly" | "monthly" | "custom")
 *  - `repeatCustomRule`: raw RRULE text, only used/shown when preset === "custom"
 *  - `repeatSpawnOn`: RecurrenceSpawnOn ("completed_at" | "due_at"), only shown when preset !== "none"
 *
 * The parent's submit handler is responsible for turning these three fields
 * into `recurring_rule` / `recurrence_spawn_on` via `buildRrule()` — this
 * component only collects the raw selection.
 */
export const RepeatPicker = () => {
    const { control } = useFormContext()
    const preset: RecurrencePreset = useWatch({ control, name: "repeatPreset" }) || "none"
    const customRule: string = useWatch({ control, name: "repeatCustomRule" }) || ""
    const customError = preset === "custom" && customRule ? validateCustomRrule(customRule) : null

    return (
        <div className="space-y-3">
            <Label className="text-sm font-semibold text-foreground dark:text-white">Repeat</Label>
            <Controller
                name="repeatPreset"
                control={control}
                render={({ field }) => (
                    <Select value={field.value || "none"} onValueChange={field.onChange}>
                        <SelectTrigger className="w-full" id="repeatPreset">
                            <SelectValue placeholder="Does not repeat" />
                        </SelectTrigger>
                        <SelectContent>
                            {RECURRENCE_PRESET_ORDER.map((p) => (
                                <SelectItem key={p} value={p}>
                                    {RECURRENCE_PRESET_LABELS[p]}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                )}
            />

            {preset === "custom" && (
                <Controller
                    name="repeatCustomRule"
                    control={control}
                    render={({ field }) => (
                        <div className="space-y-1.5">
                            <Input
                                placeholder="e.g. FREQ=WEEKLY;BYDAY=MO,WE,FR;COUNT=5"
                                {...field}
                                value={field.value ?? ""}
                            />
                            <p className="text-[11px] text-muted-foreground">
                                Raw RRULE (RFC 5545). Supported FREQ: DAILY, WEEKLY, MONTHLY, YEARLY.
                            </p>
                            {customError && (
                                <p className="text-[11px] text-red-500 font-medium">{customError}</p>
                            )}
                        </div>
                    )}
                />
            )}

            {preset !== "none" && (
                <div className="space-y-1.5">
                    <Label className="text-xs font-medium text-muted-foreground" htmlFor="repeatSpawnOn">
                        Create next occurrence
                    </Label>
                    <Controller
                        name="repeatSpawnOn"
                        control={control}
                        render={({ field }) => (
                            <Select value={field.value || "completed_at"} onValueChange={field.onChange}>
                                <SelectTrigger className="w-full" id="repeatSpawnOn">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {(Object.keys(RECURRENCE_SPAWN_ON_LABELS) as (keyof typeof RECURRENCE_SPAWN_ON_LABELS)[]).map(
                                        (key) => (
                                            <SelectItem key={key} value={key}>
                                                {RECURRENCE_SPAWN_ON_LABELS[key]}
                                            </SelectItem>
                                        )
                                    )}
                                </SelectContent>
                            </Select>
                        )}
                    />
                </div>
            )}
        </div>
    )
}
