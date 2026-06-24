"use client";

import React, { useState } from "react";
import CaretDown from "@/public/assets/saleque-icons/Dropdown";
import { Action } from "../types";
import ActionItem from "./ActionItem";

interface AISuggestedActionsCardProps {
  actions: Action[];
  /**
   * When provided, renders a "Regenerate" button in the card header.
   * Pass this prop only from pages that support the regenerate affordance
   * (currently the deal detail page — STORY-030). Other detail pages
   * (account, lead, task) must NOT pass this prop so they are unaffected.
   *
   * Live compute is out of scope for MVP; the button is a stub that shows a
   * "coming soon" toast. Wire the real call here once EPIC-12 lands.
   * TODO (EPIC-12): replace the no-op with the actual AI regeneration call.
   */
  onRegenerate?: () => void;
}

const AISuggestedActionsCard = ({ actions, onRegenerate }: AISuggestedActionsCardProps) => {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <div className="flex flex-col w-full">
      <div className="flex items-center justify-between mb-6">
        <div
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-2 group cursor-pointer w-fit select-none"
        >
          <h3 className="text-base font-bold text-foreground dark:text-white tracking-tight group-hover:text-blue-500 transition-colors">
            AI Suggested Actions
          </h3>
          <CaretDown
            width={18} height={18} color="currentColor"
            className={`opacity-40 group-hover:opacity-100 transition-all duration-300 ${isOpen ? "rotate-0" : "-rotate-90"}`}
          />
        </div>

        {/* Regenerate stub — only rendered when the caller opts in (STORY-030).
            Live compute is EPIC-12; this button is a no-op that shows a toast. */}
        {onRegenerate && (
          <button
            type="button"
            onClick={onRegenerate}
            className="flex items-center gap-1 px-2.5 py-1 text-[10px] font-bold text-muted-foreground hover:text-foreground dark:hover:text-white border border-border/40 dark:border-white/10 rounded-lg hover:bg-muted/40 dark:hover:bg-white/5 transition-all active:scale-95"
            aria-label="Regenerate AI suggested actions (coming soon)"
          >
            {/* TODO (EPIC-12): replace stub with real AI regeneration call */}
            Regenerate
          </button>
        )}
      </div>

      <div className={`grid transition-all duration-300 ease-in-out ${isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
        <div className="overflow-hidden">
          <div className="bg-white dark:bg-[#111111] border border-border/50 dark:border-white/5 rounded-2xl shadow-sm divide-y divide-white/10 overflow-hidden">
            {actions.length > 0 ? (
              actions.map((action) => (
                <ActionItem key={action.id} action={action} />
              ))
            ) : (
              <div className="p-10 text-center text-muted-foreground italic text-sm">
                No suggestions available
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AISuggestedActionsCard;
