"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { getCsvJob } from "@/lib/csvio/api"
import type { CsvJob } from "@/lib/csvio/types"

const POLL_INTERVAL_MS = 3000

export function useCsvJobPolling(jobId: string | null): {
  job: CsvJob | null
  loading: boolean
  error: Error | null
  reset: () => void
} {
  const [job, setJob] = useState<CsvJob | null>(null)
  const [error, setError] = useState<Error | null>(null)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const mountedRef = useRef(true)
  // pollRef lets the timer callback always see the latest version of the poll function
  const pollRef = useRef<((id: string) => Promise<void>) | null>(null)

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [])

  // Keep pollRef in sync — no-dep effect, runs once on mount
  useEffect(() => {
    pollRef.current = async (id: string) => {
      try {
        const result = await getCsvJob(id)
        if (!mountedRef.current) return
        setJob(result)
        if (result.status === "pending" || result.status === "running") {
          timerRef.current = setTimeout(() => {
            void pollRef.current?.(id)
          }, POLL_INTERVAL_MS)
        }
      } catch (err) {
        if (!mountedRef.current) return
        setError(err instanceof Error ? err : new Error("Failed to fetch job status"))
      }
    }
  }, [])

  useEffect(() => {
    if (!jobId) return
    void pollRef.current?.(jobId)
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current)
        timerRef.current = null
      }
    }
  }, [jobId])

  const reset = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current)
      timerRef.current = null
    }
    setJob(null)
    setError(null)
  }, [])

  // loading = job is enqueued but not yet settled
  const loading = !!jobId && (!job || job.status === "pending" || job.status === "running")

  return { job, loading, error, reset }
}
