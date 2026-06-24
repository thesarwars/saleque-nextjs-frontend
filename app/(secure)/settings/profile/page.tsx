import { Suspense } from "react";

import ProfileComponent from "@/components/modules/dashboard/SettingsComponent/Profile/ProfileComponent";

const ProfilePage = () => {
    return (
        <Suspense fallback={<p className="text-muted-foreground font-medium">Loading…</p>}>
            <ProfileComponent />
        </Suspense>
    );
};

export default ProfilePage;
