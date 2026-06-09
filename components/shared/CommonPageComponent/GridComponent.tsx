/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface GridComponentProps<T> {
  items: T[];
  CardComponent: React.ComponentType<{ item: T } & any>;
  cardProps?: any;
  emptyState?: React.ReactNode;
  className?: string;
  gridClassName?: string;
}

const GridComponentInner = <T,>({
  items,
  CardComponent,
  cardProps,
  emptyState,
  className,
  gridClassName,
}: GridComponentProps<T>) => {
  if (items.length === 0 && emptyState) {
    return <>{emptyState}</>;
  }

  return (
    <div className={cn("w-full", className)}>
      <div
        className={cn(
          "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6",
          gridClassName
        )}
      >
        {items.map((item, index) => (
          <CardComponent key={(item as any).id || index} item={item} {...cardProps} />
        ))}
      </div>
    </div>
  );
};

export const GridComponent = React.memo(GridComponentInner) as <T>(props: GridComponentProps<T>) => React.ReactElement;
