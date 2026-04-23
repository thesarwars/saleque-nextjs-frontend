// "use client";

// import React, { useState, useMemo } from "react";
// import { leadsData } from "./LeadsDemoData";
// import { LeadsTable } from "./LeadsTable";
// import { GridLeads } from "./GridLeads";
// import useDebounce from "@/hooks/useDebounce";
// import ListIcon from "@/public/assets/saleque-icons/List";
// import GridIcon from "@/public/assets/saleque-icons/Grid";
// import DotsNine from "@/public/assets/saleque-icons/DotsNine";
// import { FilterDropdownItems } from "./FilterDropdown";
// import FilterTag from "@/components/shared/FilterTag";
// import { PageTabsComponent, TabOption } from "@/components/shared/CommonPageComponent/PageTabsComponent";
// import { PageActionToolbar } from "@/components/shared/CommonPageComponent/PageActionToolbar";
// import { ReuseableFilterDropdown } from "@/components/shared/CommonPageComponent/ReuseableFilterDropdown";

// // NOTE: LeadsComponent is kept as a legacy fallback.
// // The active implementation uses leads/list/page.tsx and leads/grid/page.tsx directly.

// export const LeadsComponent = () => {
//   const [activeTab, setActiveTab] = useState<"list" | "grid" | "all">("list");
//   const [searchQuery, setSearchQuery] = useState("");
//   const [activeFilters, setActiveFilters] = useState({
//     status: "",
//     source: "",
//     tag: ""
//   });
//   const debouncedSearch = useDebounce(searchQuery, 400);

//   const handleFilterChange = (type: "status" | "source" | "tag", value: string) => {
//     setActiveFilters(prev => ({ ...prev, [type]: value }));
//   };

//   const handleFilterRemove = (key: string) => {
//     setActiveFilters(prev => ({ ...prev, [key]: "" }));
//   };

//   const activeFilterTags = [
//     { key: "status", label: activeFilters.status },
//     { key: "source", label: activeFilters.source },
//     { key: "tag",    label: activeFilters.tag },
//   ].filter(f => f.label);

//   const filteredLeads = useMemo(() => {
//     return leadsData.filter((lead) => {
//       const matchSearch =
//         lead.name.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
//         lead.company.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
//         lead.email.toLowerCase().includes(debouncedSearch.toLowerCase());

//       const matchStatus = !activeFilters.status || lead.status === activeFilters.status;
//       const matchSource = !activeFilters.source || lead.source === activeFilters.source;
//       const matchTag = !activeFilters.tag || lead.tags.includes(activeFilters.tag);

//       return matchSearch && matchStatus && matchSource && matchTag;
//     });
//   }, [debouncedSearch, activeFilters]);

//   const leadTabs: TabOption<"list" | "grid" | "all">[] = [
//     { id: "list", label: "List", icon: <ListIcon /> },
//     { id: "grid", label: "Grid", icon: <GridIcon /> },
//     { id: "all",  label: "All",  icon: <DotsNine /> }
//   ];

//   return (
//     <div className="space-y-6">
//       <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
//         <PageTabsComponent
//           tabs={leadTabs}
//           activeTab={activeTab}
//           onTabChange={setActiveTab}
//         />
//         <PageActionToolbar
//           searchQuery={searchQuery}
//           onSearchChange={setSearchQuery}
//           onRefresh={() => {
//             setSearchQuery("");
//             setActiveFilters({ status: "", source: "", tag: "" });
//           }}
//           filterTags={activeFilterTags.map((f) => (
//             <FilterTag key={f.key} filterKey={f.key} label={f.label} onRemove={handleFilterRemove} />
//           ))}
//           filterTrigger={
//             <ReuseableFilterDropdown isActive={Object.values(activeFilters).some(v => v)}>
//               <FilterDropdownItems onFilterChange={handleFilterChange} activeFilters={activeFilters} />
//             </ReuseableFilterDropdown>
//           }
//         />
//       </div>

//       <div className="min-h-[400px]">
//         {activeTab === "list" ? (
//           <LeadsTable leads={filteredLeads} />
//         ) : (
//           <GridLeads leads={filteredLeads} />
//         )}
//       </div>
//     </div>
//   );
// };
