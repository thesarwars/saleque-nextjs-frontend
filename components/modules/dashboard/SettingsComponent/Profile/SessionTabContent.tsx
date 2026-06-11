"use client";



const SessionTabContent = () => {
    const sessions = [
        {
            platform: "Browser",
            device: "Windows Chrome",
            lastUsed: "a few seconds ago",
            access: "Current Session",
        },
    ];

    const columns = ["Platform", "Device", "Last Used", "Access"] as const;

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

            {/* Desktop / Tablet: Table layout (md+) */}
            <div className="hidden md:flex rounded-xl border border-border/50 dark:border-white/5 bg-white dark:bg-[#10100f] overflow-hidden flex-col min-h-[450px]">

                {/* Table Header Row */}
                <div className="flex w-full border-b border-border/50 dark:border-white/5">
                    {columns.map((column, i) => (
                        <div
                            key={column}
                            className={`flex-1 py-4 px-2 text-center text-[13px] font-medium text-muted-foreground/80 ${i > 0 ? "border-l border-border/50 dark:border-white/5" : ""}`}
                        >
                            {column}
                        </div>
                    ))}
                </div>

                {/* Table Body & Vertical Dividers Container */}
                <div className="flex-1 relative flex flex-col">

                    {/* Background Vertical Lines  */}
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

            {/* Mobile: Stacked card layout (below md) */}
            <div className="md:hidden space-y-4">
                {sessions.map((session, index) => (
                    <div
                        key={index}
                        className="rounded-xl border border-border/50 dark:border-white/5 bg-white dark:bg-[#10100f] divide-y divide-border/50 dark:divide-white/5"
                    >
                        <div className="flex items-center justify-between gap-4 px-4 py-3">
                            <span className="text-[13px] font-medium text-muted-foreground/80">Platform</span>
                            <span className="text-sm font-medium text-foreground dark:text-white/90 text-right wrap-break-word">
                                {session.platform}
                            </span>
                        </div>
                        <div className="flex items-center justify-between gap-4 px-4 py-3">
                            <span className="text-[13px] font-medium text-muted-foreground/80">Device</span>
                            <span className="text-sm text-foreground dark:text-white/90 text-right wrap-break-word">
                                {session.device}
                            </span>
                        </div>
                        <div className="flex items-center justify-between gap-4 px-4 py-3">
                            <span className="text-[13px] font-medium text-muted-foreground/80">Last Used</span>
                            <span className="text-sm text-foreground dark:text-white/90 text-right wrap-break-word">
                                {session.lastUsed}
                            </span>
                        </div>
                        <div className="flex items-center justify-between gap-4 px-4 py-3">
                            <span className="text-[13px] font-medium text-muted-foreground/80">Access</span>
                            <span className="text-sm font-medium text-emerald-500 text-right wrap-break-word">
                                {session.access}
                            </span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default SessionTabContent;
