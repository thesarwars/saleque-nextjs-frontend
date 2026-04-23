"use client"

import * as React from "react"
import { format, isValid, parse } from "date-fns"
import { CalendarIcon } from "lucide-react"
import { Controller, ControllerRenderProps, FieldValues } from "react-hook-form"
import { useState } from "react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"

type TReuseableDatePicker = {
    name: string;
    label: string;
    placeholder?: string;
    defaultValue?: Date | string;
    disabled?: boolean;
    parentClassName?: string;
    labelClassName?: string;
    inputClassName?: string;
}

type TDatePickerFieldProps = {
    field: ControllerRenderProps<FieldValues, string>;
    placeholder?: string;
    disabled?: boolean;
    inputClassName?: string;
    open: boolean;
    setOpen: (open: boolean) => void;
}

// Inner component to handle local state and hooks correctly
const DatePickerField = ({ 
    field, 
    placeholder, 
    disabled, 
    inputClassName, 
    open, 
    setOpen 
}: TDatePickerFieldProps) => {
    const formatDate = (date: Date | undefined) => {
        if (!date) return ""
        return format(date, "PPP")
    }

    const dateValue = field.value ? new Date(field.value) : undefined
    const [inputValue, setInputValue] = useState(formatDate(dateValue))
    const [prevFieldValue, setPrevFieldValue] = useState(field.value)

    // Render-phase state update to sync local input string when field value changes (e.g. from calendar)
    if (field.value !== prevFieldValue) {
        setPrevFieldValue(field.value)
        setInputValue(formatDate(dateValue))
    }

    return (
        <div className="relative group">
            <Input
                id={field.name}
                placeholder={placeholder}
                value={inputValue}
                disabled={disabled}
                className={cn("pr-10", inputClassName)}
                onChange={(e) => {
                    const val = e.target.value
                    setInputValue(val)
                    const parsedDate = parse(val, "PPP", new Date())
                    if (isValid(parsedDate)) {
                        field.onChange(parsedDate)
                    }
                }}
                onKeyDown={(e) => {
                    if (e.key === "ArrowDown") {
                        e.preventDefault()
                        setOpen(true)
                    }
                }}
            />
            <div className="absolute inset-y-0 right-0 flex items-center pr-1">
                <Popover open={open} onOpenChange={setOpen}>
                    <PopoverTrigger asChild>
                        <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0"
                            disabled={disabled}
                            aria-label="Select date"
                        >
                            <CalendarIcon className="h-4 w-4" />
                            <span className="sr-only">Select date</span>
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="end">
                        <Calendar
                            mode="single"
                            selected={dateValue}
                            onSelect={(date) => {
                                field.onChange(date)
                                setOpen(false)
                            }}
                            disabled={disabled}
                        />
                    </PopoverContent>
                </Popover>
            </div>
        </div>
    )
}

const ReuseableShadcnDatePicker = ({
    name,
    label,
    placeholder = "Pick a date",
    defaultValue,
    disabled,
    parentClassName,
    labelClassName,
    inputClassName,
}: TReuseableDatePicker) => {
    const [open, setOpen] = React.useState(false)

    return (
        <div className={cn("space-y-3 flex flex-col", parentClassName)}>
            <Label className={labelClassName} htmlFor={name}>{label}</Label>
            <Controller
                name={name}
                defaultValue={defaultValue}
                render={({ field }) => (
                    <DatePickerField 
                        field={field}
                        placeholder={placeholder}
                        disabled={disabled}
                        inputClassName={inputClassName}
                        open={open}
                        setOpen={setOpen}
                    />
                )}
            />
        </div>
    )
}

export default ReuseableShadcnDatePicker;
 