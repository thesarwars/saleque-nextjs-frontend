import React from "react";
import { Trash2 } from "lucide-react";

interface TrashEmptyStateProps {
  isFiltered?: boolean;
}

export const TrashEmptyState = ({ isFiltered = false }: TrashEmptyStateProps) => {
  return (
    <div className="flex-1 flex flex-col items-center justify-center p-12 text-center min-h-[320px]">
      <div className="w-14 h-14 rounded-2xl bg-muted/50 dark:bg-white/5 flex items-center justify-center mb-4">
        <Trash2 size={24} className="text-muted-foreground" />
      </div>
      <p className="text-sm font-semibold text-foreground">
        {isFiltered ? "No matching items" : "Trash is empty"}
      </p>
      <p className="text-xs text-muted-foreground mt-1.5 max-w-xs leading-relaxed">
        {isFiltered
          ? "Try adjusting your filter or search query."
          : "Deleted records will appear here and are permanently removed after 30 days."}
      </p>
    </div>
  );
};

export default TrashEmptyState;
