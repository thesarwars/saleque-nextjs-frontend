"use client";

import React from "react";
import { useWatch } from "react-hook-form";
import { Check, X } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Password policy per STORY-001: ≥ 10 chars, includes a digit and a letter.
 * Extra criteria (case mix, special char) only raise the strength score.
 */
export function getPasswordChecks(password: string) {
  return {
    length: password.length >= 10,
    letter: /[a-zA-Z]/.test(password),
    digit: /\d/.test(password),
    caseMix: /[a-z]/.test(password) && /[A-Z]/.test(password),
    special: /[^a-zA-Z0-9]/.test(password),
  };
}

export function isPasswordPolicyMet(password: string): boolean {
  const c = getPasswordChecks(password);
  return c.length && c.letter && c.digit;
}

function getScore(password: string): number {
  if (!password) return 0;
  const c = getPasswordChecks(password);
  let score = 0;
  if (c.length) score++;
  if (c.letter && c.digit) score++;
  if (c.caseMix) score++;
  if (c.special) score++;
  if (password.length >= 14) score++;
  return Math.min(score, 4);
}

const LEVELS = [
  { label: "Too weak", color: "bg-red-500", text: "text-red-500" },
  { label: "Weak", color: "bg-orange-500", text: "text-orange-500" },
  { label: "Fair", color: "bg-amber-500", text: "text-amber-500" },
  { label: "Good", color: "bg-lime-500", text: "text-lime-600" },
  { label: "Strong", color: "bg-emerald-500", text: "text-emerald-500" },
];

const REQUIREMENTS: { key: keyof ReturnType<typeof getPasswordChecks>; label: string }[] = [
  { key: "length", label: "At least 10 characters" },
  { key: "letter", label: "Contains a letter" },
  { key: "digit", label: "Contains a digit" },
];

interface PasswordStrengthIndicatorProps {
  /** react-hook-form field name to watch (must render inside the FormProvider). */
  name: string;
  className?: string;
}

export function PasswordStrengthIndicator({ name, className }: PasswordStrengthIndicatorProps) {
  const password: string = useWatch({ name }) ?? "";
  if (!password) return null;

  const score = getScore(password);
  const level = LEVELS[score];
  const checks = getPasswordChecks(password);

  return (
    <div className={cn("space-y-2.5", className)}>
      {/* Meter */}
      <div className="flex items-center gap-2">
        <div className="flex gap-1 flex-1">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className={cn(
                "h-1.5 flex-1 rounded-full transition-colors duration-300",
                i < score ? level.color : "bg-muted dark:bg-white/10"
              )}
            />
          ))}
        </div>
        <span className={cn("text-xs font-semibold w-16 text-right", level.text)}>
          {level.label}
        </span>
      </div>

      {/* Policy checklist */}
      <ul className="flex flex-col gap-1">
        {REQUIREMENTS.map(({ key, label }) => {
          const ok = checks[key];
          return (
            <li
              key={key}
              className={cn(
                "flex items-center gap-1.5 text-xs transition-colors",
                ok ? "text-emerald-500" : "text-muted-foreground"
              )}
            >
              {ok ? <Check className="w-3.5 h-3.5" /> : <X className="w-3.5 h-3.5 opacity-50" />}
              {label}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default PasswordStrengthIndicator;
