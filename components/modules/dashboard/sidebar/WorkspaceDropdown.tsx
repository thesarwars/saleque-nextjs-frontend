"use client";


import Image from "next/image";
import Link from "next/link";
import Settings from "@/public/assets/saleque-icons/Settings";
import AddUser from "@/public/assets/saleque-icons/AddUser";
import DotsThreeHorizontal from "@/public/assets/saleque-icons/DotsThreeHorizontal";
import Check from "@/public/assets/saleque-icons/Check";
import { PlusIcon } from "lucide-react";

interface WorkspaceDropdownProps {
  isOpen: boolean;
  onClose: () => void;
  onInviteClick: () => void;
  onAddWorkspaceClick: () => void;
}

export const WorkspaceDropdown = ({ isOpen, onClose, onInviteClick, onAddWorkspaceClick }:WorkspaceDropdownProps) => {
  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 z-40" onClick={onClose} />
      
      <div className="fixed left-4 top-[75px] w-[320px] bg-white dark:bg-[#040404] border rounded-xl shadow-2xl z-100 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Current Workspace Header */}
        <div className="p-4 border-b">
          <div className="flex items-center gap-3 mb-4">
            <div className="relative w-10 h-10 rounded-lg overflow-hidden border">
              <Image src="/assets/SquareProfile.png" alt="A Workspace" fill className="object-cover" />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-sm">A Workspace</span>
              <span className="text-xs text-muted-foreground">Free Plan • 1 Member</span>
            </div>
          </div>
          
          <div className="flex gap-2">
            <Link 
              href="/settings/profile"
              onClick={onClose}
              className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg border hover:bg-muted dark:hover:bg-[#111111] transition-colors text-xs font-semibold"
            >
              <Settings className="w-4 h-4" />
              <span>Setting</span>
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

        {/* Workspace List Section */}
        <div className="p-2">
          <div className="flex items-center justify-between px-2 py-1 mb-1">
            <span className="text-[11px] text-muted-foreground">elegantitltd@gmail.com</span>
            <button className="p-1 hover:bg-muted dark:hover:bg-[#111111] rounded-md transition-colors">
              <DotsThreeHorizontal className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-1">
            {/* Active Workspace */}
            <button className="w-full flex items-center justify-between p-2 rounded-lg bg-muted/50 dark:bg-[#111111] transition-colors">
              <div className="flex items-center gap-3">
                <div className="relative w-8 h-8 rounded-md overflow-hidden border">
                  <Image src="/assets/SquareProfile.png" alt="A Workspace" fill className="object-cover" />
                </div>
                <span className="text-sm font-semibold">A Workspace</span>
              </div>
              <Check className="w-4 h-4 text-black dark:text-white" color="currentColor" />
            </button>

            {/* Other Workspace */}
            <button className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-muted dark:hover:bg-[#111111] transition-colors group">
              <div className="w-8 h-8 rounded-md bg-muted flex items-center justify-center text-sm font-bold">
                2
              </div>
              <span className="text-sm font-semibold text-muted-foreground group-hover:text-foreground">2nd workspace</span>
            </button>
          </div>

          <button 
            onClick={() => {
              onAddWorkspaceClick();
              onClose();
            }}
            className="w-full flex items-center gap-3 px-3 py-3 mt-2 rounded-lg hover:bg-muted dark:hover:bg-[#111111] transition-colors group"
          >
            <PlusIcon className="w-4 h-4 text-[#FF5E15]" />
            <span className="text-xs font-bold text-[#FF5E15]">Add New Workspace</span>
          </button>
        </div>
      </div>
    </>
  );
};
