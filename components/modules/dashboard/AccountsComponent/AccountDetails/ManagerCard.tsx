"use client";

import React, { useEffect, useState } from "react";
import CaretDown from "@/public/assets/saleque-icons/Dropdown";
import { InitialsAvatar } from "@/components/shared/InitialsAvatar";
import { listMembers } from "@/lib/workspace/api";
import { getActiveWorkspaceId } from "@/lib/auth/userProfile";
import type { MemberItem } from "@/lib/workspace/types";
import { cn } from "@/lib/utils";

interface ManagerCardProps {
  managerUserId: string | null;
}

const ManagerCardInner = ({ managerUserId }: ManagerCardProps) => {
  const [isOpen, setIsOpen] = useState(true);
  const [manager, setManager] = useState<MemberItem | null>(null);

  useEffect(() => {
    let active = true;
    const ws = getActiveWorkspaceId();
    const resolve = !managerUserId || !ws
      ? Promise.resolve<MemberItem | null>(null)
      : listMembers(ws).then(
          (res) => res.members.find((m) => m.user_id === managerUserId) ?? null
        );
    resolve
      .then((found) => {
        if (active) setManager(found);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [managerUserId]);

  return (
    <div className="flex flex-col w-full">
      <div
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 group cursor-pointer w-fit mb-6 select-none"
      >
        <h3 className="text-base font-bold text-foreground dark:text-white tracking-tight group-hover:text-blue-500 transition-colors">
          Manager
        </h3>
        <CaretDown
          width={18}
          height={18}
          color="currentColor"
          className={cn(
            "opacity-40 group-hover:opacity-100 transition-all duration-300",
            !isOpen && "-rotate-90"
          )}
        />
      </div>

      <div
        className={cn(
          "grid transition-all duration-300 ease-in-out",
          isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        )}
      >
        <div className="overflow-hidden">
          <div className="bg-white dark:bg-[#111111] border border-border/50 dark:border-white/5 rounded-2xl shadow-sm overflow-hidden">
            {manager ? (
              <div className="p-4 flex items-center gap-4 hover:bg-muted/50 dark:hover:bg-white/5 transition-colors">
                <InitialsAvatar name={manager.full_name || manager.email} className="w-10 h-10 text-sm shrink-0" />
                <div className="flex flex-col min-w-0">
                  <span className="text-sm font-bold text-foreground dark:text-white truncate tracking-tight">
                    {manager.full_name || manager.email}
                  </span>
                  <span className="text-[11px] text-muted-foreground truncate font-medium mt-0.5 opacity-80">
                    {manager.role_name || manager.email}
                  </span>
                </div>
              </div>
            ) : (
              <div className="p-8 text-center text-muted-foreground italic text-xs">
                No manager assigned.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export const ManagerCard = React.memo(ManagerCardInner);
export default ManagerCard;
