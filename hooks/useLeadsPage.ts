"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { listLeads } from "@/lib/lead/api";
import type { LeadSort } from "@/lib/lead/api";
import type { Lead } from "@/lib/lead/types";

interface Filters {
  status?: string;
  source?: string;
  tagId?: string;
  q?: string;
  sort?: LeadSort;
  createdFrom?: string;
  createdTo?: string;
}

/**
 * Numbered-page pagination for the leads list (the project standard — pages,
 * not load-more). Fetches one page at a time via `offset` and REPLACES the rows
 * (unlike useLeadsPagination, which accumulates for a Load-more grid). Any
 * filter change resets to page 1.
 */
export function useLeadsPage(filters: Filters, pageSize: number) {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);

  const filtersKey = JSON.stringify(filters);

  // Reset to page 1 whenever the filter set changes (render-time guard rather
  // than an effect, to avoid a double fetch).
  const [prevKey, setPrevKey] = useState(filtersKey);
  if (filtersKey !== prevKey) {
    setPrevKey(filtersKey);
    setPage(1);
  }

  const fetchPage = useCallback(
    async (targetPage: number) => {
      setLoading(true);
      try {
        const res = await listLeads({
          ...filters,
          offset: (targetPage - 1) * pageSize,
          limit: pageSize,
        });
        setLeads(res.items);
        setTotal(res.total);
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to load leads");
      } finally {
        setLoading(false);
      }
    },
    // Keyed on filtersKey (a stable JSON string) rather than the `filters`
    // object, so a new object identity with unchanged values doesn't refetch.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [filtersKey, pageSize]
  );

  useEffect(() => {
    fetchPage(page);
  }, [fetchPage, page]);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return {
    leads,
    total,
    page,
    totalPages,
    loading,
    setPage,
    refetch: () => fetchPage(page),
  };
}
