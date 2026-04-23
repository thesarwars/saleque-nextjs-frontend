"use client";


import { Controller } from "react-hook-form";
import { Label } from "@/components/ui/label";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import ClockNew from "@/public/assets/saleque-icons/ClockNew";
import { useEffect, useRef, useState } from "react";

// ─── Types ────────────────────────────────────────────────────────────────────

type TReuseableTimePicker = {
    name: string;
    label: string;
    placeholder?: string;
    defaultValue?: string;
    disabled?: boolean;
    inputClassName?: string;
    labelClassName?: string;
    parentClassName?: string;
};

// ─── Static data ──────────────────────────────────────────────────────────────

const HOURS   = Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, "0")); // 01–12
const MINUTES = Array.from({ length: 59 }, (_, i) => String(i + 1).padStart(2, "0")); // 01–59
const PERIODS = ["AM", "PM"];

// ─── TimeColumn ───────────────────────────────────────────────────────────────

const TimeColumn = ({
    options,
    selected,
    onSelect,
}: {
    options: string[];
    selected: string;
    onSelect: (val: string) => void;
}) => {
    const containerRef = useRef<HTMLDivElement>(null);

    // Scroll the selected item to the centre of the column after mount/change
    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;
        const selectedEl = container.querySelector<HTMLElement>("[data-selected='true']");
        if (selectedEl) {
            const topOffset =
                selectedEl.offsetTop -
                container.clientHeight / 2 +
                selectedEl.clientHeight / 2;
            container.scrollTop = topOffset;
        }
    }, [selected]);

    return (
        <div
            ref={containerRef}
            className="w-1/3 h-48 overflow-y-auto py-1 flex flex-col timepicker-scrollbar"
            onWheel={(e) => {
                e.stopPropagation();
                if (containerRef.current) {
                    containerRef.current.scrollTop += e.deltaY;
                }
            }}
        >
            {options.map((opt) => {
                const active = opt === selected;
                return (
                    <button
                        key={opt}
                        type="button"
                        data-selected={active}
                        onClick={() => onSelect(opt)}
                        className={cn(
                            "mx-1 my-px py-[7px] text-sm font-medium rounded-lg transition-colors text-center shrink-0",
                            active
                                ? "bg-slate-800 dark:bg-white/15 text-white"
                                : "text-slate-500 dark:text-white/50 hover:bg-slate-100 dark:hover:bg-white/5 hover:text-slate-800 dark:hover:text-white"
                        )}
                    >
                        {opt}
                    </button>
                );
            })}
        </div>
    );
};

// ─── ReuseableTimePicker ──────────────────────────────────────────────────────

const ReuseableTimePicker = ({
    name,
    label,
    placeholder = "HH:MM D",
    defaultValue,
    disabled,
    labelClassName,
    parentClassName,
}: TReuseableTimePicker) => {
    const [open, setOpen] = useState(false);

    return (
        <div className={cn("flex flex-col space-y-3", parentClassName)}>
            <Label
                htmlFor={name}
                className={cn(
                    "text-[13px] font-medium text-slate-500 dark:text-white/40",
                    labelClassName
                )}
            >
                {label}
            </Label>

            <Controller
                name={name}
                defaultValue={defaultValue ?? ""}
                render={({ field }) => {
                    const raw    = field.value || "";
                    const parts  = raw.split(/[: ]/);
                    const hour   = parts[0] || "01";
                    const minute = parts[1] || "01";
                    const period = parts[2] || "AM";

                    const commit = (newH: string, newM: string, newP: string) =>
                        field.onChange(`${newH}:${newM} ${newP}`);

                    return (
                        <Popover open={open} onOpenChange={setOpen}>
                            {/* ── Trigger ── */}
                            <PopoverTrigger asChild>
                                <div
                                    role="button"
                                    id={name}
                                    tabIndex={disabled ? -1 : 0}
                                    aria-disabled={disabled}
                                    className={cn(
                                        "w-full flex items-center justify-between px-4 h-11 rounded-xl border text-sm cursor-pointer select-none transition-colors",
                                        "bg-slate-50 border-slate-200",
                                        "dark:bg-white/5 dark:border-white/10",
                                        "focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 dark:focus-visible:ring-white/20",
                                        disabled && "pointer-events-none opacity-50"
                                    )}
                                >
                                    {/* Value or placeholder */}
                                    <span
                                        className={cn(
                                            "text-sm font-medium",
                                            raw
                                                ? "text-slate-900 dark:text-white"
                                                : "text-slate-400 dark:text-white/40"
                                        )}
                                    >
                                        {raw || placeholder}
                                    </span>
                                    <ClockNew
                                        width={17}
                                        height={17}
                                        color="currentColor"
                                        className="text-slate-400 dark:text-white/40 shrink-0"
                                    />
                                </div>
                            </PopoverTrigger>

                            {/* ── Picker popover ── */}
                            <PopoverContent
                                align="start"
                                side="bottom"
                                className={cn(
                                    // NOTE: no overflow-hidden here — columns need scroll
                                    "w-[258px] p-0 rounded-xl shadow-2xl",
                                    "bg-white dark:bg-[#1c1c1c]",
                                    "border border-slate-200 dark:border-white/10"
                                )}
                            >
                                {/* Column header labels */}
                                <div className="grid grid-cols-3 divide-x divide-slate-100 dark:divide-white/5 border-b border-slate-100 dark:border-white/5">
                                    {["Hour", "Min", "AM/PM"].map((col) => (
                                        <span
                                            key={col}
                                            className="py-2 pl-3 text-[10px] font-semibold uppercase tracking-widest text-slate-400 dark:text-white/30"
                                        >
                                            {col}
                                        </span>
                                    ))}
                                </div>

                                {/* Scrollable columns */}
                                <div className="flex divide-x divide-slate-100 dark:divide-white/5">
                                    <TimeColumn
                                        options={HOURS}
                                        selected={hour}
                                        onSelect={(v) => commit(v, minute, period)}
                                    />
                                    <TimeColumn
                                        options={MINUTES}
                                        selected={minute}
                                        onSelect={(v) => commit(hour, v, period)}
                                    />
                                    <TimeColumn
                                        options={PERIODS}
                                        selected={period}
                                        onSelect={(v) => commit(hour, minute, v)}
                                    />
                                </div>

                                {/* Confirm / close button */}
                                <div className="p-2 border-t border-slate-100 dark:border-white/5">
                                    <button
                                        type="button"
                                        onClick={() => setOpen(false)}
                                        className="w-full text-xs font-semibold py-2 rounded-lg bg-slate-900 dark:bg-white/10 text-white hover:bg-slate-700 dark:hover:bg-white/20 transition-colors"
                                    >
                                        {raw ? `Confirm  ${raw}` : "Select time"}
                                    </button>
                                </div>
                            </PopoverContent>
                        </Popover>
                    );
                }}
            />
        </div>
    );
};

export default ReuseableTimePicker;
