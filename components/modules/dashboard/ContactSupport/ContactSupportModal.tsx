"use client";

import React, { useState } from "react";
import { HeadphonesIcon } from "lucide-react";
import ReuseableModal from "@/components/shared/CommonPageComponent/ReuseableModal";
import ContactSupportForm from "./ContactSupportForm";
import ContactSupportSuccess from "./ContactSupportSuccess";

type SupportView = "form" | "success";

interface ContactSupportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ContactSupportModal = ({ isOpen, onClose }: ContactSupportModalProps) => {
  const [view, setView] = useState<SupportView>("form");

  const handleClose = () => {
    setView("form");
    onClose();
  };

  return (
    <ReuseableModal
      isOpen={isOpen}
      onOpenChange={(open) => !open && handleClose()}
      title={
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-violet-100 dark:bg-violet-950/40 flex items-center justify-center">
            <HeadphonesIcon size={15} className="text-violet-600 dark:text-violet-400" />
          </div>
          <span>Contact Support</span>
        </div>
      }
      description={
        view === "form"
          ? "Describe your issue and we'll get back to you within 24 hours."
          : undefined
      }
      showHeader
      showCloseButton
      maxWidth="480px"
      overlayClassName="bg-black/40 backdrop-blur-sm"
    >
      {view === "form" ? (
        <ContactSupportForm onSuccess={() => setView("success")} />
      ) : (
        <ContactSupportSuccess
          onClose={handleClose}
          onSendAnother={() => setView("form")}
        />
      )}
    </ReuseableModal>
  );
};

export default ContactSupportModal;
