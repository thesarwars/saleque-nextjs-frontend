"use client";

import React from "react";
import { cn } from "@/lib/utils";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

interface ColorPickerProps {
  color: string;
  onChange: (color: string) => void;
  disabled?: boolean;
}

const PRESET_COLORS = [
  "#10B981", // Green
  "#3B82F6", // Blue
  "#F59E0B", // Orange
  "#EF4444", // Red
  "#8B5CF6", // Purple
  "#EC4899", // Pink
  "#64748B", // Slate
  "#000000", // Black
];

const ColorPicker = ({ color, onChange, disabled }: ColorPickerProps) => {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          disabled={disabled}
          className={cn(
            "w-6 h-6 rounded-full border border-white/10 shadow-sm transition-transform hover:scale-110 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed",
          )}
          style={{ backgroundColor: color }}
        />
      </PopoverTrigger>
      <PopoverContent className="w-fit p-2 bg-white dark:bg-[#1a1a1a] border-border dark:border-white/10 rounded-xl shadow-xl">
        <div className="grid grid-cols-4 gap-2">
          {PRESET_COLORS.map((c) => (
            <button
              key={c}
              onClick={() => onChange(c)}
              className={cn(
                "w-6 h-6 rounded-full border border-transparent transition-all hover:scale-110",
                color === c && "border-white ring-2 ring-blue-500"
              )}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default ColorPicker;
