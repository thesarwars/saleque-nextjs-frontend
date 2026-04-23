// "use client";

// import React, { useState, useMemo } from "react";
// import { accountsData } from "./AccountsDemoData";
// import { AccountsTable } from "./AccountsTable";
// import { GridAccounts } from "./GridAccounts";
// import useDebounce from "@/hooks/useDebounce";
// import ListIcon from "@/public/assets/saleque-icons/List";
// import GridIcon from "@/public/assets/saleque-icons/Grid";
// import DotsNine from "@/public/assets/saleque-icons/DotsNine";
// import { FilterDropdownItems } from "./FilterDropdown";
// import FilterTag from "@/components/shared/FilterTag";
// import { PageTabsComponent, TabOption } from "@/components/shared/CommonPageComponent/PageTabsComponent";
// import { PageActionToolbar } from "@/components/shared/CommonPageComponent/PageActionToolbar";
// import { ReuseableFilterDropdown } from "@/components/shared/CommonPageComponent/ReuseableFilterDropdown";

// // NOTE: AccountsComponent is kept as a legacy fallback.
// // The active implementation uses accounts/list/page.tsx and accounts/grid/page.tsx directly.

// export const AccountsComponent = () => {
//   const [activeTab, setActiveTab] = useState<"list" | "grid" | "all">("list");
//   const [searchQuery, setSearchQuery] = useState("");
//   const [activeFilters, setActiveFilters] = useState({
//     status: "",
//     industry: "",
//     segment: "",
//     region: ""
//   });
//   const debouncedSearch = useDebounce(searchQuery, 400);

//   const handleFilterChange = (type: "status" | "industry" | "segment" | "region", value: string) => {
//     setActiveFilters(prev => ({ ...prev, [type]: value }));
//   };

//   const handleFilterRemove = (key: string) => {
//     setActiveFilters(prev => ({ ...prev, [key]: "" }));
//   };

//   const activeFilterTags = [
//     { key: "status",   label: activeFilters.status },
//     { key: "industry", label: activeFilters.industry },
//     { key: "segment",  label: activeFilters.segment },
//     { key: "region",   label: activeFilters.region },
//   ].filter(f => f.label);

//   const filteredAccounts = useMemo(() => {
//     return accountsData.filter((account) => {
//       const matchSearch =
//         account.name.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
//         account.industry.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
//         account.region.toLowerCase().includes(debouncedSearch.toLowerCase());

//       const matchStatus   = !activeFilters.status   || account.status   === activeFilters.status;
//       const matchIndustry = !activeFilters.industry || account.industry === activeFilters.industry;
//       const matchSegment  = !activeFilters.segment  || account.segment  === activeFilters.segment;
//       const matchRegion   = !activeFilters.region   || account.region   === activeFilters.region;

//       return matchSearch && matchStatus && matchIndustry && matchSegment && matchRegion;
//     });
//   }, [debouncedSearch, activeFilters]);

//   const accountTabs: TabOption<"list" | "grid" | "all">[] = [
//     { id: "list", label: "List", icon: <ListIcon /> },
//     { id: "grid", label: "Grid", icon: <GridIcon /> },
//     { id: "all",  label: "All",  icon: <DotsNine /> }
//   ];

//   return (
//     <div className="space-y-6">
//       <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
//         <PageTabsComponent
//           tabs={accountTabs}
//           activeTab={activeTab}
//           onTabChange={setActiveTab}
//         />
//         <PageActionToolbar
//           searchQuery={searchQuery}
//           onSearchChange={setSearchQuery}
//           onRefresh={() => {
//             setSearchQuery("");
//             setActiveFilters({ status: "", industry: "", segment: "", region: "" });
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
//           <AccountsTable accounts={filteredAccounts} />
//         ) : (
//           <GridAccounts accounts={filteredAccounts} />
//         )}
//       </div>
//     </div>
//   );
// };
