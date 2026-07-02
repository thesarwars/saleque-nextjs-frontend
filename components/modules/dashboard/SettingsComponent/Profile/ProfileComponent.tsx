"use client";

import React, { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { DetailsTabs } from "@/components/shared/CommonPageDetailsComponent/DetailsTabs";
import ProfilePictureSection from "./ProfilePictureSection";
import ProfileForm from "./ProfileForm";
import GoogleCalendarSection from "./GoogleCalendarSection";
import DeleteAccountSection from "./DeleteAccountSection";
import PasswordTabContent from "./PasswordTabContent";
import SessionTabContent from "./SessionTabContent";
import { getMe } from "@/lib/auth/api";
import { getClientAccessToken, getUserProfile, saveUserProfile } from "@/lib/auth/userProfile";

const TABS = ["Account", "Password", "Session"];

const emptyProfile = {
    fullName: "",
    username: "",
    email: "",
    phoneNumber: "",
    company: "",
    jobTitle: "",
    bio: "",
    website: "",
    linkedin: "",
    avatar: "",
};

const ProfileComponent = () => {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();

    // Tab lives in the URL (?tab=password) so refresh / share keeps the selection
    const tabParam = searchParams.get("tab")?.toLowerCase();
    const activeTab = TABS.find((t) => t.toLowerCase() === tabParam) ?? "Account";

    const setActiveTab = (tab: string) => {
        const params = new URLSearchParams(searchParams.toString());
        if (tab === "Account") params.delete("tab");
        else params.set("tab", tab.toLowerCase());
        const qs = params.toString();
        router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    };

    const [profileData, setProfileData] = useState(emptyProfile);

    useEffect(() => {
        const token = getClientAccessToken();
        if (!token) return;
        // Fall back to the cached session profile if the API call fails
        getMe(token)
            .then((me) => {
                saveUserProfile(me);
                setProfileData((prev) => ({ ...prev, fullName: me.full_name, email: me.email }));
            })
            .catch(() => {
                const cached = getUserProfile();
                if (cached) {
                    setProfileData((prev) => ({ ...prev, fullName: cached.full_name, email: cached.email }));
                }
            });
    }, []);

    return (
        <div className="flex flex-col gap-10">
            {/* Page Header */}
            <div className="flex flex-col gap-8">
                <h2 className="text-xl sm:text-2xl font-bold text-foreground dark:text-white tracking-tight">Profile</h2>
                <DetailsTabs 
                    tabs={TABS} 
                    activeTab={activeTab} 
                    onTabChange={setActiveTab} 
                    className="mx-0 mt-0"
                />
            </div>

            {/* Tab Content */}
            <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
                {activeTab === "Account" && (
                    <div className="flex flex-col gap-10">
                        <ProfilePictureSection currentAvatar={profileData.avatar} />
                        <ProfileForm key={profileData.email} defaultValues={profileData} />
                        <GoogleCalendarSection />
                        <DeleteAccountSection userEmail={profileData.email} />
                    </div>
                )}
                {activeTab === "Password" && (
                    <PasswordTabContent />
                )}
                {activeTab === "Session" && (
                    <SessionTabContent />
                )}
            </div>

        </div>
    );
};

export default ProfileComponent;
