"use client";

import { useMemo } from "react";
import { Controller } from "react-hook-form";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

// react-timezone-select v3 ships `useTimezoneSelect`, which builds a fully
// typed `ITimezoneOption[]` from the static IANA zone list. Each option is:
//   { value: IANA tz, label: "Asia/Dhaka (GMT+06:00)", abbrev?, altName?, ... }
import { useTimezoneSelect, type ITimezoneOption } from "react-timezone-select";

type TReuseableTimezoneSelect = {
  name: string;
  label: string;
  placeholder?: string;
  defaultValue?: string;
  disabled?: boolean;
  triggerClassName?: string;
  labelClassName?: string;
  parentClassName?: string;
  contentClassName?: string;
  // Optional: limit the list to a curated set of IANA zones. If omitted,
  // every zone from the library is shown.
  whitelist?: string[];
};

const ReuseableTimezoneSelect = ({
  name,
  label,
  placeholder = "Select timezone",
  defaultValue,
  disabled,
  triggerClassName,
  labelClassName,
  parentClassName,
  contentClassName,
  whitelist,
}: TReuseableTimezoneSelect) => {
  // Build the full options list once. The hook handles label formatting
  // (e.g. "Asia/Dhaka (GMT+06:00)") based on default labelStyle.
  const { options: allOptions } = useTimezoneSelect({});

  const options = useMemo<ITimezoneOption[]>(() => {
    if (whitelist && whitelist.length > 0) {
      const allowed = new Set(whitelist);
      return allOptions.filter((tz) => allowed.has(tz.value));
    }
    return allOptions;
  }, [allOptions, whitelist]);

  return (
    <div className={cn("space-y-3 w-full", parentClassName)}>
      <Label className={labelClassName} htmlFor={name}>
        {label}
      </Label>
      <Controller
        name={name}
        defaultValue={defaultValue}
        render={({ field }) => {
          // The form value is the IANA tz string, which matches option.value.
          const currentValue =
            typeof field.value === "string" && field.value.length > 0
              ? field.value
              : undefined;

          return (
            <Select
              value={currentValue}
              onValueChange={(val) => field.onChange(val)}
              disabled={disabled}
              name={field.name}
            >
              <SelectTrigger
                id={name}
                className={cn("w-full h-12 rounded-xl", triggerClassName)}
              >
                <SelectValue placeholder={placeholder} />
              </SelectTrigger>
              <SelectContent
                className={cn(
                  "max-h-[320px] w-(--radix-select-trigger-width) max-w-[calc(100vw-2rem)]",
                  contentClassName
                )}
                position="popper"
              >
                {options.map((tz) => (
                  <SelectItem key={tz.value} value={tz.value} className="min-w-0">
                    <span className="block truncate">{tz.label}</span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          );
        }}
      />
    </div>
  );
};

export default ReuseableTimezoneSelect;
