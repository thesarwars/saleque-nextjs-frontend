"use client";

import React from "react";

const SessionTabContent = () => {
    const sessions = [
        {
            platform: "Browser",
            device: "Windows Chrome",
            lastUsed: "a few seconds ago",
            access: "Current Session",
        },
    ];

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
            {/* Header Area */}
            <div className="flex flex-col gap-1">
                <h3 className="text-lg md:text-xl font-medium text-foreground dark:text-white">
                    Sessions
                </h3>
                <p className="text-muted-foreground text-[13px] mt-1">
                    Below are your recent sessions, revoke access to log out of that device.
                </p>
            </div>

            {/* Main Table Container */}
            <div className="rounded-xl border border-border/50 dark:border-white/5 bg-white dark:bg-[#10100f] overflow-hidden flex flex-col min-h-[450px]">
                
                {/* Table Header Row - Flexbox ব্যবহার করা হয়েছে গ্রিড এর বদলে */}
                <div className="flex w-full border-b border-border/50 dark:border-white/5">
                    <div className="flex-1 py-4 px-2 text-center text-[13px] font-medium text-muted-foreground/80">
                        Platform
                    </div>
                    <div className="flex-1 py-4 px-2 text-center text-[13px] font-medium text-muted-foreground/80 border-l border-border/50 dark:border-white/5">
                        Device
                    </div>
                    <div className="flex-1 py-4 px-2 text-center text-[13px] font-medium text-muted-foreground/80 border-l border-border/50 dark:border-white/5">
                        Last Used
                    </div>
                    <div className="flex-1 py-4 px-2 text-center text-[13px] font-medium text-muted-foreground/80 border-l border-border/50 dark:border-white/5">
                        Access
                    </div>
                </div>

                {/* Table Body & Vertical Dividers Container */}
                <div className="flex-1 relative flex flex-col">
                    
                    {/* Background Vertical Lines (Design নিখুঁত করার জন্য) */}
                    <div className="absolute inset-0 flex pointer-events-none">
                        <div className="flex-1 border-r border-border/50 dark:border-white/5 h-full"></div>
                        <div className="flex-1 border-r border-border/50 dark:border-white/5 h-full"></div>
                        <div className="flex-1 border-r border-border/50 dark:border-white/5 h-full"></div>
                        <div className="flex-1 h-full"></div>
                    </div>

                    {/* Content Rows */}
                    <div className="relative z-10 w-full flex flex-col">
                        {sessions.map((session, index) => (
                            <div
                                key={index}
                                className="flex w-full border-b border-border/50 dark:border-white/5 items-center"
                            >
                                <div className="flex-1 py-6 px-4 text-center text-sm font-medium text-foreground dark:text-white/90">
                                    {session.platform}
                                </div>
                                <div className="flex-1 py-6 px-4 text-center text-sm text-foreground dark:text-white/90">
                                    {session.device}
                                </div>
                                <div className="flex-1 py-6 px-4 text-center text-sm text-foreground dark:text-white/90">
                                    {session.lastUsed}
                                </div>
                                <div className="flex-1 py-6 px-4 text-center text-sm text-foreground dark:text-white/90">
                                    {session.access}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SessionTabContent;