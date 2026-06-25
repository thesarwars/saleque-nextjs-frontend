"use client";

import React from "react";
import ReuseableModal from "./ReuseableModal";
import { Button } from "@/components/ui/button";
import { AlertTriangle } from "lucide-react";

interface DeleteConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  message?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  isLoading?: boolean;
}

const DeleteConfirmationModal = ({
  isOpen,
  onClose,
  onConfirm,
  title = "Move to Trash",
  message = "Move this item to trash? You can restore it from the Trash page within 30 days.",
  confirmLabel = "Move to Trash",
  cancelLabel = "Cancel",
  isLoading = false,
}: DeleteConfirmationModalProps) => {
  return (
    <ReuseableModal
      isOpen={isOpen}
      onOpenChange={(open) => !open && onClose()}
      title={
        <div className="flex items-center gap-2 text-red-500">
          <AlertTriangle size={24} />
          <span>{title}</span>
        </div>
      }
      maxWidth="450px"
    >
      <div className="p-6">
        <p className="text-muted-foreground mb-8">
          {message}
        </p>

        <div className="flex justify-end gap-3">
          <Button
            variant="outline"
            onClick={onClose}
            disabled={isLoading}
            className="rounded-xl px-6 border-border dark:border-white/10"
          >
            {cancelLabel}
          </Button>
          <Button
            onClick={onConfirm}
            disabled={isLoading}
            className="bg-red-500 hover:bg-red-600 text-white rounded-xl px-6 shadow-lg shadow-red-500/20"
          >
            {isLoading ? "Moving…" : confirmLabel}
          </Button>
        </div>
      </div>
    </ReuseableModal>
  );
};

export default DeleteConfirmationModal;
