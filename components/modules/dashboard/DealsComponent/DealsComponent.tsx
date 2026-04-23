// "use client";

// import React, { useState, useMemo } from "react";
// import { dealsData } from "./DealsDemoData";
// import { DealsListTab } from "./DealsListTab";
// import { DealsKanbanTab } from "./DealsKanbanTab";
// import useDebounce from "@/hooks/useDebounce";
// import KanbanViewIcon from "@/public/assets/saleque-icons/KanbanView";
// import ListIcon from "@/public/assets/saleque-icons/List";
// import { DealsFilterDropdownItems } from "./DealsFilterDropdown";
// import FilterTag from "@/components/shared/FilterTag";
// import { PageTabsComponent, TabOption } from "@/components/shared/CommonPageComponent/PageTabsComponent";
// import { PageActionToolbar } from "@/components/shared/CommonPageComponent/PageActionToolbar";
// import { ReuseableFilterDropdown } from "@/components/shared/CommonPageComponent/ReuseableFilterDropdown";

// // NOTE: DealsComponent is kept as a legacy fallback.
// // The active implementation uses deals/list/page.tsx and deals/grid/page.tsx directly.

// export const DealsComponent = () => {
//   const [activeTab, setActiveTab] = useState<"grid" | "list">("grid");
//   const [searchQuery, setSearchQuery] = useState("");
//   const [activeFilters, setActiveFilters] = useState({
//     stage: "",
//     priority: "",
//     source: "",
//     tag: ""
//   });
//   const debouncedSearch = useDebounce(searchQuery, 400);

//   const handleFilterChange = (type: "stage" | "priority" | "source" | "tag", value: string) => {
//     setActiveFilters(prev => ({ ...prev, [type]: value }));
//   };

//   const handleFilterRemove = (key: string) => {
//     setActiveFilters(prev => ({ ...prev, [key]: "" }));
//   };

//   const activeFilterTags = [
//     { key: "stage",    label: activeFilters.stage },
//     { key: "priority", label: activeFilters.priority },
//     { key: "source",   label: activeFilters.source },
//     { key: "tag",      label: activeFilters.tag },
//   ].filter(f => f.label);

//   const filteredDeals = useMemo(() => {
//     return dealsData.filter((deal) => {
//       const matchSearch = 
//         deal.name.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
//         deal.company.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
//         deal.contactEmail.toLowerCase().includes(debouncedSearch.toLowerCase());
      
//       const matchStage = !activeFilters.stage || deal.stage === activeFilters.stage;
//       const matchPriority = !activeFilters.priority || deal.priority === activeFilters.priority;

//       return matchSearch && matchStage && matchPriority;
//     });
//   }, [debouncedSearch, activeFilters]);

//   const dealTabs: TabOption<"grid" | "list">[] = [
//     { id: "grid", label: "Grid", icon: <KanbanViewIcon /> },
//     { id: "list", label: "List", icon: <ListIcon /> }
//   ];

//   return (
//     <div className="space-y-6">
//       <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
//         <PageTabsComponent
//           tabs={dealTabs}
//           activeTab={activeTab}
//           onTabChange={setActiveTab}
//         />

//         <PageActionToolbar
//           searchQuery={searchQuery}
//           onSearchChange={setSearchQuery}
//           onRefresh={() => {
//             setSearchQuery("");
//             setActiveFilters({ stage: "", priority: "", source: "", tag: "" });
//           }}
//           filterTags={activeFilterTags.map((f) => (
//             <FilterTag
//               key={f.key}
//               filterKey={f.key}
//               label={f.label}
//               onRemove={handleFilterRemove}
//             />
//           ))}
//           filterTrigger={
//             <ReuseableFilterDropdown isActive={Object.values(activeFilters).some(v => v)}>
//               <DealsFilterDropdownItems onFilterChange={handleFilterChange} activeFilters={activeFilters} />
//             </ReuseableFilterDropdown>
//           }
//         />
//       </div>

//       <div className="min-h-[400px]">
//         {activeTab === "grid" ? (
//           <DealsKanbanTab />
//         ) : (
//           <DealsListTab deals={filteredDeals} />
//         )}
//       </div>
//     </div>
//   );
// };
