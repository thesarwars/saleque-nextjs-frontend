/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React from "react";
import { cn } from "@/lib/utils";

export interface TableHeader {
  label: string;
  align?: "left" | "center" | "right";
  icon?: React.ReactNode;
  className?: string;
}

interface TableComponentProps<T> {
  headers: TableHeader[];
  items: T[];
  RowComponent: React.ComponentType<{ item: T } & any>;
  rowProps?: any;
  className?: string;
}

const TableEmptyState = React.memo(({ colSpan }: { colSpan: number }) => (
  <tr>
    <td colSpan={colSpan} className="px-6 py-12 text-center text-muted-foreground dark:text-white/40">
      No items available.
    </td>
  </tr>
));

TableEmptyState.displayName = "TableEmptyState";

const TableComponentInner = <T,>({
  headers,
  items,
  RowComponent,
  rowProps,
  className,
}: TableComponentProps<T>) => {
  return (
    <div className="w-full bg-[#f9fafb] dark:bg-[#10100f] border border-border/50 dark:border-white/5 rounded-xl overflow-hidden shadow-sm">
      <div className="overflow-x-auto thin-scrollbar">
        <table className={cn("w-full border-collapse", className)}>
          <thead>
            <tr className="border-y border-border/50 dark:border-white/5">
              {headers.map((h, i) => (
                <th
                  key={i}
                  className={cn(
                    "px-6 py-4 text-xs font-bold text-muted-foreground uppercase tracking-wider",
                    i !== headers.length - 1 && "border-r border-border/50 dark:border-white/5",
                    h.align === "center" ? "text-center" : h.align === "right" ? "text-right" : "text-left",
                    h.className
                  )}
                >
                  <div
                    className={cn(
                      "flex items-center gap-2",
                      h.align === "center" ? "justify-center" : h.align === "right" ? "justify-end" : "justify-start"
                    )}
                  >
                    {h.label}
                    {h.icon}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border/50 dark:divide-white/5">
            {items.map((item, index) => (
              <RowComponent key={(item as any).id || index} item={item} {...rowProps} />
            ))}
            {items.length === 0 && <TableEmptyState colSpan={headers.length} />}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const TableComponent = React.memo(TableComponentInner) as <T>(props: TableComponentProps<T>) => React.ReactElement;

export const tdBase =
  "px-6 py-4 whitespace-nowrap border-r border-border/50 dark:border-white/5 last:border-r-0";
