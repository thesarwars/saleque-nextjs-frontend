"use client";

import React, { useState } from "react";
import { toast } from "sonner";
import ReuseableModal from "@/components/shared/CommonPageComponent/ReuseableModal";
import { winDeal, loseDeal } from "@/lib/deal/api";
import { DealConflict } from "@/lib/deal/types";
import type { Deal } from "@/lib/deal/types";

// ─── Types ────────────────────────────────────────────────────────────────────

export type WinLoseMode = "win" | "lose";

interface WinLoseModalProps {
  /** null means closed */
  mode: WinLoseMode | null;
  deal: Deal;
  onClose: () => void;
  onSuccess: (updated: Deal) => void;
}

// ─── Component ────────────────────────────────────────────────────────────────

/**
 * Small modal that captures an optional close_reason for Win and a required
 * close_reason for Lose, then calls winDeal / loseDeal.
 *
 * Error handling:
 * - 409 DealConflict → toast asking user to refresh.
 * - 422 with a reference to /settings/pipelines → toast with hint link.
 * - Any other error → generic toast with the server message.
 */
export const WinLoseModal = ({ mode, deal, onClose, onSuccess }: WinLoseModalProps) => {
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const isWin = mode === "win";
  const isOpen = mode !== null;

  // Lose requires a non-empty reason; Win it is optional.
  const canSubmit = isWin ? true : reason.trim().length > 0;

  const handleClose = () => {
    if (submitting) return;
    setReason("");
    onClose();
  };

  const handleSubmit = async () => {
    if (!canSubmit || !mode) return;
    setSubmitting(true);
    try {
      let updated: Deal;
      if (mode === "win") {
        updated = await winDeal(
          deal.id,
          reason.trim() ? { close_reason: reason.trim() } : {},
          deal.updatedAt,
        );
      } else {
        updated = await loseDeal(
          deal.id,
          { close_reason: reason.trim() },
          deal.updatedAt,
        );
      }
      toast.success(mode === "win" ? "Deal marked as Won!" : "Deal marked as Lost.");
      setReason("");
      onSuccess(updated);
    } catch (err) {
      if (err instanceof DealConflict) {
        toast.error("This deal was updated by someone else. Please refresh the page and try again.");
      } else if (err instanceof Error) {
        // Backend returns a 422 with a message directing to /settings/pipelines when
        // the pipeline has no terminal stage configured.
        const msg = err.message;
        if (msg.toLowerCase().includes("terminal") || msg.toLowerCase().includes("pipeline")) {
          toast.error(
            `${msg} — Go to Settings › Pipelines to configure terminal stages.`,
            { duration: 8000 },
          );
        } else {
          toast.error(msg || "Something went wrong. Please try again.");
        }
      } else {
        toast.error("Something went wrong. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const titleText = isWin ? "Mark Deal as Won" : "Mark Deal as Lost";
  const descriptionText = isWin
    ? "Optionally add a close reason before marking this deal as won."
    : "Explain why this deal was lost. A reason is required.";
  const submitLabel = isWin ? "Mark as Won" : "Mark as Lost";
  const submitClassName = isWin
    ? "px-4 py-2 text-xs font-bold text-white bg-emerald-500 hover:bg-emerald-600 rounded-lg transition-all disabled:opacity-50"
    : "px-4 py-2 text-xs font-bold text-white bg-red-500 hover:bg-red-600 rounded-lg transition-all disabled:opacity-50";

  return (
    <ReuseableModal
      isOpen={isOpen}
      onOpenChange={(open) => { if (!open) handleClose(); }}
      title={titleText}
      description={descriptionText}
      maxWidth="440px"
    >
      <div className="p-6 pt-4 flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="win-lose-reason"
            className="text-xs font-bold text-muted-foreground uppercase tracking-widest"
          >
            Close Reason{!isWin && <span className="text-red-500 ml-0.5">*</span>}
          </label>
          <textarea
            id="win-lose-reason"
            rows={3}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder={
              isWin
                ? "Optional — e.g. signed contract, verbal agreement…"
                : "Required — e.g. budget cut, went with competitor…"
            }
            className="w-full resize-none rounded-lg border border-border dark:border-white/20 bg-transparent text-foreground dark:text-white text-sm placeholder:text-muted-foreground/60 px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500/40 transition-shadow"
            autoFocus
            disabled={submitting}
          />
          {!isWin && reason.trim().length === 0 && (
            <p className="text-[11px] text-muted-foreground">
              A close reason is required to mark this deal as lost.
            </p>
          )}
        </div>

        <div className="flex items-center gap-3 justify-end pt-1">
          <button
            type="button"
            onClick={handleClose}
            disabled={submitting}
            className="px-4 py-2 text-xs font-bold text-muted-foreground hover:text-foreground dark:hover:text-white border border-border/50 dark:border-white/20 rounded-lg hover:bg-white/5 transition-all disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={!canSubmit || submitting}
            className={submitClassName}
          >
            {submitting ? "Saving…" : submitLabel}
          </button>
        </div>
      </div>
    </ReuseableModal>
  );
};

export default WinLoseModal;
