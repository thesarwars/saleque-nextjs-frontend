"use client";

import { useState } from "react";
import { useForm, FormProvider, useWatch } from "react-hook-form";
import { toast } from "sonner";
import ReuseableShadcnInput from "@/components/shared/Form/ReuseableShadcnInput";
import DeleteConfirmationModal from "@/components/shared/CommonPageComponent/DeleteConfirmationModal";
import { cn } from "@/lib/utils";
import { deleteAccount } from "@/lib/auth/api";
import { getClientAccessToken } from "@/lib/auth/userProfile";
import { clearSession } from "@/helpers/sessionHelper";

interface DeleteAccountSectionProps {
  userEmail: string;
}

const DeleteAccountSection = ({ userEmail }: DeleteAccountSectionProps) => {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const methods = useForm({
    defaultValues: {
      confirmEmail: "",
      currentPassword: "",
    },
  });

  const confirmEmail = useWatch({
    control: methods.control,
    name: "confirmEmail",
  });
  const isConfirmed = !!userEmail && confirmEmail === userEmail;

  const handleDelete = async () => {
    const token = getClientAccessToken();
    if (!token) {
      toast.error("Session expired — please log in again.");
      return;
    }
    setDeleting(true);
    try {
      await deleteAccount(token, methods.getValues("currentPassword") || undefined);
      toast.success("Your account has been deleted.");
      await clearSession();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete account");
      setDeleting(false);
    }
  };

  return (
    <section className=" pb-20">
      <div className="space-y-4 w-full">
        <h3 className="text-xl font-bold text-foreground dark:text-white tracking-tight">
          Delete Account
        </h3>
        <p className="text-sm text-muted-foreground leading-relaxed max-w-2xl">
          Your account will be deactivated and hidden. If you own an organization with
          other members, transfer ownership first.
        </p>

        <div className="space-y-8 pt-6">
          <FormProvider {...methods}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <ReuseableShadcnInput
                    type="email"
                    name="confirmEmail"
                    label="Confirm your email"
                    placeholder="Confirm Email"
                    labelClassName="text-[12px] font-bold text-muted-foreground uppercase tracking-widest"
                />
                <ReuseableShadcnInput
                    type="password"
                    name="currentPassword"
                    label="Current password"
                    placeholder="Required for password accounts"
                    isPassword
                    autoComplete="current-password"
                    labelClassName="text-[12px] font-bold text-muted-foreground uppercase tracking-widest"
                />
            </div>
          </FormProvider>

          <button
            disabled={!isConfirmed || deleting}
            onClick={() => setConfirmOpen(true)}
            className={cn(
                "px-10 py-3 rounded-xl text-sm font-bold transition-all duration-300",
                isConfirmed && !deleting
                    ? "bg-red-500 text-white hover:bg-red-600 shadow-lg shadow-red-500/20 active:scale-95"
                    : "bg-white dark:bg-[#1a1a1a] border-2  dark:border-white/10 text-muted-foreground cursor-not-allowed opacity-40"
            )}
          >
            {deleting ? "Deleting…" : "Delete Account"}
          </button>
        </div>
      </div>

      <DeleteConfirmationModal
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => {
          setConfirmOpen(false);
          handleDelete();
        }}
        message="This will deactivate your account, sign you out everywhere, and delete any organization where you are the only member. Continue?"
      />
    </section>
  );
};

export default DeleteAccountSection;
