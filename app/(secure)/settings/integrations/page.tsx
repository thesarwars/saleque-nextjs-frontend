"use client";

import { Can } from "@/components/shared/Can";
import IntegrationsComponent from "@/components/modules/dashboard/IntegrationsComponent/IntegrationsComponent";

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
            d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
          />
        </svg>
      </div>
      <div>
        <h2 className="text-xl font-semibold text-foreground mb-1">
          Access Restricted
        </h2>
        <p className="text-sm text-muted-foreground max-w-xs">
          You do not have permission to view Integrations for this workspace.
          Contact your workspace admin to request access.
        </p>
      </div>
    </div>
  );
}

// ─── Integrations settings page ───────────────────────────────────────────────

export default function IntegrationsPage() {
  return (
    <Can perm="read:integration:workspace" fallback={<NoAccessFallback />}>
      <IntegrationsComponent />
    </Can>
  );
}
