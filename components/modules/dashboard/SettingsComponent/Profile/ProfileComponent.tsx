"use client";

import React, { useState } from "react";
import { DetailsTabs } from "@/components/shared/CommonPageDetailsComponent/DetailsTabs";
import ProfilePictureSection from "./ProfilePictureSection";
import ProfileForm from "./ProfileForm";
import DeleteAccountSection from "./DeleteAccountSection";
import PasswordTabContent from "./PasswordTabContent";
import SessionTabContent from "./SessionTabContent";

const TABS = ["Account", "Password", "Session"];


const ProfileComponent = () => {
    const [activeTab, setActiveTab] = useState("Account");

    const profileMockData = {
        fullName: "Elegant IT Limited",
        username: "elegantittd",
        email: "elegantitlimited@gmail.com",
        phoneNumber: "+93 99999 99999",
        company: "Saleque Inc.",
        jobTitle: "Sales Manager",
        bio: "Experienced sales professional with a passion for building relationships and driving revenue growth.",
        website: "https://johndoe.com",
        linkedin: "https://linkedin.com/in/johndoe",
        avatar: "/assets/avatar.jpeg"
    };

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
                        <ProfilePictureSection currentAvatar={profileMockData.avatar} />
                        <ProfileForm defaultValues={profileMockData} />
                        <DeleteAccountSection userEmail={profileMockData.email} />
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
