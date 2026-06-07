"use client";

import { useEffect, useState, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import Settings from "@/public/assets/saleque-icons/Settings";
import AddUser from "@/public/assets/saleque-icons/AddUser";
import DotsThreeHorizontal from "@/public/assets/saleque-icons/DotsThreeHorizontal";
import Check from "@/public/assets/saleque-icons/Check";
import { PlusIcon } from "lucide-react";
import { listOrganizations, switchWorkspace } from "@/lib/workspace/api";
import type { OrgWithWorkspaces, WorkspaceItem } from "@/lib/workspace/types";
import { getClientAccessToken } from "@/lib/auth/userProfile";

const ACTIVE_WORKSPACE_KEY = "saleque_active_workspace_id";

function getActiveWorkspaceId(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(ACTIVE_WORKSPACE_KEY);
}

function setActiveWorkspaceId(id: string): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(ACTIVE_WORKSPACE_KEY, id);
}

interface WorkspaceDropdownProps {
  isOpen: boolean;
  onClose: () => void;
  onInviteClick: () => void;
  onAddWorkspaceClick: () => void;
}

export const WorkspaceDropdown = ({
  isOpen,
  onClose,
  onInviteClick,
  onAddWorkspaceClick,
}: WorkspaceDropdownProps) => {
  const [orgs, setOrgs] = useState<OrgWithWorkspaces[]>([]);
  const [activeWorkspaceId, setActiveId] = useState<string | null>(null);
  const [switching, setSwitching] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setActiveId(getActiveWorkspaceId());
    listOrganizations()
      .then(setOrgs)
      .catch(() => {});
  }, [isOpen]);

  const handleSwitch = useCallback(
    async (ws: WorkspaceItem) => {
      if (switching || ws.id === activeWorkspaceId) return;
      setSwitching(true);
      try {
        const result = await switchWorkspace(ws.id);
        // Store new token in cookie
        document.cookie = `accessToken=${encodeURIComponent(result.access_token)}; path=/; max-age=900; SameSite=Lax`;
        setActiveWorkspaceId(ws.id);
        setActiveId(ws.id);
        // Invalidate all in-flight queries by doing a soft reload
        window.dispatchEvent(new Event("workspace-switched"));
        onClose();
      } catch {
        // keep dropdown open on error
      } finally {
        setSwitching(false);
      }
    },
    [switching, activeWorkspaceId, onClose]
  );

  if (!isOpen) return null;

  const activeWorkspace =
    orgs.flatMap((o) => o.workspaces).find((w) => w.id === activeWorkspaceId) ??
    orgs[0]?.workspaces[0];

  return (
    <>
      <div className="fixed inset-0 z-40" onClick={onClose} />

      <div className="fixed left-4 top-[75px] w-[320px] bg-white dark:bg-[#040404] border rounded-xl shadow-2xl z-100 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Current Workspace Header */}
        <div className="p-4 border-b">
          <div className="flex items-center gap-3 mb-4">
            <div className="relative w-10 h-10 rounded-lg overflow-hidden border">
              <Image
                src="/assets/SquareProfile.png"
                alt={activeWorkspace?.name ?? "Workspace"}
                fill
                className="object-cover"
              />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-sm">
                {activeWorkspace?.name ?? "Loading…"}
              </span>
              <span className="text-xs text-muted-foreground">
                {orgs.find((o) =>
                  o.workspaces.some((w) => w.id === activeWorkspace?.id)
                )?.name ?? ""}
              </span>
            </div>
          </div>

          <div className="flex gap-2">
            <Link
              href="/settings/general"
              onClick={onClose}
              className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg border hover:bg-muted dark:hover:bg-[#111111] transition-colors text-xs font-semibold"
            >
              <Settings className="w-4 h-4" />
              <span>Settings</span>
            </Link>
            <button
              onClick={onInviteClick}
              className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg border hover:bg-muted dark:hover:bg-[#111111] transition-colors text-xs font-semibold"
            >
              <AddUser className="w-4 h-4" />
              <span>Invite Members</span>
            </button>
          </div>
        </div>

        {/* Workspace List */}
        <div className="p-2 max-h-72 overflow-y-auto">
          {orgs.map((org) => (
            <div key={org.id}>
              <div className="flex items-center justify-between px-2 py-1 mb-1">
                <span className="text-[11px] text-muted-foreground uppercase tracking-widest font-bold">
                  Workspace
                </span>
                <button className="p-1 hover:bg-muted dark:hover:bg-[#111111] rounded-md transition-colors">
                  <DotsThreeHorizontal className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-1">
                {org.workspaces.map((ws) => (
                  <button
                    key={ws.id}
                    onClick={() => handleSwitch(ws)}
                    disabled={switching}
                    className="w-full flex items-center justify-between p-2 rounded-lg hover:bg-muted dark:hover:bg-[#111111] transition-colors group disabled:opacity-60"
                  >
                    <div className="flex items-center gap-3">
                      <div className="relative w-8 h-8 rounded-md overflow-hidden border">
                        <Image
                          src="/assets/SquareProfile.png"
                          alt={ws.name}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <span className="text-sm font-semibold">{ws.name}</span>
                    </div>
                    {ws.id === activeWorkspaceId && (
                      <Check
                        className="w-4 h-4 text-black dark:text-white"
                        color="currentColor"
                      />
                    )}
                  </button>
                ))}
              </div>
            </div>
          ))}

          {orgs.length === 0 && (
            <div className="text-xs text-center text-muted-foreground py-4">
              Loading workspaces…
            </div>
          )}

          <button
            onClick={() => {
              onAddWorkspaceClick();
              onClose();
            }}
            className="w-full flex items-center gap-3 px-3 py-3 mt-2 rounded-lg hover:bg-muted dark:hover:bg-[#111111] transition-colors group"
          >
            <PlusIcon className="w-4 h-4 text-[#FF5E15]" />
            <span className="text-xs font-bold text-[#FF5E15]">
              Add New Workspace
            </span>
          </button>
        </div>
      </div>
    </>
  );
};
