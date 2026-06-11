"use client";

import React from "react";
import type { Account } from "@/lib/account/types";
import { GridComponent } from "@/components/shared/CommonPageComponent/GridComponent";
import { AccountsGridCard } from "./AccountsGridCard";

interface GridAccountsProps {
  accounts: Account[];
}

export const GridAccounts = ({ accounts }: GridAccountsProps) => {
  return (
    <GridComponent
      items={accounts}
      CardComponent={AccountsGridCard}
      emptyState={
        <div className="flex flex-col items-center justify-center py-20 text-muted-foreground bg-muted/5 dark:bg-white/2 rounded-xl border border-dashed border-border/50">
          <p className="text-sm font-medium">No accounts found matching your search.</p>
        </div>
      }
    />
  );
};
