"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Copy, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getActiveWorkspaceId } from "@/lib/auth/userProfile";
import { getForwardingAddress } from "@/lib/workspace/api";

type Status = "idle" | "loading" | "success" | "error";

const ForwardingAddressSection = () => {
  const [address, setAddress] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>("loading");
  const [copied, setCopied] = useState(false);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const workspaceId = getActiveWorkspaceId();
    const fetchPromise = workspaceId
      ? getForwardingAddress(workspaceId)
      : Promise.reject(new Error("no-workspace"));
    fetchPromise
      .then((data) => {
        if (cancelled) return;
        setAddress(data.forwarding_address);
        setStatus("success");
      })
      .catch(() => {
        if (cancelled) return;
        setStatus("error");
        if (workspaceId) toast.error("Failed to load forwarding address");
      });
    return () => {
      cancelled = true;
    };
  }, [retryKey]);

  useEffect(() => {
    const reload = () => setRetryKey((k) => k + 1);
    window.addEventListener("workspace-switched", reload);
    window.addEventListener("data-refresh", reload);
    return () => {
      window.removeEventListener("workspace-switched", reload);
      window.removeEventListener("data-refresh", reload);
    };
  }, []);

  const handleCopy = () => {
    if (!address) return;
    navigator.clipboard
      .writeText(address)
      .then(() => {
        setCopied(true);
        toast.success("Forwarding address copied to clipboard");
        setTimeout(() => setCopied(false), 2000);
      })
      .catch(() => {
        toast.error("Failed to copy to clipboard");
      });
  };

  const handleRetry = () => setRetryKey((k) => k + 1);

  return (
    <section className="space-y-6 pt-8 pb-8 border-b border-border/50">
      <div>
        <h3 className="text-[13px] font-bold text-foreground dark:text-white uppercase tracking-widest">
          Email Forwarding
        </h3>
        <p className="mt-2 text-sm text-muted-foreground">
          Forward inbound email to this address to automatically capture it in
          Saleque. Configure your email client or MTA to forward to:
        </p>
      </div>

      {status === "loading" && (
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 border-2 border-[#f8a982] border-t-transparent rounded-full animate-spin" />
          <span className="text-sm text-muted-foreground">
            Loading forwarding address&hellip;
          </span>
        </div>
      )}

      {status === "error" && (
        <div className="flex items-center gap-3">
          <p className="text-sm text-destructive">
            Could not load forwarding address.
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleRetry}
          >
            Retry
          </Button>
        </div>
      )}

      {status === "success" && address && (
        <div className="flex items-center gap-3">
          <div className="flex-1 min-w-0 bg-muted/50 border border-border rounded-xl px-4 py-2.5">
            <span className="text-sm font-mono text-foreground break-all select-all">
              {address}
            </span>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleCopy}
            className="shrink-0 flex items-center gap-1.5 rounded-xl"
            aria-label="Copy forwarding address"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-green-500" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>Copy</span>
              </>
            )}
          </Button>
        </div>
      )}
    </section>
  );
};

export default ForwardingAddressSection;
