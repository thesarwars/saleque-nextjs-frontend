"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { LeadsTable } from "@/components/modules/dashboard/LeadsComponent/LeadsTable";
import { FilterDropdownItems } from "@/components/modules/dashboard/LeadsComponent/FilterDropdown";
import useDebounce from "@/hooks/useDebounce";
import FilterTag from "@/components/shared/FilterTag";
import { PageActionToolbar } from "@/components/shared/CommonPageComponent/PageActionToolbar";
import { ReuseableFilterDropdown } from "@/components/shared/CommonPageComponent/ReuseableFilterDropdown";
import { useRouter } from "next/navigation";
import ListIcon from "@/public/assets/saleque-icons/List";
import GridIcon from "@/public/assets/saleque-icons/Grid";
import { PageTabsComponent, TabOption } from "@/components/shared/CommonPageComponent/PageTabsComponent";
import { AddLeadModal } from "@/components/modules/dashboard/LeadsComponent/AddLeadModal/AddLeadModal";
import { listLeads } from "@/lib/lead/api";
import type { Lead } from "@/lib/lead/types";
import { toast } from "sonner";

const leadTabs: TabOption<"list" | "grid">[] = [
  { id: "list", label: "List", icon: <ListIcon /> },
  { id: "grid", label: "Grid", icon: <GridIcon /> },
];

const LeadsListPage = () => {
  const router = useRouter();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilters, setActiveFilters] = useState({ status: "", source: "", tag: "" });
  const debouncedSearch = useDebounce(searchQuery, 400);

  const fetchLeads = useCallback(async () => {
    setLoading(true);
    try {
      const result = await listLeads({
        status: activeFilters.status || undefined,
        source: activeFilters.source || undefined,
        q: debouncedSearch || undefined,
      });
      setLeads(result.items);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load leads");
    } finally {
      setLoading(false);
    }
  }, [activeFilters.status, activeFilters.source, debouncedSearch]);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  const handleFilterChange = (type: "status" | "source" | "tag", value: string) =>
    setActiveFilters((prev) => ({ ...prev, [type]: value }));

  const handleFilterRemove = (key: string) =>
    setActiveFilters((prev) => ({ ...prev, [key]: "" }));

  const activeFilterTags = [
    { key: "status", label: activeFilters.status },
    { key: "source", label: activeFilters.source },
    { key: "tag", label: activeFilters.tag },
  ].filter((f) => f.label);

  // Client-side tag filter (tags come from EPIC-09, empty for now)
  const filteredLeads = useMemo(() => {
    if (!activeFilters.tag) return leads;
    return leads.filter((l) => l.tags.includes(activeFilters.tag));
  }, [leads, activeFilters.tag]);

  return (
    <div className="h-full flex flex-col overflow-hidden p-4 lg:p-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6 shrink-0">
        <PageTabsComponent
          tabs={leadTabs}
          activeTab="list"
          onTabChange={(tab) => router.push(`/leads/${tab}`)}
        />
        <div className="flex items-center gap-3">
          <AddLeadModal onSuccess={fetchLeads} onImportSuccess={fetchLeads} />
          <PageActionToolbar
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onRefresh={() => {
              setSearchQuery("");
              setActiveFilters({ status: "", source: "", tag: "" });
            }}
            filterTags={activeFilterTags.map((f) => (
              <FilterTag key={f.key} filterKey={f.key} label={f.label} onRemove={handleFilterRemove} />
            ))}
            filterTrigger={
              <ReuseableFilterDropdown isActive={Object.values(activeFilters).some((v) => v)}>
                <FilterDropdownItems onFilterChange={handleFilterChange} activeFilters={activeFilters} />
              </ReuseableFilterDropdown>
            }
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-thin pr-1">
        {loading ? (
          <div className="flex items-center justify-center py-20 text-muted-foreground text-sm">
            Loading leads...
          </div>
        ) : filteredLeads.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-muted-foreground bg-muted/5 dark:bg-white/2 rounded-xl border border-dashed border-border/50">
            <p className="text-sm font-medium">No leads found.</p>
          </div>
        ) : (
          <LeadsTable leads={filteredLeads} onRefresh={fetchLeads} />
        )}
      </div>
    </div>
  );
};

export default LeadsListPage;
