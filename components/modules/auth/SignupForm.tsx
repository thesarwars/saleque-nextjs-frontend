/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";


import ReuseableForm from "@/components/shared/Form/ReuseableForm";
import ReuseableShadcnInput from "@/components/shared/Form/ReuseableShadcnInput";
import ReuseableShadcnPhoneInput from "@/components/shared/Form/ReuseableShadcnPhoneInput";
import PasswordStrengthIndicator from "@/components/shared/Form/PasswordStrengthIndicator";
import { Button } from "@/components/ui/button";

interface SignupFormProps {
  onSubmit: (data: any) => void;
  disabled?: boolean;
  defaultValues?: Record<string, any>;
}

const SignupForm = ({ onSubmit, disabled, defaultValues }: SignupFormProps) => {
  return (
    <ReuseableForm onSubmit={onSubmit} defaultValues={defaultValues}>
      <div className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <ReuseableShadcnInput
            name="firstName"
            label="First Name"
            type="text"
            placeholder="John"
            autoComplete="given-name"
            labelClassName="text-white font-bold"
            inputClassName="bg-white/5 border-white/10 dark:text-white h-12 rounded-xl focus:ring-[#f8a982]/50"
          />
          <ReuseableShadcnInput
            name="middleName"
            label="Middle Name"
            type="text"
            placeholder="M."
            autoComplete="additional-name"
            labelClassName="text-white font-bold"
            inputClassName="bg-white/5 border-white/10 dark:text-white h-12 rounded-xl focus:ring-[#f8a982]/50"
          />
          <ReuseableShadcnInput
            name="lastName"
            label="Last Name"
            type="text"
            placeholder="Doe"
            autoComplete="family-name"
            labelClassName="text-white font-bold"
            inputClassName="bg-white/5 border-white/10 dark:text-white h-12 rounded-xl focus:ring-[#f8a982]/50"
          />
        </div>

        <ReuseableShadcnInput
          name="email"
          label="Email Address"
          type="email"
          placeholder="name@company.com"
          autoComplete="email"
          labelClassName="text-white font-bold"
          inputClassName="bg-white/5 border-white/10 dark:text-white h-12 rounded-xl focus:ring-[#f8a982]/50"
        />

        <ReuseableShadcnPhoneInput
          name="phone"
          label="Phone Number (Optional)"
          placeholder="Enter phone number"
          labelClassName="text-white font-bold"
          parentClassName="space-y-3"
          inputClassName="h-12 rounded-xl"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <ReuseableShadcnInput
            name="password"
            label="Password"
            type="password"
            isPassword={true}
            placeholder="••••••••"
            autoComplete="new-password"
            labelClassName="text-white font-bold"
            inputClassName="bg-white/5 border-white/10 dark:text-white h-12 rounded-xl focus:ring-[#f8a982]/50"
          />
          <ReuseableShadcnInput
            name="confirmPassword"
            label="Confirm Password"
            type="password"
            isPassword={true}
            placeholder="••••••••"
            autoComplete="new-password"
            labelClassName="text-white font-bold"
            inputClassName="bg-white/5 border-white/10 dark:text-white h-12 rounded-xl focus:ring-[#f8a982]/50"
          />
        </div>

        <PasswordStrengthIndicator name="password" />

        <div className="pt-2">
            <p className="text-[10px] text-muted-foreground leading-relaxed">
              By signing up, you agree to our <span className="text-white font-semibold cursor-pointer hover:underline">Terms of Service</span> and <span className="text-white font-semibold cursor-pointer hover:underline">Privacy Policy</span>.
            </p>
        </div>

        <Button
          type="submit"
          disabled={disabled}
          className="w-full h-12 rounded-xl text-white font-bold transition-all shadow-lg active:scale-[0.98] border-none disabled:opacity-60"
          style={{ background: "linear-gradient(90deg, #FF5E15 0%, #F42AA4 50%, #576BFF 100%)" }}
        >
          {disabled ? "Creating account…" : "Create Account"}
        </Button>
      </div>
    </ReuseableForm>
  );
};

export default SignupForm;
