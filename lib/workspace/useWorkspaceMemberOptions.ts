"use client";

import { useEffect, useState } from "react";
import { listMembers } from "@/lib/workspace/api";
import { getActiveWorkspaceId } from "@/lib/auth/userProfile";
import { toast } from "sonner";

export type MemberSelectOption = {
    label: string;
    value: string;
};

interface WorkspaceMemberOptionsResult {
    options: MemberSelectOption[];
    loading: boolean;
}

/**
 * Fetches the active workspace's member list on mount and maps each member to
 * a select-compatible option: `{ label: full_name || email, value: user_id }`.
 *
 * Pending invites (no user_id) are excluded.
 * On fetch failure the hook returns an empty options array and shows a toast.
 * Automatically re-fetches when the "workspace-switched" event fires.
 *
 * State is only set inside promise callbacks (never synchronously in the effect
 * body) to satisfy the react-hooks/set-state-in-effect lint rule.
 */
export function useWorkspaceMemberOptions(): WorkspaceMemberOptionsResult {
    const [options, setOptions] = useState<MemberSelectOption[]>([]);
    const [loading, setLoading] = useState(true);
    const [workspaceId, setWorkspaceId] = useState<string>(() => getActiveWorkspaceId());

    useEffect(() => {
        const sync = () => setWorkspaceId(getActiveWorkspaceId());
        window.addEventListener("workspace-switched", sync);
        return () => window.removeEventListener("workspace-switched", sync);
    }, []);

    useEffect(() => {
        let cancelled = false;

        (workspaceId
            ? listMembers(workspaceId)
            : Promise.resolve(null)
        )
            .then((data) => {
                if (cancelled) return;
                if (!data) {
                    setOptions([]);
                    setLoading(false);
                    return;
                }
                const mapped = data.members
                    .filter((m) => Boolean(m.user_id))
                    .map((m) => ({
                        label: m.full_name || m.email,
                        value: m.user_id,
                    }));
                setOptions(mapped);
                setLoading(false);
            })
            .catch(() => {
                if (cancelled) return;
                setOptions([]);
                setLoading(false);
                toast.error("Could not load team members for assignee dropdown.");
            });

        return () => {
            cancelled = true;
        };
    }, [workspaceId]);

    return { options, loading };
}
