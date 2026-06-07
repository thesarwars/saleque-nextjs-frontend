import TrashView from "@/components/modules/dashboard/Trash/TrashView";

export const metadata = {
  title: "Trash - Saleque CRM",
};

export default function TrashPage() {
  return (
    <div className="h-[calc(100vh-80px)] flex flex-col overflow-hidden">
      <TrashView />
    </div>
  );
}
