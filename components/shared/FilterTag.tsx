"use client";

import React from "react";
import { cn } from "@/lib/utils";

// ─── Types ────────────────────────────────────────────────────────────────────

export type TFilterTag = {
    /** Display label shown inside the tag */
    label: string;
    /** The filter key this tag represents (e.g. "status", "source", "tag") */
    filterKey: string;
    /** Called when the ✕ icon is clicked */
    onRemove: (filterKey: string) => void;
    /** Optional extra class names */
    className?: string;
};


export const FilterTag = ({ label, filterKey, onRemove, className }: TFilterTag) => {
    return (
        <span
            className={cn(
                // Base chip styles
                "inline-flex items-center gap-1.5 pl-2.5 pr-1.5 py-1 rounded-md text-xs font-semibold select-none",
                // Light
                "bg-slate-100 text-slate-700 border border-slate-200",
                // Dark
                "dark:bg-white/10 dark:text-white/80 dark:border-white/10",
                className
            )}
        >
            <span>{label}</span>
            <button
                type="button"
                aria-label={`Remove ${label} filter`}
                onClick={() => onRemove(filterKey)}
                className={cn(
                    "flex items-center justify-center w-3.5 h-3.5 rounded-sm transition-colors",
                    "text-slate-400 hover:text-slate-700 hover:bg-slate-200",
                    "dark:text-white/40 dark:hover:text-white dark:hover:bg-white/10"
                )}
            >
                {/* ✕ icon — inline SVG to avoid an extra import */}
                <svg
                    viewBox="0 0 12 12"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className="w-2.5 h-2.5"
                    aria-hidden="true"
                >
                    <path
                        d="M2 2L10 10M10 2L2 10"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                    />
                </svg>
            </button>
        </span>
    );
};

export default FilterTag;
