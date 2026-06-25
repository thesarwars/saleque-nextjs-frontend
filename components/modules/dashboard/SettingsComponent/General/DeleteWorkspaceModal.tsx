"use client";

import { useState } from "react";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import ReuseableModal from "@/components/shared/CommonPageComponent/ReuseableModal";

interface DeleteWorkspaceModalProps {
  isOpen: boolean;
  workspaceName: string;
  isDeleting: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

const DeleteWorkspaceModal = ({
  isOpen,
  workspaceName,
  isDeleting,
  onClose,
  onConfirm,
}: DeleteWorkspaceModalProps) => {
  const [inputValue, setInputValue] = useState("");
  const expected = `delete ${workspaceName}`;
  const isConfirmed = inputValue === expected;

  const handleClose = () => {
    setInputValue("");
    onClose();
  };

  const handleConfirm = () => {
    if (!isConfirmed) return;
    onConfirm();
  };

  return (
    <ReuseableModal
      isOpen={isOpen}
      onOpenChange={(open) => !open && handleClose()}
      title={
        <div className="flex items-center gap-2 text-red-500">
          <AlertTriangle size={20} />
          <span>Delete Workspace</span>
        </div>
      }
      maxWidth="480px"
    >
      <div className="p-6 space-y-5">
        <p className="text-sm text-muted-foreground leading-relaxed">
          This will permanently delete the{" "}
          <span className="font-semibold text-foreground dark:text-white">
            {workspaceName}
          </span>{" "}
          workspace along with all its data. This action{" "}
          <span className="font-semibold text-red-500">cannot be undone</span>.
        </p>

        <div className="space-y-2">
          <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest">
            Type{" "}
            <span className="text-foreground dark:text-white font-mono">
              delete {workspaceName}
            </span>{" "}
            to confirm
          </label>
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder={expected}
            autoFocus
            className="w-full rounded-xl border border-border dark:border-white/10 bg-transparent px-4 py-2.5 text-sm text-foreground dark:text-white placeholder:text-muted-foreground/50 outline-none focus:ring-1 focus:ring-red-500/50 transition-all"
          />
        </div>

        <div className="flex justify-end gap-3 pt-1">
          <Button
            variant="outline"
            onClick={handleClose}
            disabled={isDeleting}
            className="rounded-xl px-6 border-border dark:border-white/10"
          >
            Cancel
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={!isConfirmed || isDeleting}
            className="bg-red-500 hover:bg-red-600 text-white rounded-xl px-6 shadow-lg shadow-red-500/20 disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none"
          >
            {isDeleting ? "Deleting…" : "Delete Workspace"}
          </Button>
        </div>
      </div>
    </ReuseableModal>
  );
};

export default DeleteWorkspaceModal;
