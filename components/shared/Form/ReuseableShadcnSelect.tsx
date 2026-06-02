"use client"


import { Check, ChevronsUpDown } from "lucide-react"
import { Controller } from "react-hook-form"
import Image from "next/image"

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
import { Label } from "@/components/ui/label"
import useDebounce from "@/hooks/useDebounce"
import { useState, useEffect } from "react"

type TOption = {
    label: string;
    value: string;
    profileImage?: string;
}

type TReuseableShadcnSelect = {
    name: string;
    label: string;
    placeholder: string;
    options: TOption[];
    defaultValue?: string;
    disabled?: boolean;
    isSearch?: boolean;
    onSearchChange?: (value: string) => void;
    debounceMs?: number;
    triggerClassName?: string;
    labelClassName?: string;
    parentClassName?: string;
    contentClassName?: string;
}

const ReuseableShadcnSelect = ({
    name,
    label,
    placeholder,
    options = [],
    defaultValue,
    disabled,
    isSearch = false,
    onSearchChange,
    debounceMs = 500,
    triggerClassName,
    labelClassName,
    parentClassName,
    contentClassName
}: TReuseableShadcnSelect) => {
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
                render={({ field }) => (
                    <Popover open={open} onOpenChange={setOpen}>
                        <PopoverTrigger asChild>
                            <Button
                                id={name}
                                variant="outline"
                                role="combobox"
                                aria-expanded={open}
                                disabled={disabled}
                                className={cn(
                                    "justify-between font-normal",
                                    !field.value && "text-muted-foreground",
                                    triggerClassName
                                )}
                            >
                                {field.value ? (
                                    <div className="flex items-center gap-2">
                                        {options.find((option) => option.value === field.value)?.profileImage && (
                                            <div className="w-5 h-5 rounded-full overflow-hidden border border-border/50 shrink-0">
                                                <Image
                                                    src={options.find((option) => option.value === field.value)?.profileImage || "/assets/avatar.jpeg"} 
                                                    alt="" 
                                                    width={20}
                                                    height={20}
                                                    className="object-cover w-full h-full"
                                                />
                                            </div>
                                        )}
                                        {options.find((option) => option.value === field.value)?.label}
                                    </div>
                                ) : (
                                    placeholder
                                )}
                                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className={cn("p-0", contentClassName)} align="start" onWheel={(e) => e.stopPropagation()}>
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
                                                onSelect={() => {
                                                    field.onChange(option.value === field.value ? "" : option.value)
                                                    setOpen(false)
                                                }}
                                            >
                                                <Check
                                                    className={cn(
                                                        "mr-2 h-4 w-4",
                                                        field.value === option.value ? "opacity-100" : "opacity-0"
                                                    )}
                                                />
                                                <div className="flex items-center gap-2">
                                                    {option.profileImage && (
                                                        <div className="w-5 h-5 rounded-full overflow-hidden border border-border/50 shrink-0">
                                                            <Image 
                                                                src={option.profileImage || "/assets/avatar.jpeg"} 
                                                                alt="" 
                                                                width={20}
                                                                height={20}
                                                                className="object-cover w-full h-full"
                                                            />
                                                        </div>
                                                    )}
                                                    {option.label}
                                                </div>
                                            </CommandItem>
                                        ))}
                                    </CommandGroup>
                                </CommandList>
                            </Command>
                        </PopoverContent>
                    </Popover>
                )}
            />
        </div>
    )
}

export default ReuseableShadcnSelect;
