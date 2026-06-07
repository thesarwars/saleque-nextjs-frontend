import { PermissionsLoader } from "@/components/shared/PermissionsLoader";
import { EmailVerificationBanner } from "@/components/shared/EmailVerificationBanner";
import { SidebarContainer } from "@/components/modules/dashboard/sidebar/SidebarContainer";
import { TopbarContainer } from "@/components/modules/dashboard/topbar/TopbarContainer";

export default function HomeLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="flex h-screen overflow-hidden">
            <PermissionsLoader />
            {/* Sidebar */}
            <SidebarContainer />

            {/* Main Content */}
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
                {/* Topbar */}
                <TopbarContainer />

                {/* Email verification banner */}
                <EmailVerificationBanner />

                {/* Content Area */}
                <main className="flex-1 overflow-y-auto scrollbar-thin bg-[#fefeff] dark:bg-[#040404] transition-colors duration-300">
                    {children}
                </main>
            </div>
        </div>
    );
}