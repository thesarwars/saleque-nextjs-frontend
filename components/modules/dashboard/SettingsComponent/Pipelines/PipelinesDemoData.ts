// Pipeline UI types now live in lib/pipeline/types.ts (backed by the real API).
// This re-export keeps existing component imports working.
export type { Pipeline, PipelineStatus } from "@/lib/pipeline/types";
