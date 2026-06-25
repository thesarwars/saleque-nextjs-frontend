"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, Trash2 } from "lucide-react";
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
import { deleteDeal } from "@/lib/deal/api";
import type { Deal } from "@/lib/deal/types";
import { usePermission } from "@/lib/permissions/usePermission";

interface DealActionsDropdownProps {
  deal: Deal;
  /** Called after a successful delete (in addition to the global data-refresh). */
  onDeleted?: () => void;
  triggerClassName?: string;
  /**
   * Render just a delete (trash) icon instead of the full ⋮ menu. Used on the
   * Kanban card, where clicking the card already opens the detail page so a
   * "View details" menu item is redundant.
   */
  asIcon?: boolean;
}

/**
 * Actions menu for a deal card / table row (View, Delete).
 *
 * The trigger stops pointer/click propagation so it works when nested inside a
 * draggable card and a navigating <Link> (dnd-kit listens on pointerdown, and a
 * bubbling click would otherwise follow the card link).
 */
export function DealActionsDropdown({ deal, onDeleted, triggerClassName, asIcon }: DealActionsDropdownProps) {
  const router = useRouter();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  // Backend allows delete via delete:deal:own (owner) or delete:deal:workspace (manager).
  // null = still loading; treat as allowed so the menu doesn't flash away on refresh.
  const p1 = usePermission("delete:deal:workspace");
  const p2 = usePermission("delete:deal:own");
  const canDelete = p1 === false && p2 === false ? false : (p1 || p2);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteDeal(deal.id);
      toast.success("Deal deleted");
      setConfirmOpen(false);
      // Reuse the shared refresh plumbing the list/board already listen for.
      window.dispatchEvent(new Event("data-refresh"));
      onDeleted?.();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete deal");
    } finally {
      setDeleting(false);
    }
  };

  // Prevent the card's drag listeners and link navigation from firing.
  const stop = (e: React.SyntheticEvent) => {
    e.stopPropagation();
    e.preventDefault();
  };

  // Icon-only variant: a single delete button (no dropdown / no View item).
  // With no delete permission there's nothing to show.
  const deleteDialog = (
    <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
      <DialogContent
        className="max-w-sm"
        onClick={(e) => e.stopPropagation()}
        onPointerDown={(e) => e.stopPropagation()}
      >
        <DialogHeader>
          <DialogTitle>Move to Trash</DialogTitle>
          <DialogDescription>
            Move{" "}
            <span className="font-semibold text-foreground dark:text-white">
              &quot;{deal.name}&quot;
            </span>{" "}
            to trash? You can restore it from the Trash page within 30 days.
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
  );

  if (asIcon) {
    if (!canDelete) return null;
    return (
      <>
        <button
          type="button"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            stop(e);
            setConfirmOpen(true);
          }}
          className={
            triggerClassName ??
            "text-gray-400 hover:text-red-500 transition-colors p-1 shrink-0"
          }
          aria-label="Move to Trash"
        >
          <Trash2 className="w-4.5 h-4.5" />
        </button>
        {deleteDialog}
      </>
    );
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={stop}
            className={
              triggerClassName ??
              "text-gray-400 hover:text-gray-600 dark:hover:text-white transition-colors p-1 shrink-0"
            }
            aria-label="Deal actions"
          >
            <DotsThreeVertical width={20} height={20} color="currentColor" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          className="w-40"
          // The menu is portaled, but React synthetic events still bubble through
          // the component tree into the card's <Link>/drag listeners — stop them here.
          onClick={(e) => e.stopPropagation()}
          onPointerDown={(e) => e.stopPropagation()}
        >
          <DropdownMenuItem
            onSelect={(e) => {
              e.preventDefault();
              router.push(`/deal/${deal.id}`);
            }}
          >
            <Eye className="w-4 h-4 mr-2" />
            View details
          </DropdownMenuItem>
          {canDelete && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onSelect={(e) => {
                  e.preventDefault();
                  setConfirmOpen(true);
                }}
                className="text-destructive focus:text-destructive"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Move to Trash
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      {deleteDialog}
    </>
  );
}

export default DealActionsDropdown;
