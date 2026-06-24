"use client";

import React, { useState, useMemo, useCallback, useEffect } from "react";
import { TableComponent, TableHeader } from "@/components/shared/CommonPageComponent/TableComponent";
import { MembersRow } from "./MembersRow";
import type { MemberRowData } from "./MembersRow";
import SearchIcon from "@/public/assets/saleque-icons/Search";
import DownloadIcon from "@/public/assets/saleque-icons/Download";
import InviteIcon from "@/public/assets/saleque-icons/InviteMember";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import InviteMemberModal from "./InviteMemberModal";
import { mkConfig, generateCsv, download } from "export-to-csv";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { listMembers, listRoles } from "@/lib/workspace/api";
import type { MemberItem, PendingInviteItem, RoleItem } from "@/lib/workspace/types";
import { getActiveWorkspaceId } from "@/lib/auth/userProfile";
import { Can } from "@/components/shared/Can";
import { toast } from "sonner";

function memberToRow(m: MemberItem): MemberRowData {
  return {
    id: m.membership_id,
    name: m.full_name,
    email: m.email,
    role: m.role_name,
    role_id: m.role_id,
    joined: new Date(m.joined_at).toLocaleDateString(),
    lastSeen: m.status === "active" ? "Active" : m.status,
    status: m.status === "active" ? "Online" : undefined,
    membershipId: m.membership_id,
  };
}

function inviteToRow(inv: PendingInviteItem): MemberRowData {
  return {
    id: inv.invite_id,
    name: inv.email,
    email: inv.email,
    role: inv.role_name,
    role_id: inv.role_id,
    joined: "Pending",
    lastSeen: `Expires ${new Date(inv.expires_at).toLocaleDateString()}`,
    isInvited: true,
    inviteId: inv.invite_id,
  };
}

const SettingsMemberComponent = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [rows, setRows] = useState<MemberRowData[]>([]);
  const [availableRoles, setAvailableRoles] = useState<RoleItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Track the active workspace reactively: switching workspace dispatches
  // "workspace-switched" (from WorkspaceDropdown) without re-rendering this
  // component, so re-read the id on that signal to re-fetch the member list.
  const [workspaceId, setWorkspaceId] = useState<string>(() => getActiveWorkspaceId());

  useEffect(() => {
    const sync = () => setWorkspaceId(getActiveWorkspaceId());
    window.addEventListener("workspace-switched", sync);
    return () => window.removeEventListener("workspace-switched", sync);
  }, []);

  const loadMembers = useCallback(async () => {
    if (!workspaceId) return;
    setLoading(true);
    try {
      const data = await listMembers(workspaceId);
      setRows([
        ...data.members.map(memberToRow),
        ...data.invites.map(inviteToRow),
      ]);
    } catch {
      toast.error("Failed to load members");
    } finally {
      setLoading(false);
    }
  }, [workspaceId]);

  useEffect(() => {
    loadMembers();
  }, [loadMembers]);

  useEffect(() => {
    if (!workspaceId) return;
    listRoles(workspaceId)
      .then(setAvailableRoles)
      .catch(() => {});
  }, [workspaceId]);

  const filteredRows = useMemo(() => {
    return rows.filter((r) => {
      const matchesSearch =
        r.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.email.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesRole =
        roleFilter === "all" ||
        r.role.toLowerCase() === roleFilter.toLowerCase();
      return matchesSearch && matchesRole;
    });
  }, [rows, searchTerm, roleFilter]);

  const handleExportCSV = useCallback(() => {
    const csvConfig = mkConfig({ useKeysAsHeaders: true, filename: "members-list" });
    const exportData = filteredRows.map(({ id, name, email, role, joined, lastSeen }) => ({
      id, name, email, role, joined, lastSeen,
    }));
    download(csvConfig)(generateCsv(csvConfig)(exportData));
  }, [filteredRows]);

  const headers: TableHeader[] = useMemo(
    () => [
      { label: "Name" },
      { label: "Email" },
      { label: "Role" },
      { label: "Joined" },
      { label: "Last seen" },
      { label: "Action", align: "center" },
    ],
    []
  );

  const rowProps = useMemo(
    () => ({ workspaceId, availableRoles, onRefresh: loadMembers }),
    [workspaceId, availableRoles, loadMembers]
  );

  return (
    <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col gap-2">
        <h2 className="text-xl sm:text-2xl font-bold text-foreground dark:text-white tracking-tight">Members</h2>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3 flex-1 max-w-md">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-muted-foreground dark:text-gray-500">
              <SearchIcon width={18} height={18} color="currentColor" className="translate-y-1" />
            </div>
            <Input
              placeholder="Search by name or email"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 bg-white dark:bg-[#111111] border-border/50 dark:border-white/10 rounded-xl h-11"
            />
          </div>

          <Select value={roleFilter} onValueChange={setRoleFilter}>
            <SelectTrigger className="w-30 bg-white dark:bg-[#111111] border-border/50 dark:border-white/10 rounded-xl h-11">
              <SelectValue placeholder="All" />
            </SelectTrigger>
            <SelectContent className="bg-white dark:bg-[#1a1a1a] border-border/50 dark:border-white/10">
              <SelectItem value="all">All</SelectItem>
              {availableRoles.map((r) => (
                <SelectItem key={r.id} value={r.name}>{r.display_name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            onClick={handleExportCSV}
            className="group bg-white dark:bg-[#111111] border-border/50 dark:border-white/10 hover:bg-muted/50 rounded-xl h-10 px-4 gap-2 transition-all font-medium text-muted-foreground hover:text-foreground dark:text-gray-400 dark:hover:text-white"
          >
            <DownloadIcon width={18} height={18} color="currentColor" />
            <span>Export CSV</span>
          </Button>

          <Can perm="manage:invite:org">
            <Button
              onClick={() => setIsInviteModalOpen(true)}
              className="bg-[#f8a982] hover:bg-[#f8a982]/90 text-black rounded-xl h-10 px-6 gap-2 transition-all font-semibold shadow-lg shadow-[#f8a982]/20"
            >
              <InviteIcon width={18} height={18} color="currentColor" />
              <span>Invite</span>
            </Button>
          </Can>
        </div>
      </div>

      <div className="mt-2">
        {loading ? (
          <div className="text-sm text-muted-foreground py-8 text-center">Loading members…</div>
        ) : (
          <TableComponent
            headers={headers}
            items={filteredRows}
            RowComponent={MembersRow}
            rowProps={rowProps}
          />
        )}
      </div>

      <InviteMemberModal
        isOpen={isInviteModalOpen}
        onOpenChange={setIsInviteModalOpen}
        workspaceId={workspaceId}
        onSuccess={loadMembers}
      />
    </div>
  );
};

export default SettingsMemberComponent;
