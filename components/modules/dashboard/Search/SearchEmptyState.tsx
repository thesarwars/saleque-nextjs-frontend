import React from "react";
import { SearchX } from "lucide-react";

interface SearchEmptyStateProps {
  query: string;
}

export const SearchEmptyState = ({ query }: SearchEmptyStateProps) => {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-8 text-center">
      <div className="w-12 h-12 rounded-2xl bg-muted/50 dark:bg-white/5 flex items-center justify-center mb-4">
        <SearchX size={22} className="text-muted-foreground" />
      </div>
      <p className="text-sm font-semibold text-foreground">No results found</p>
      <p className="text-xs text-muted-foreground mt-1.5 max-w-xs leading-relaxed">
        No records match{" "}
        <span className="font-semibold text-foreground">&quot;{query}&quot;</span>.
        Try a different keyword or check the spelling.
      </p>
    </div>
  );
};

export default SearchEmptyState;
