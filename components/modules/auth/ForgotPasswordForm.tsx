/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import ReuseableForm from "@/components/shared/Form/ReuseableForm";
import ReuseableShadcnInput from "@/components/shared/Form/ReuseableShadcnInput";
import { Button } from "@/components/ui/button";

interface ForgotPasswordFormProps {
  onSubmit: (data: any) => void;
}

const ForgotPasswordForm = ({ onSubmit }: ForgotPasswordFormProps) => {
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

        <Button
          type="submit"
          className="w-full h-12 rounded-xl text-white font-bold transition-all shadow-lg active:scale-[0.98] border-none"
          style={{ background: "linear-gradient(90deg, #FF5E15 0%, #F42AA4 50%, #576BFF 100%)" }}
        >
          Send Reset Link
        </Button>
      </div>
    </ReuseableForm>
  );
};

export default ForgotPasswordForm;
