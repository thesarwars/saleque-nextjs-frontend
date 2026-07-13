"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { listAccounts } from "@/lib/account/api";
import type { Account } from "@/lib/account/types";

interface Filters {
  status?: string;
  industry?: string;
  segment?: string;
  region?: string;
  tagId?: string;
  q?: string;
  sort?: "updated_at" | "name" | "last_activity";
}

/**
 * Numbered-page pagination for the accounts list (the project standard — pages,
 * not load-more; mirrors useLeadsPage/useDealsPage). Fetches one page at a time
 * via `offset` and REPLACES the rows (unlike useAccountsPagination, which
 * accumulates for the grid's Load-more). Any filter change resets to page 1.
 */
export function useAccountsPage(filters: Filters, pageSize: number) {
  const [accounts, setAccounts] = useState<Account[]>([]);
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
        const res = await listAccounts({
          ...filters,
          offset: (targetPage - 1) * pageSize,
          limit: pageSize,
        });
        setAccounts(res.items);
        setTotal(res.total);
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to load accounts");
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
    accounts,
    total,
    page,
    totalPages,
    loading,
    setPage,
    refetch: () => fetchPage(page),
  };
}
