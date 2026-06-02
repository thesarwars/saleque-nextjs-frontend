/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import ReuseableForm from "@/components/shared/Form/ReuseableForm";
import ReuseableShadcnInput from "@/components/shared/Form/ReuseableShadcnInput";
import { Button } from "@/components/ui/button";

interface ResetPasswordFormProps {
  onSubmit: (data: any) => void;
  disabled?: boolean;
}

const ResetPasswordForm = ({ onSubmit, disabled }: ResetPasswordFormProps) => {
  return (
    <ReuseableForm onSubmit={onSubmit}>
      <div className="space-y-5">
        <ReuseableShadcnInput
          name="password"
          label="New Password"
          type="password"
          isPassword={true}
          placeholder="••••••••"
          autoComplete="new-password"
          labelClassName="text-white font-bold"
          inputClassName="bg-white/5 border-white/10 dark:text-white h-12 rounded-xl focus:ring-[#f8a982]/50"
        />

        <ReuseableShadcnInput
          name="confirmPassword"
          label="Confirm New Password"
          type="password"
          isPassword={true}
          placeholder="••••••••"
          autoComplete="new-password"
          labelClassName="text-white font-bold"
          inputClassName="bg-white/5 border-white/10 dark:text-white h-12 rounded-xl focus:ring-[#f8a982]/50"
        />

        <div className="pt-1">
          <p className="text-[10px] text-muted-foreground leading-relaxed">
            Use at least 8 characters with a mix of letters, numbers, and symbols.
          </p>
        </div>

        <Button
          type="submit"
          disabled={disabled}
          className="w-full h-12 rounded-xl text-white font-bold transition-all shadow-lg active:scale-[0.98] border-none disabled:opacity-60"
          style={{ background: "linear-gradient(90deg, #FF5E15 0%, #F42AA4 50%, #576BFF 100%)" }}
        >
          {disabled ? "Updating…" : "Reset Password"}
        </Button>
      </div>
    </ReuseableForm>
  );
};

export default ResetPasswordForm;
