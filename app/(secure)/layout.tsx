import { DashboardShell } from "@/components/modules/dashboard/DashboardShell";

export default function HomeLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return <DashboardShell>{children}</DashboardShell>;
}
