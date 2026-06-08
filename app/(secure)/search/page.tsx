import { Suspense } from "react";
import SearchPageView from "@/components/modules/dashboard/Search/SearchPageView";

export const metadata = {
  title: "Search - Saleque CRM",
};

export default function SearchPage() {
  return (
    <div className="h-[calc(100vh-80px)] flex flex-col overflow-hidden">
      <Suspense>
        <SearchPageView />
      </Suspense>
    </div>
  );
}
