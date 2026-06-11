"use client";

import { useEffect, useState } from "react";

interface AsyncDataResult<T> {
  data: T | null;
  loading: boolean;
  refetch: () => void;
}

/**
 * Fetch data whenever `key` changes, with `loading` derived from whether a
 * result for the current key has arrived (satisfies react-hooks/set-state-in-effect:
 * state is only set inside promise callbacks, never synchronously in the effect).
 *
 * `key` must encode every input the fetcher reads — the fetcher is intentionally
 * not an effect dependency so callers can pass inline closures.
 *
 * Automatically refetches when the active workspace changes ("workspace-switched"
 * event from WorkspaceDropdown), so pages always show the current workspace's data.
 */
export function useAsyncData<T>(
  fetcher: () => Promise<T>,
  key: string,
  onError?: (err: unknown) => void
): AsyncDataResult<T> {
  const [snapshot, setSnapshot] = useState<{ key: string; tick: number; data: T | null } | null>(null);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const handleSwitch = () => setTick((t) => t + 1);
    window.addEventListener("workspace-switched", handleSwitch);
    // Generic refresh signal, e.g. after creating a record from a layout-level modal
    window.addEventListener("data-refresh", handleSwitch);
    return () => {
      window.removeEventListener("workspace-switched", handleSwitch);
      window.removeEventListener("data-refresh", handleSwitch);
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetcher()
      .then((data) => {
        if (!cancelled) setSnapshot({ key, tick, data });
      })
      .catch((err) => {
        if (cancelled) return;
        setSnapshot({ key, tick, data: null });
        onError?.(err);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- key encodes all fetch inputs
  }, [key, tick]);

  const current = snapshot !== null && snapshot.key === key && snapshot.tick === tick;
  return {
    data: current ? snapshot.data : null,
    loading: !current,
    refetch: () => setTick((t) => t + 1),
  };
}
