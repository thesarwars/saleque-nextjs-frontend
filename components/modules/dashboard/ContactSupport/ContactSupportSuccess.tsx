"use client";

import React from "react";
import { CheckCircle2 } from "lucide-react";

interface ContactSupportSuccessProps {
  onClose: () => void;
  onSendAnother: () => void;
}

export const ContactSupportSuccess = ({
  onClose,
  onSendAnother,
}: ContactSupportSuccessProps) => {
  return (
    <div className="flex flex-col items-center justify-center text-center px-6 py-10 gap-4">
      <div className="w-14 h-14 rounded-full bg-emerald-100 dark:bg-emerald-950/40 flex items-center justify-center">
        <CheckCircle2 size={28} className="text-emerald-600 dark:text-emerald-400" />
      </div>

      <div>
        <h3 className="text-sm font-bold text-foreground">Message sent!</h3>
        <p className="text-xs text-muted-foreground mt-1.5 max-w-xs leading-relaxed">
          We&apos;ve received your message and will get back to you within{" "}
          <span className="font-semibold text-foreground">24 hours</span>. Check your
          email inbox for our reply.
        </p>
      </div>

      <div className="flex items-center gap-2 mt-1">
        <button
          onClick={onSendAnother}
          className="px-3.5 py-1.5 text-xs font-semibold text-muted-foreground border border-border/60 rounded-lg hover:bg-muted/50 dark:hover:bg-white/5 transition-colors cursor-pointer"
        >
          Send another
        </button>
        <button
          onClick={onClose}
          className="px-3.5 py-1.5 text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors cursor-pointer"
        >
          Done
        </button>
      </div>
    </div>
  );
};

export default ContactSupportSuccess;
