"use client";

import React, { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import DotsThreeVertical from "@/public/assets/saleque-icons/DotsThreeVertical";
import { deleteLead } from "@/lib/lead/api";
import type { Lead } from "@/lib/lead/types";
import { usePermission } from "@/lib/permissions/usePermission";

interface LeadActionsDropdownProps {
  lead: Lead;
  onEdit: (lead: Lead) => void;
  onDeleted: () => void;
  triggerClassName?: string;
}

export function LeadActionsDropdown({ lead, onEdit, onDeleted, triggerClassName }: LeadActionsDropdownProps) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const canEdit = usePermission("update:lead:workspace");
  const canDelete = usePermission("delete:lead:workspace");

  // No edit/delete permission → no actions menu at all.
  if (!canEdit && !canDelete) return null;

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteLead(lead.id);
      toast.success("Lead deleted");
      setConfirmOpen(false);
      onDeleted();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete lead");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button className={triggerClassName ?? "p-1.5 text-foreground/50 dark:text-white/60 hover:text-foreground dark:hover:text-white hover:bg-muted dark:hover:bg-white/10 rounded-md transition-all"}>
            <DotsThreeVertical width={18} height={18} color="currentColor" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-36">
          {canEdit && (
            <DropdownMenuItem onClick={() => onEdit(lead)}>
              <Pencil className="w-4 h-4 mr-2" />
              Edit
            </DropdownMenuItem>
          )}
          {canEdit && canDelete && <DropdownMenuSeparator />}
          {canDelete && (
            <DropdownMenuItem
              onSelect={(e) => { e.preventDefault(); setConfirmOpen(true); }}
              className="text-destructive focus:text-destructive"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Move to Trash
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Move to Trash</DialogTitle>
            <DialogDescription>
              Move <span className="font-semibold text-foreground dark:text-white">&quot;{lead.name}&quot;</span> to trash? You can restore it from the Trash page within 30 days.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-3 mt-2">
            <Button variant="outline" onClick={() => setConfirmOpen(false)} disabled={deleting}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDelete} disabled={deleting}>
              {deleting ? "Moving…" : "Move to Trash"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
