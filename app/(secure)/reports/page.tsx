"use client";

import { Can } from "@/components/shared/Can";
import { ReportsList } from "@/components/modules/dashboard/ReportsComponent/ReportsList";

// ─── No-access fallback ───────────────────────────────────────────────────────

function NoAccessFallback() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 text-center p-6">
      <div className="p-3 bg-muted/40 rounded-full">
        <svg
          className="w-8 h-8 text-muted-foreground"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
          />
        </svg>
      </div>
      <div>
        <h2 className="text-xl font-semibold text-foreground mb-1">Access Restricted</h2>
        <p className="text-sm text-muted-foreground max-w-xs">
          You do not have permission to view Reports for this workspace. Contact your
          workspace admin to request access.
        </p>
      </div>
    </div>
  );
}

// ─── Exported page — permission-gated ────────────────────────────────────────

export default function ReportsPage() {
  return (
    <Can perm="read:report:workspace" fallback={<NoAccessFallback />}>
      <ReportsList />
    </Can>
  );
}
