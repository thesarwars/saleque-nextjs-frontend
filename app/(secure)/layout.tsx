import { DashboardShell } from "@/components/modules/dashboard/DashboardShell";

// Authenticated dashboard pages render per-user, client-fetched data and several
// rely on useSearchParams(); they are never meaningfully static. Opt the whole
// (secure) group out of static prerendering so the CSR-bailout build error
// (useSearchParams without a Suspense boundary during SSG) cannot occur.
export const dynamic = "force-dynamic";

export default function HomeLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return <DashboardShell>{children}</DashboardShell>;
}
