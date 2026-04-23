"use client";


import { useForm, FormProvider, useWatch } from "react-hook-form";
import ReuseableShadcnInput from "@/components/shared/Form/ReuseableShadcnInput";
import { cn } from "@/lib/utils";

interface DeleteAccountSectionProps {
  userEmail: string;
}

const DeleteAccountSection = ({ userEmail }: DeleteAccountSectionProps) => {
  const methods = useForm({
    defaultValues: {
      confirmEmail: "",
    },
  });

  const confirmEmail = useWatch({
    control: methods.control,
    name: "confirmEmail",
  });
  const isConfirmed = confirmEmail === userEmail;

  return (
    <section className=" pb-20">
      <div className="space-y-4 w-full">
        <h3 className="text-xl font-bold text-foreground dark:text-white tracking-tight">
          Delete Account
        </h3>
        <p className="text-sm text-muted-foreground leading-relaxed max-w-2xl">
          Deleting your account and all associated data is permanent and cannot be undone. 
          <button className="text-blue-500 hover:text-blue-400 hover:underline ml-1">Learn more.</button>
        </p>

        <div className="space-y-8 pt-6">
          <FormProvider {...methods}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <ReuseableShadcnInput 
                    type="email"
                    name="confirmEmail"
                    label="Delete your account and account data"
                    placeholder="Confirm Email"
                    labelClassName="text-[12px] font-bold text-muted-foreground uppercase tracking-widest"
                    // inputClassName="bg-white dark:bg-[#111111]/50 border-border/50 dark:border-white/10 rounded-xl h-12"
                />
            </div>
          </FormProvider>

          <button 
            disabled={!isConfirmed}
            className={cn(
                "px-10 py-3 rounded-xl text-sm font-bold transition-all duration-300",
                isConfirmed 
                    ? "bg-red-500 text-white hover:bg-red-600 shadow-lg shadow-red-500/20 active:scale-95" 
                    : "bg-white dark:bg-[#1a1a1a] border-2  dark:border-white/10 text-muted-foreground cursor-not-allowed opacity-40"
            )}
          >
            Delete Account
          </button>
        </div>
      </div>
    </section>
  );
};

export default DeleteAccountSection;
