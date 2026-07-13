"use client";

import { useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Can } from "@/components/shared/Can";
import PlusCircle from "@/public/assets/saleque-icons/PlusCircle";
import LeadChart from "@/public/assets/saleque-icons/LeadChart";
import User from "@/public/assets/saleque-icons/User";
import Deals from "@/public/assets/saleque-icons/Deals";
import ListChecks from "@/public/assets/saleque-icons/ListChecks";
import { AddLeadModal } from "@/components/modules/dashboard/LeadsComponent/AddLeadModal/AddLeadModal";
import { AddAccountModal } from "@/components/modules/dashboard/AccountsComponent/AddAccountModal/AddAccountModal";
import { AddDealModal } from "@/components/modules/dashboard/DealsComponent/AddDealModal/AddDealModal";
import { AddTaskModal } from "@/components/modules/dashboard/TasksComponent/AddTaskModal/AddTaskModal";

type QuickAddKind = "lead" | "account" | "deal" | "task";

/**
 * STORY-066 — topbar quick-add launcher. The "+" button opens a menu of
 * record kinds; picking one opens that kind's existing Add modal — each
 * modal still owns its own form + create call, this only toggles when it's
 * open (via the controlledOpen/onControlledOpenChange props those modals
 * already support for the Deal case, and now support for Lead/Account/Task
 * too).
 */
export const QuickAddMenu = () => {
  const [activeModal, setActiveModal] = useState<QuickAddKind | null>(null);
  const close = () => setActiveModal(null);

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            aria-label="Quick add"
            className="p-2.5 hover:bg-(--topbar-item-active) rounded-xl transition-colors"
          >
            <PlusCircle className="w-6 h-6 text-muted-foreground hover:text-foreground" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-44 dark:bg-[#1a1a19] dark:border-white/5">
          <Can perm="create:lead">
            <DropdownMenuItem onClick={() => setActiveModal("lead")} className="gap-2 text-sm cursor-pointer">
              <LeadChart width={16} height={16} color="currentColor" />
              New Lead
            </DropdownMenuItem>
          </Can>
          <Can perm="create:account">
            <DropdownMenuItem onClick={() => setActiveModal("account")} className="gap-2 text-sm cursor-pointer">
              <User width={16} height={16} color="currentColor" />
              New Account
            </DropdownMenuItem>
          </Can>
          <Can perm="create:deal">
            <DropdownMenuItem onClick={() => setActiveModal("deal")} className="gap-2 text-sm cursor-pointer">
              <Deals width={16} height={16} color="currentColor" />
              New Deal
            </DropdownMenuItem>
          </Can>
          <DropdownMenuItem onClick={() => setActiveModal("task")} className="gap-2 text-sm cursor-pointer">
            <ListChecks width={16} height={16} color="currentColor" />
            New Task
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Each Add modal is mounted with a hidden trigger and fully driven by
          controlledOpen — the same pattern already used for AddDealModal
          from the lead detail "Make Deal" flow. */}
      <AddLeadModal
        controlledOpen={activeModal === "lead"}
        onControlledOpenChange={(open) => { if (!open) close(); }}
      >
        <span aria-hidden="true" />
      </AddLeadModal>
      <AddAccountModal
        controlledOpen={activeModal === "account"}
        onControlledOpenChange={(open) => { if (!open) close(); }}
      >
        <span aria-hidden="true" />
      </AddAccountModal>
      <AddDealModal
        controlledOpen={activeModal === "deal"}
        onControlledOpenChange={(open) => { if (!open) close(); }}
      >
        <span aria-hidden="true" />
      </AddDealModal>
      <AddTaskModal
        controlledOpen={activeModal === "task"}
        onControlledOpenChange={(open) => { if (!open) close(); }}
      >
        <span aria-hidden="true" />
      </AddTaskModal>
    </>
  );
};
