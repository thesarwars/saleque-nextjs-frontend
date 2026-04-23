"use client"

import * as React from "react"
import { Check, ChevronsUpDown, X } from "lucide-react"
import { Controller } from "react-hook-form"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from "@/components/ui/command"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import useDebounce from "@/hooks/useDebounce"
import { useState, useEffect } from "react"

type TOption = {
    label: string;
    value: string;
}

type TReuseableShadcnMultiSelect = {
    name: string;
    label: string;
    placeholder: string;
    options: TOption[];
    defaultValue?: string[];
    disabled?: boolean;
    isSearch?: boolean;
    onSearchChange?: (value: string) => void;
    debounceMs?: number;
    triggerClassName?: string;
    labelClassName?: string;
    parentClassName?: string;
    contentClassName?: string;
}

const ReuseableShadcnMultiSelect = ({
    name,
    label,
    placeholder,
    options = [],
    defaultValue = [],
    disabled,
    isSearch = false,
    onSearchChange,
    debounceMs = 500,
    triggerClassName,
    labelClassName,
    parentClassName,
    contentClassName
}: TReuseableShadcnMultiSelect) => {
    const [open, setOpen] = useState(false)
    const [searchValue, setSearchValue] = useState("")
    const debouncedSearchValue = useDebounce(searchValue, debounceMs)

    // Trigger onSearchChange when debounced value changes
    useEffect(() => {
        if (onSearchChange && isSearch) {
            onSearchChange(debouncedSearchValue)
        }
    }, [debouncedSearchValue, onSearchChange, isSearch])

    return (
        <div className={cn("space-y-3 flex flex-col", parentClassName)}>
            <Label className={labelClassName} htmlFor={name}>{label}</Label>
            <Controller
                name={name}
                defaultValue={defaultValue}
                render={({ field }) => {
                    const selectedValues = Array.isArray(field.value) ? field.value : []
                    
                    const handleSelect = (value: string) => {
                        const newValues = selectedValues.includes(value)
                            ? selectedValues.filter((v) => v !== value)
                            : [...selectedValues, value]
                        field.onChange(newValues)
                    }

                    const removeValue = (value: string) => {
                        field.onChange(selectedValues.filter((v) => v !== value))
                    }

                    return (
                        <div className="flex flex-col gap-2">
                            <Popover open={open} onOpenChange={setOpen}>
                                <PopoverTrigger asChild>
                                    <Button
                                        id={name}
                                        variant="outline"
                                        role="combobox"
                                        aria-expanded={open}
                                        disabled={disabled}
                                        className={cn(
                                            "min-h-10 h-auto justify-between font-normal py-2",
                                            selectedValues.length === 0 && "text-muted-foreground",
                                            triggerClassName
                                        )}
                                    >
                                        <div className="flex flex-wrap gap-1">
                                            {selectedValues.length > 0 ? (
                                                <span className="text-foreground">
                                                    {selectedValues.length} selected
                                                </span>
                                            ) : (
                                                placeholder
                                            )}
                                        </div>
                                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className={cn("p-0", contentClassName)} align="start">
                                    <Command shouldFilter={!onSearchChange}>
                                        {isSearch && (
                                            <CommandInput 
                                                placeholder={`Search ${label.toLowerCase()}...`}
                                                value={searchValue}
                                                onValueChange={setSearchValue}
                                            />
                                        )}
                                        <CommandList>
                                            <CommandEmpty>No {label.toLowerCase()} found.</CommandEmpty>
                                            <CommandGroup>
                                                {options.map((option) => (
                                                    <CommandItem
                                                        key={option.value}
                                                        value={option.value}
                                                        onSelect={() => handleSelect(option.value)}
                                                    >
                                                        <Check
                                                            className={cn(
                                                                "mr-2 h-4 w-4",
                                                                selectedValues.includes(option.value)
                                                                    ? "opacity-100"
                                                                    : "opacity-0"
                                                            )}
                                                        />
                                                        {option.label}
                                                    </CommandItem>
                                                ))}
                                            </CommandGroup>
                                        </CommandList>
                                    </Command>
                                </PopoverContent>
                            </Popover>
                            
                            {/* Selected items display */}
                            {selectedValues.length > 0 && (
                                <div className="flex flex-wrap gap-1 mt-1">
                                    {selectedValues.map((value) => {
                                        const option = options.find((o) => o.value === value)
                                        if (!option) return null
                                        return (
                                            <Badge 
                                                key={value} 
                                                variant="secondary"
                                                className="flex items-center gap-1 py-1 pr-1"
                                            >
                                                {option.label}
                                                <button
                                                    type="button"
                                                    onClick={() => removeValue(value)}
                                                    className="rounded-full outline-none ring-offset-background focus:ring-2 focus:ring-ring focus:ring-offset-2"
                                                >
                                                    <X className="h-3 w-3 text-muted-foreground hover:text-foreground" />
                                                </button>
                                            </Badge>
                                        )
                                    })}
                                </div>
                            )}
                        </div>
                    )
                }}
            />
        </div>
    )
}

export default ReuseableShadcnMultiSelect;
