"use client"

import { Controller } from "react-hook-form"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"

type TReuseableShadcnSwitch = {
    name: string;
    label: string;
    defaultValue?: boolean;
    disabled?: boolean;
    parentClassName?: string;
    labelClassName?: string;
    switchClassName?: string;
}

const ReuseableShadcnSwitch = ({
    name,
    label,
    defaultValue = false,
    disabled,
    parentClassName,
    labelClassName,
    switchClassName,
}: TReuseableShadcnSwitch) => {
    return (
        <div className={cn("flex items-center space-x-2", parentClassName)}>
            <Controller
                name={name}
                defaultValue={defaultValue}
                render={({ field }) => (
                    <Switch
                        id={name}
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        disabled={disabled}
                        className={switchClassName}
                    />
                )}
            />
            <Label 
                htmlFor={name} 
                className={cn("cursor-pointer", labelClassName)}
            >
                {label}
            </Label>
        </div>
    )
}

export default ReuseableShadcnSwitch
