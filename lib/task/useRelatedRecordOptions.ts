"use client";

import { useEffect, useState } from "react";
import { listLeads } from "@/lib/lead/api";
import { listAccounts } from "@/lib/account/api";
import { listDeals } from "@/lib/deal/api";
import { toast } from "sonner";

export type RelatedRecordOption = {
    label: string;
    value: string;
};

interface RelatedRecordOptionsResult {
    options: RelatedRecordOption[];
    loading: boolean;
}

const LIMIT_PER_TYPE = 25;

/**
 * Fetches recent leads, accounts, and deals (up to 25 each) in parallel and
 * maps them to select-compatible options.
 *
 * Value encoding:  `"${kind}:${id}"` where kind ∈ lead | account | deal
 * Label format:    `"${name} · ${TypeLabel}"` (e.g. "Acme Corp · Account")
 *
 * Partial failures are tolerated — a failed type is silently skipped so the
 * user still gets the other types. A single toast is shown if ALL three fail.
 *
 * State is only set inside promise callbacks (never synchronously in the effect
 * body) to satisfy the react-hooks/set-state-in-effect lint rule.
 */
export function useRelatedRecordOptions(): RelatedRecordOptionsResult {
    const [options, setOptions] = useState<RelatedRecordOption[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let cancelled = false;

        Promise.all([
            listLeads({ limit: LIMIT_PER_TYPE }).catch(() => null),
            listAccounts({ limit: LIMIT_PER_TYPE }).catch(() => null),
            listDeals({ limit: LIMIT_PER_TYPE }).catch(() => null),
        ]).then(([leadsResult, accountsResult, dealsResult]) => {
            if (cancelled) return;

            const allFailed =
                leadsResult === null && accountsResult === null && dealsResult === null;
            if (allFailed) {
                toast.error("Could not load records for the Related To dropdown.");
                setOptions([]);
                setLoading(false);
                return;
            }

            const mapped: RelatedRecordOption[] = [];

            if (leadsResult) {
                for (const lead of leadsResult.items) {
                    mapped.push({
                        value: `lead:${lead.id}`,
                        label: `${lead.name} · Lead`,
                    });
                }
            }

            if (accountsResult) {
                for (const account of accountsResult.items) {
                    mapped.push({
                        value: `account:${account.id}`,
                        label: `${account.name} · Account`,
                    });
                }
            }

            if (dealsResult) {
                for (const deal of dealsResult.items) {
                    mapped.push({
                        value: `deal:${deal.id}`,
                        label: `${deal.name} · Deal`,
                    });
                }
            }

            setOptions(mapped);
            setLoading(false);
        });

        return () => {
            cancelled = true;
        };
    }, []);

    return { options, loading };
}
