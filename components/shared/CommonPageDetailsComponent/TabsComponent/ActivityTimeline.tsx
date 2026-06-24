"use client";

import React, { useState, useCallback } from "react";
import Plus from "@/public/assets/saleque-icons/Plus";
import { Activity } from "../types";
import ActivityItem from "./ActivityItem";
import AddActivityModal from "../AddActivityModal";

interface ActivityTimelineProps {
  timeline: Activity[];
  /** Record this timeline belongs to; enables saving from the Add Activity modal. */
  parentKind?: "lead" | "account" | "deal" | "task";
  parentId?: string;
  /** Called after an activity is saved so the parent can refetch. */
  onActivityAdded?: () => void;
}

const ActivityTimelineInner = ({ timeline, parentKind, parentId, onActivityAdded }: ActivityTimelineProps) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const openModal = useCallback(() => setIsModalOpen(true), []);
  const closeModal = useCallback(() => setIsModalOpen(false), []);

  return (
    <div className="flex flex-col gap-5 h-full">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-foreground dark:text-white tracking-tight">
          Activity Timeline
        </h2>
        <button 
          onClick={openModal}
          className="flex items-center gap-2 text-xs font-bold text-blue-500 hover:text-blue-400 transition-colors p-1.5 rounded-lg hover:bg-blue-500/10 active:scale-95"
        >
          <Plus width={15} height={15} color="currentColor" />
          Add Activity
        </button>
      </div>

      <div className="bg-white dark:bg-[#111111] border border-border/50 dark:border-white/5 rounded-2xl p-8 relative overflow-hidden shadow-sm flex-1 h-full min-h-[600px]">
        <div className="flex flex-col gap-10">
          {timeline.length > 0 ? (
            timeline.map((item, index) => (
              <ActivityItem 
                key={item.id} 
                item={item} 
                isLast={index === timeline.length - 1} 
              />
            ))
          ) : (
            <div className="text-center py-10 text-muted-foreground font-medium italic">
              No activity recorded yet
            </div>
          )}
        </div>
      </div>

      <AddActivityModal
        isOpen={isModalOpen}
        onClose={closeModal}
        parentKind={parentKind}
        parentId={parentId}
        onSuccess={() => onActivityAdded?.()}
      />
    </div>
  );
};

export const ActivityTimeline = React.memo(ActivityTimelineInner);
