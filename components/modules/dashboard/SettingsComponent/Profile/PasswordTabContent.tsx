"use client";

import { FieldValues, SubmitHandler } from "react-hook-form";
import { toast } from "sonner";
import ReuseableShadcnInput from "@/components/shared/Form/ReuseableShadcnInput";
import ReuseableForm from "@/components/shared/Form/ReuseableForm";

const PasswordTabContent = () => {
    const onSubmit: SubmitHandler<FieldValues> = (data) => {
        if (data.newPassword !== data.confirmPassword) {
            toast.error("New password and confirm password do not match!");
            return;
        }
        toast.success("Password updated successfully!");
    };

    const sectionTitleClass = "text-[14px] font-bold text-foreground dark:text-white uppercase tracking-widest leading-none";
    const sectionDescClass = "text-muted-foreground text-xs mt-2";
    const buttonStyle = { backgroundColor: "#f8a982" };
    const buttonClass = "px-8 py-3 text-black text-sm font-bold rounded-xl hover:opacity-90 transition-all active:scale-95 shadow-lg shadow-black/10";

    return (
        <div className="space-y-12 animate-in fade-in slide-in-from-bottom-2 duration-500">
            <ReuseableForm onSubmit={onSubmit}>
                {/* Change Password Section */}
                <section className="space-y-8 pb-6">
                    <div className="flex flex-col gap-1">
                        <h3 className={sectionTitleClass}>Change Password</h3>
                        <p className={sectionDescClass}>Make sure it&apos;s at least 6 characters.</p>
                    </div>

                    <div className="flex flex-col gap-6 max-w-2xl">
                        <ReuseableShadcnInput
                            type="password"
                            name="currentPassword"
                            label="Current Password"
                            placeholder="Enter current password"
                        />
                        <ReuseableShadcnInput
                            type="password"
                            name="newPassword"
                            label="New Password"
                            placeholder="Enter new password"
                        />
                        <ReuseableShadcnInput
                            type="password"
                            name="confirmPassword"
                            label="Confirm Password"
                            placeholder="Confirm password"
                        />
                    </div>

                    <div className="flex justify-start mt-8">
                        <button type="submit" style={buttonStyle} className={buttonClass}>
                            Update
                        </button>
                    </div>
                </section>
            </ReuseableForm>

            <hr className="border-border/50 dark:border-white/5" />

            {/* Multi-Factor Authentication Section */}
            <section className="space-y-8 py-6">
                <div className="flex flex-col gap-1">
                    <h3 className={sectionTitleClass}>Multi-Factor Authentication</h3>
                    <p className={sectionDescClass}>
                        Multi-factor authentication enhances your account security by introducing an extra verification step during login.
                    </p>
                </div>

                <div className="flex justify-start">
                    <button
                        type="button"
                        style={buttonStyle}
                        className={buttonClass}
                        onClick={() => toast.info("MFA configuration coming soon...")}
                    >
                        Configure
                    </button>
                </div>
            </section>
        </div>
    );
};

export default PasswordTabContent;
