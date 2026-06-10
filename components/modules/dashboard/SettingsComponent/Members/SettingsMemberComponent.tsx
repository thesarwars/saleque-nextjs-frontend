/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useMemo, useCallback } from "react";
import { TableComponent, TableHeader } from "@/components/shared/CommonPageComponent/TableComponent";
import { membersDemoData } from "./MembersDemoData";
import { MembersRow } from "./MembersRow";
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

const SettingsMemberComponent = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);

  const filteredMembers = useMemo(() => {
    return membersDemoData.filter((member) => {
      const matchesSearch =
        member.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        member.email.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesRole = roleFilter === "all" || member.role.toLowerCase() === roleFilter.toLowerCase();
      return matchesSearch && matchesRole;
    });
  }, [searchTerm, roleFilter]);

  const handleExportCSV = useCallback(() => {
    const csvConfig = mkConfig({ 
      useKeysAsHeaders: true,
      filename: "members-list"
    });
    
    const exportData = filteredMembers.map(({ id, name, email, role, joined, lastSeen }) => ({
      id,
      name,
      email,
      role,
      joined,
      lastSeen
    }));

    const csv = generateCsv(csvConfig)(exportData);
    download(csvConfig)(csv);
  }, [filteredMembers]);

  const handleInviteSubmit = (data: any) => {
    console.log("Inviting member:", data);
    setIsInviteModalOpen(false);
    // In a real app, you'd call an API here
  };

  const headers: TableHeader[] = useMemo(() => [
    { label: "Name" },
    { label: "Email" },
    { label: "Role" },
    { label: "Joined" },
    { label: "Last seen" },
    { label: "Action", align: "center" },
  ], []);

  return (
    <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col gap-2">
        <h2 className="text-xl sm:text-2xl font-bold text-foreground dark:text-white tracking-tight">Members</h2>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3 flex-1 max-w-md">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-muted-foreground dark:text-gray-500">
              <SearchIcon width={18} height={18} color="currentColor" className="translate-y-[4px]" />
            </div>
            <Input
              placeholder="Search by name or email"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 bg-white dark:bg-[#111111] border-border/50 dark:border-white/10 rounded-xl h-11"
            />
          </div>

          <Select value={roleFilter} onValueChange={setRoleFilter}>
            <SelectTrigger className="w-[120px] bg-white dark:bg-[#111111] border-border/50 dark:border-white/10 rounded-xl h-11">
              <SelectValue placeholder="All" />
            </SelectTrigger>
            <SelectContent className="bg-white dark:bg-[#1a1a1a] border-border/50 dark:border-white/10">
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="admin">Admin</SelectItem>
              <SelectItem value="editor">Editor</SelectItem>
              <SelectItem value="viewer">Viewer</SelectItem>
              <SelectItem value="user">User</SelectItem>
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

          <Button
            onClick={() => setIsInviteModalOpen(true)}
            className="bg-[#f8a982] hover:bg-[#f8a982]/90 text-black rounded-xl h-10 px-6 gap-2 transition-all font-semibold shadow-lg shadow-[#f8a982]/20"
          >
            <InviteIcon width={18} height={18} color="currentColor" />
            <span>Invite</span>
          </Button>
        </div>
      </div>

      <div className="mt-2">
        <TableComponent
          headers={headers}
          items={filteredMembers}
          RowComponent={MembersRow}
        />
      </div>

      <InviteMemberModal
        isOpen={isInviteModalOpen}
        onOpenChange={setIsInviteModalOpen}
        onSubmit={handleInviteSubmit}
      />
    </div>
  );
};

export default SettingsMemberComponent;
