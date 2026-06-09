"use client";

import React from "react";
import { cn } from "@/lib/utils";

const PALETTE = [
  "bg-violet-500 text-white",
  "bg-blue-500 text-white",
  "bg-emerald-500 text-white",
  "bg-orange-500 text-white",
  "bg-pink-500 text-white",
  "bg-cyan-500 text-white",
  "bg-amber-500 text-white",
  "bg-indigo-500 text-white",
];

function colorFor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return PALETTE[Math.abs(hash) % PALETTE.length];
}

interface InitialsAvatarProps {
  name: string;
  className?: string;
  textClassName?: string;
}

export function InitialsAvatar({ name, className, textClassName }: InitialsAvatarProps) {
  const letter = (name?.trim()[0] ?? "?").toUpperCase();
  return (
    <div className={cn("flex items-center justify-center rounded-full select-none shrink-0", colorFor(name), className)}>
      <span className={cn("font-bold leading-none", textClassName)}>{letter}</span>
    </div>
  );
}
