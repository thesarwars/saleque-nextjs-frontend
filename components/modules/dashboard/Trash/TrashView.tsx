"use client";

import React, { useMemo, useState } from "react";
import { TRASH_MOCK_DATA, TrashedItem, TrashItemType } from "./trashMockData";
import TrashHeader from "./TrashHeader";
import TrashItemCard from "./TrashItemCard";
import TrashEmptyState from "./TrashEmptyState";

type FilterType = "all" | TrashItemType;

export const TrashView = () => {
  const [items, setItems] = useState<TrashedItem[]>(TRASH_MOCK_DATA);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<FilterType>("all");

  const counts = useMemo<Record<FilterType, number>>(
    () => ({
      all: items.length,
      lead: items.filter((i) => i.type === "lead").length,
      deal: items.filter((i) => i.type === "deal").length,
      task: items.filter((i) => i.type === "task").length,
      account: items.filter((i) => i.type === "account").length,
    }),
    [items]
  );

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (activeFilter !== "all" && item.type !== activeFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          item.name.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          item.badge.toLowerCase().includes(q) ||
          item.deletedBy.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [items, activeFilter, searchQuery]);

  const handleSelect = (id: string, checked: boolean) => {
    setSelected((prev) => {
      const next = new Set(prev);
      checked ? next.add(id) : next.delete(id);
      return next;
    });
  };

  const removeItems = (ids: Set<string> | string[]) => {
    const idSet = ids instanceof Set ? ids : new Set(ids);
    setItems((prev) => prev.filter((i) => !idSet.has(i.id)));
    setSelected((prev) => {
      const next = new Set(prev);
      idSet.forEach((id) => next.delete(id));
      return next;
    });
  };

  const handleRestore = (id: string) => removeItems([id]);
  const handleDelete = (id: string) => removeItems([id]);
  const handleRestoreSelected = () => { removeItems(selected); };
  const handleDeleteSelected = () => { removeItems(selected); };
  const handleEmptyTrash = () => {
    setItems([]);
    setSelected(new Set());
  };

  const isFiltered = activeFilter !== "all" || searchQuery.trim() !== "";

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-white dark:bg-[#111111] md:m-4 md:rounded-2xl md:border border-border/60 dark:border-border/40 shadow-sm transition-all">
      <TrashHeader
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        activeFilter={activeFilter}
        onFilterChange={setActiveFilter}
        counts={counts}
        selectedCount={selected.size}
        totalCount={items.length}
        onRestoreSelected={handleRestoreSelected}
        onDeleteSelected={handleDeleteSelected}
        onEmptyTrash={handleEmptyTrash}
      />

      <div className="flex-1 overflow-y-auto scrollbar-thin">
        {filteredItems.length === 0 ? (
          <TrashEmptyState isFiltered={isFiltered} />
        ) : (
          filteredItems.map((item) => (
            <TrashItemCard
              key={item.id}
              item={item}
              isSelected={selected.has(item.id)}
              onSelect={handleSelect}
              onRestore={handleRestore}
              onDelete={handleDelete}
            />
          ))
        )}
      </div>
    </div>
  );
};

export default TrashView;
