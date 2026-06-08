"use client";

import React, { useState } from "react";
import Image from "next/image";
import { tdBase } from "@/components/shared/CommonPageComponent/TableComponent";
import EmailIcon from "@/public/assets/saleque-icons/Email";
import PhoneIcon from "@/public/assets/saleque-icons/Call";
import DotsThreeVerticalIcon from "@/public/assets/saleque-icons/DotsThreeVertical";
import { Can } from "@/components/shared/Can";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { changeMemberRole, removeMember, resendInvite, revokeInvite } from "@/lib/workspace/api";
import type { RoleItem } from "@/lib/workspace/types";
import { toast } from "sonner";

export type MemberRowData = {
  id: string;
  name: string;
  email: string;
  role: string;
  role_id?: string;
  joined: string;
  lastSeen: string;
  image?: string;
  status?: string;
  isInvited?: boolean;
  membershipId?: string;
  inviteId?: string;
};

interface MembersRowProps {
  item: MemberRowData;
  workspaceId: string;
  availableRoles: RoleItem[];
  onRefresh: () => void;
}

export const MembersRow = React.memo(({ item, workspaceId, availableRoles, onRefresh }: MembersRowProps) => {
  const [isChangeRoleOpen, setIsChangeRoleOpen] = useState(false);
  const [isRemoveOpen, setIsRemoveOpen] = useState(false);
  const [isRevokeOpen, setIsRevokeOpen] = useState(false);
  const [selectedRoleId, setSelectedRoleId] = useState(item.role_id ?? "");
  const [submitting, setSubmitting] = useState(false);

  const handleChangeRole = async () => {
    if (!item.membershipId || !selectedRoleId) return;
    setSubmitting(true);
    try {
      await changeMemberRole(workspaceId, item.membershipId, selectedRoleId);
      toast.success("Role updated");
      setIsChangeRoleOpen(false);
      onRefresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update role");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRemove = async () => {
    if (!item.membershipId) return;
    setSubmitting(true);
    try {
      await removeMember(workspaceId, item.membershipId);
      toast.success(`${item.name} removed`);
      setIsRemoveOpen(false);
      onRefresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to remove member");
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (!item.inviteId) return;
    try {
      await resendInvite(workspaceId, item.inviteId);
      toast.success(`Invite resent to ${item.email}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to resend invite");
    }
  };

  const handleRevoke = async () => {
    if (!item.inviteId) return;
    setSubmitting(true);
    try {
      await revokeInvite(workspaceId, item.inviteId);
      toast.success("Invite revoked");
      setIsRevokeOpen(false);
      onRefresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to revoke invite");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <tr className="hover:bg-muted/5 transition-colors group">
        <td className={cn(tdBase, "min-w-50")}>
          <div className="flex items-center gap-3">
            <div className="relative w-10 h-10 rounded-full overflow-hidden border border-border/50 dark:border-white/10 shrink-0">
              <Image
                src={item.image || "/assets/avatar.jpeg"}
                alt={item.name}
                fill
                className="object-cover"
              />
            </div>
            <span className="font-medium text-sm text-foreground dark:text-white">
              {item.name}
            </span>
          </div>
        </td>

        <td className={cn(tdBase, "text-sm text-muted-foreground dark:text-gray-400 min-w-50")}>
          {item.email}
        </td>

        <td className={cn(tdBase, "text-sm text-foreground dark:text-white min-w-37.5")}>
          {item.role}{" "}
          {item.isInvited && <span className="text-xs text-muted-foreground ml-1">(Invited)</span>}
        </td>

        <td className={cn(tdBase, "text-sm text-muted-foreground dark:text-gray-400 min-w-45")}>
          {item.joined}
        </td>

        <td className={cn(tdBase, "min-w-30")}>
          <div className="flex items-center gap-2">
            {item.status === "Online" && (
              <div className="w-2 h-2 rounded-full bg-green-500 shadow-sm shadow-green-500/20" />
            )}
            <span className="text-sm font-medium text-foreground dark:text-white">
              {item.lastSeen}
            </span>
          </div>
        </td>

        <td className={cn(tdBase, "text-center min-w-30")}>
          <div className="flex items-center justify-center gap-1.5 transition-all">
            <button className="p-2 hover:bg-white/5 rounded-lg transition-colors text-muted-foreground hover:text-foreground dark:text-gray-400 dark:hover:text-white">
              <EmailIcon width={18} height={18} color="currentColor" />
            </button>
            <button className="p-2 hover:bg-white/5 rounded-lg transition-colors text-muted-foreground hover:text-foreground dark:text-gray-400 dark:hover:text-white">
              <PhoneIcon width={18} height={18} color="currentColor" />
            </button>

            {item.isInvited ? (
              <Can perm="manage:invite:org">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="p-2 hover:bg-white/5 rounded-lg transition-colors text-muted-foreground hover:text-foreground dark:text-gray-400 dark:hover:text-white">
                      <DotsThreeVerticalIcon width={18} height={18} color="currentColor" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={handleResend}>
                      Resend Invite
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      className="text-destructive focus:text-destructive"
                      onClick={() => setIsRevokeOpen(true)}
                    >
                      Revoke Invite
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </Can>
            ) : (
              <Can perm="manage:members:org">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="p-2 hover:bg-white/5 rounded-lg transition-colors text-muted-foreground hover:text-foreground dark:text-gray-400 dark:hover:text-white">
                      <DotsThreeVerticalIcon width={18} height={18} color="currentColor" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => { setSelectedRoleId(item.role_id ?? ""); setIsChangeRoleOpen(true); }}>
                      Change Role
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      className="text-destructive focus:text-destructive"
                      onClick={() => setIsRemoveOpen(true)}
                    >
                      Remove Member
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </Can>
            )}
          </div>
        </td>
      </tr>

      {/* Change Role Dialog */}
      <Dialog open={isChangeRoleOpen} onOpenChange={setIsChangeRoleOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Change Role</DialogTitle>
          </DialogHeader>
          <div className="py-2">
            <Select value={selectedRoleId} onValueChange={setSelectedRoleId}>
              <SelectTrigger className="h-11 rounded-xl">
                <SelectValue placeholder="Select a role" />
              </SelectTrigger>
              <SelectContent>
                {availableRoles.map((r) => (
                  <SelectItem key={r.id} value={r.id}>
                    {r.display_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsChangeRoleOpen(false)} disabled={submitting}>
              Cancel
            </Button>
            <Button onClick={handleChangeRole} disabled={submitting || !selectedRoleId}>
              {submitting ? "Saving…" : "Save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Remove Member Confirm Dialog */}
      <Dialog open={isRemoveOpen} onOpenChange={setIsRemoveOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Remove Member</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Remove <span className="font-medium text-foreground">{item.name}</span> from this workspace? They will lose access immediately.
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsRemoveOpen(false)} disabled={submitting}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleRemove} disabled={submitting}>
              {submitting ? "Removing…" : "Remove"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Revoke Invite Confirm Dialog */}
      <Dialog open={isRevokeOpen} onOpenChange={setIsRevokeOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Revoke Invite</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Revoke the invitation sent to <span className="font-medium text-foreground">{item.email}</span>?
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsRevokeOpen(false)} disabled={submitting}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleRevoke} disabled={submitting}>
              {submitting ? "Revoking…" : "Revoke"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
});

MembersRow.displayName = "MembersRow";
