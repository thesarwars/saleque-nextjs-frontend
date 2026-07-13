"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface NumberedPaginationProps {
  /** 1-based current page. */
  page: number;
  /** Total number of pages (>= 1). */
  totalPages: number;
  onPageChange: (page: number) => void;
  /** Disable all controls (e.g. while a page is loading). */
  disabled?: boolean;
  className?: string;
}

const ELLIPSIS = "…";

/**
 * Build the page list: always first + last, a window around the current page,
 * and an ellipsis where numbers are skipped. e.g. 1 2 3 … 31 32.
 */
function pageItems(page: number, totalPages: number): (number | typeof ELLIPSIS)[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const items: (number | typeof ELLIPSIS)[] = [1];
  const start = Math.max(2, page - 1);
  const end = Math.min(totalPages - 1, page + 1);
  if (start > 2) items.push(ELLIPSIS);
  for (let p = start; p <= end; p++) items.push(p);
  if (end < totalPages - 1) items.push(ELLIPSIS);
  items.push(totalPages);
  return items;
}

/**
 * Numbered page pagination (1 2 3 … N) with prev/next. The project's list
 * standard — numbered pages, not infinite scroll or load-more.
 */
export default function NumberedPagination({
  page,
  totalPages,
  onPageChange,
  disabled = false,
  className,
}: NumberedPaginationProps) {
  if (totalPages <= 1) return null;

  const go = (p: number) => {
    const clamped = Math.min(Math.max(1, p), totalPages);
    if (clamped !== page) onPageChange(clamped);
  };

  const btn =
    "h-8 min-w-8 px-2 rounded-md border text-xs font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed";
  const idle =
    "border-border/50 dark:border-white/10 text-muted-foreground hover:bg-muted dark:hover:bg-white/5";

  return (
    <nav
      aria-label="Pagination"
      className={cn("flex items-center justify-center gap-1", className)}
    >
      <button
        type="button"
        aria-label="Previous page"
        disabled={disabled || page <= 1}
        onClick={() => go(page - 1)}
        className={cn(btn, idle, "flex items-center")}
      >
        <ChevronLeft className="w-3.5 h-3.5" />
      </button>

      {pageItems(page, totalPages).map((item, i) =>
        item === ELLIPSIS ? (
          <span
            key={`gap-${i}`}
            className="h-8 min-w-8 px-1 flex items-center justify-center text-xs text-muted-foreground select-none"
          >
            {ELLIPSIS}
          </span>
        ) : (
          <button
            key={item}
            type="button"
            aria-label={`Page ${item}`}
            aria-current={item === page ? "page" : undefined}
            disabled={disabled}
            onClick={() => go(item)}
            className={cn(
              btn,
              item === page
                ? "border-primary bg-primary text-primary-foreground font-semibold"
                : idle
            )}
          >
            {item}
          </button>
        )
      )}

      <button
        type="button"
        aria-label="Next page"
        disabled={disabled || page >= totalPages}
        onClick={() => go(page + 1)}
        className={cn(btn, idle, "flex items-center")}
      >
        <ChevronRight className="w-3.5 h-3.5" />
      </button>
    </nav>
  );
}
