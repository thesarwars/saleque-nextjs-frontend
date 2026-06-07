"use client";

import React from "react";
import Image from "next/image";
import { Member } from "./MembersDemoData";
import { tdBase } from "@/components/shared/CommonPageComponent/TableComponent";
import EmailIcon from "@/public/assets/saleque-icons/Email";
import PhoneIcon from "@/public/assets/saleque-icons/Call";
import DotsThreeVerticalIcon from "@/public/assets/saleque-icons/DotsThreeVertical";
import { Can } from "@/components/shared/Can";
import { cn } from "@/lib/utils";

interface MembersRowProps {
  item: Member;
}

export const MembersRow = React.memo(({ item }: MembersRowProps) => {
  return (
    <tr className="hover:bg-muted/5 transition-colors group">
      <td className={cn(tdBase, "min-w-[200px]")}>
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

      <td className={cn(tdBase, "text-sm text-muted-foreground dark:text-gray-400 min-w-[200px]")}>
        {item.email}
      </td>

      <td className={cn(tdBase, "text-sm text-foreground dark:text-white min-w-[150px]")}>
        {item.role} {item.isInvited && <span className="text-xs text-muted-foreground ml-1">(Invited)</span>}
      </td>

      <td className={cn(tdBase, "text-sm text-muted-foreground dark:text-gray-400 min-w-[180px]")}>
        {item.joined}
      </td>

      <td className={cn(tdBase, "min-w-[120px]")}>
        <div className="flex items-center gap-2">
          {item.status === "Online" && (
            <div className="w-2 h-2 rounded-full bg-green-500 shadow-sm shadow-green-500/20" />
          )}
          <span className="text-sm font-medium text-foreground dark:text-white">
            {item.lastSeen}
          </span>
        </div>
      </td>

      <td className={cn(tdBase, "text-center min-w-[120px]")}>
        <div className="flex items-center justify-center gap-1.5 transition-all">
          <button className="p-2 hover:bg-white/5 rounded-lg transition-colors text-muted-foreground hover:text-foreground dark:text-gray-400 dark:hover:text-white">
            <EmailIcon width={18} height={18} color="currentColor" />
          </button>
          <button className="p-2 hover:bg-white/5 rounded-lg transition-colors text-muted-foreground hover:text-foreground dark:text-gray-400 dark:hover:text-white">
            <PhoneIcon width={18} height={18} color="currentColor" />
          </button>
          <Can perm="manage:members:org">
            <button className="p-2 hover:bg-white/5 rounded-lg transition-colors text-muted-foreground hover:text-foreground dark:text-gray-400 dark:hover:text-white">
              <DotsThreeVerticalIcon width={18} height={18} color="currentColor" />
            </button>
          </Can>
        </div>
      </td>
    </tr>
  );
});

MembersRow.displayName = "MembersRow";
