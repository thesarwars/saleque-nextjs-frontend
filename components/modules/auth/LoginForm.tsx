/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";


import Link from "next/link";

import ReuseableForm from "@/components/shared/Form/ReuseableForm";
import ReuseableShadcnInput from "@/components/shared/Form/ReuseableShadcnInput";
import { Button } from "@/components/ui/button";

interface LoginFormProps {
  onSubmit: (data: any) => void;
  disabled?: boolean;
}

const LoginForm = ({ onSubmit, disabled }: LoginFormProps) => {
  return (
    <ReuseableForm onSubmit={onSubmit}>
      <div className="space-y-6">
        <ReuseableShadcnInput
          name="email"
          label="Email Address"
          type="email"
          placeholder="name@company.com"
          autoComplete="email"
          labelClassName="text-white font-bold"
          inputClassName="bg-white/5 border-white/10 dark:text-white h-12 rounded-xl focus:ring-[#f8a982]/50"
        />
        
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-sm font-bold text-white">Password</label>
            <Link
              href="/forgot-password"
              className="text-xs font-bold text-[#f8a982] hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <ReuseableShadcnInput
            name="password"
            label=""
            type="password"
            isPassword={true}
            placeholder="••••••••"
            autoComplete="current-password"
            parentClassName="space-y-0"
            inputClassName="bg-white/5 border-white/10 dark:text-white h-12 rounded-xl focus:ring-[#f8a982]/50"
          />
        </div>

        <Button
          type="submit"
          disabled={disabled}
          className="w-full h-12 rounded-xl text-white font-bold transition-all shadow-lg active:scale-[0.98] border-none disabled:opacity-60"
          style={{ background: "linear-gradient(90deg, #FF5E15 0%, #F42AA4 50%, #576BFF 100%)" }}
        >
          {disabled ? "Signing in…" : "Sign In"}
        </Button>
      </div>
    </ReuseableForm>
  );
};

export default LoginForm;
