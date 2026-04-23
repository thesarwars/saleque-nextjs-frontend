import React, { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Controller } from "react-hook-form";
import EyeShowSVGComponent from "@/public/assets/saleque-icons/EyeShow";
import EyeHideSVGComponent from "@/public/assets/saleque-icons/EyeHide";

type TReuseableShadcnInput = {
    type: string;
    name: string;
    placeholder: string;
    label: string;
    defaultValue?: string;
    disabled?: boolean;
    autoComplete?: string;
    isPassword?: boolean;
    inputClassName?: string;
    labelClassName?: string;
    parentClassName?: string;
    suffix?: React.ReactNode;
}

const ReuseableShadcnInput = ({ 
    type, 
    name, 
    placeholder, 
    label, 
    defaultValue, 
    disabled, 
    autoComplete, 
    isPassword,
    inputClassName, 
    labelClassName, 
    parentClassName, 
    suffix 
}: TReuseableShadcnInput) => {
    const [showPassword, setShowPassword] = useState(false);

    const togglePassword = () => setShowPassword(!showPassword);

    // If isPassword is true, override the type based on showPassword state
    const inputType = isPassword ? (showPassword ? "text" : "password") : type;

    return (
        <div className={`space-y-3 ${parentClassName}`}>
            <Label className={labelClassName} htmlFor={name}>{label}</Label>
            <div className="relative w-full">
                <Controller name={name} defaultValue={defaultValue || ""} render={({ field }) => (
                    <Input
                        id={name}
                        type={inputType}
                        placeholder={placeholder}                 
                        disabled={disabled}
                        autoComplete={autoComplete}
                        className={`${(suffix || isPassword) ? "pr-12" : ""} ${inputClassName}`}
                        {...field}
                        value={field.value ?? ""}
                    />
                )}/>
                {(isPassword || suffix) && (
                    <div className="absolute inset-y-0 right-4 flex items-center justify-center">
                        {isPassword ? (
                            <button
                                type="button"
                                onClick={togglePassword}
                                className="text-muted-foreground hover:text-foreground dark:hover:text-white transition-colors"
                            >
                                {showPassword ? (
                                    <EyeHideSVGComponent width={18} height={18} />
                                ) : (
                                    <EyeShowSVGComponent width={18} height={18} />
                                )}
                            </button>
                        ) : (
                            suffix
                        )}
                    </div>
                )}
            </div>
        </div>
    )
}

export default ReuseableShadcnInput
