"use client";
import * as React from "react";
import { Controller, useFormContext } from "react-hook-form";
import { PhoneInput } from "react-international-phone";
import "react-international-phone/style.css";
import { cn } from "@/lib/utils";
import { Label } from "@/components/ui/label";

type ReuseableShadcnPhoneInputProps = {
  name: string;
  label?: string;
  defaultCountry?: string;
  placeholder?: string;
  disabled?: boolean;
  labelClassName?: string;
  inputClassName?: string;
  parentClassName?: string;
};

export default function ReuseableShadcnPhoneInput({
  name,
  label,
  defaultCountry = "bd",
  placeholder = "Enter phone number",
  disabled = false,
  labelClassName,
  inputClassName,
  parentClassName,
}: ReuseableShadcnPhoneInputProps) {
  const {
    control,
    formState: { errors },
  } = useFormContext();
  const errorMessage = errors?.[name]?.message as string | undefined;

  return (
    <div className={cn("space-y-3 w-full", parentClassName)}>
      {label && (
        <Label htmlFor={name} className={labelClassName}>
          {label}
        </Label>
      )}
      <Controller
        name={name}
        control={control}
        render={({ field }) => (
          <>
            <div
              className={cn(
                "phone-input-wrapper",
                "flex h-9 w-full rounded-md border border-input bg-transparent shadow-xs transition-[color,box-shadow]",
                "dark:bg-white/5",
                "focus-within:border-ring focus-within:ring-1 focus-within:ring-ring",
                errorMessage && "border-destructive ring-destructive/20",
                inputClassName
              )}
            >
              <PhoneInput
                defaultCountry={defaultCountry}
                value={field.value || ""}
                onChange={(phone) => field.onChange(phone)}
                disabled={disabled}
                className="w-full!"
                inputProps={{
                  id: name,
                  name,
                  placeholder,
                  autoComplete: "tel",
                }}
                inputClassName={cn(
                  "!h-full !w-full !border-0 !bg-transparent !shadow-none !outline-none",
                  "!text-sm !text-foreground dark:!text-white",
                  "!rounded-r-md !px-3"
                )}
                countrySelectorStyleProps={{
                  buttonClassName: cn(
                    "!h-full !px-3 !border-0 !border-r !border-input",
                    "!rounded-l-md !bg-transparent",
                    "dark:!text-white"
                  ),
                  dropdownStyleProps: {
                    className: cn(
                      // Light mode: white dropdown
                      "!bg-white !text-black",
                      // Dark mode: keep dropdown white with dark text for readability
                      "dark:!bg-white dark:!text-black"
                    ),
                    listItemClassName: cn(
                      "!text-black",
                      "hover:!bg-gray-100"
                    ),
                  },
                }}
              />
            </div>
            {errorMessage && (
              <p className="text-xs text-destructive">{errorMessage}</p>
            )}
          </>
        )}
      />
    </div>
  );
}