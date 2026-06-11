"use client";

import React, { useState } from "react";
import EmailIcon from "@/public/assets/saleque-icons/Email";
import BellIcon from "@/public/assets/saleque-icons/NotificationBell";
import PhoneIcon from "@/public/assets/saleque-icons/Call";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface NotificationSetting {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  enabled: boolean;
}

interface NotificationSectionProps {
  title: string;
  settings: NotificationSetting[];
  onToggle: (id: string) => void;
}

const NotificationItem = ({ setting, onToggle }: { setting: NotificationSetting; onToggle: (id: string) => void }) => {
  return (
    <div className="flex items-center justify-between p-4 border-b border-border/50 dark:border-white/5 last:border-0 group">
      <div className="flex items-center gap-4">
        <div className="p-3 bg-white dark:bg-[#1a1a1a] border border-border/50 dark:border-white/10 rounded-xl group-hover:border-[#f8a982]/50 transition-colors">
          {setting.icon}
        </div>
        <div className="flex flex-col">
          <span className="text-sm font-medium text-foreground dark:text-white">{setting.title}</span>
          <span className="text-xs text-muted-foreground dark:text-gray-400">{setting.description}</span>
        </div>
      </div>
      <Switch 
        checked={setting.enabled} 
        onCheckedChange={() => onToggle(setting.id)}
        className="data-[state=checked]:bg-[#f8a982] [&_[data-slot=switch-thumb]]:bg-white dark:[&_[data-slot=switch-thumb]]:bg-white"
      />
    </div>
  );
};

const NotificationSection = ({ title, settings, onToggle }: NotificationSectionProps) => {
  return (
    <div className="flex flex-col gap-4">
      <h3 className="text-lg font-semibold text-foreground dark:text-white px-2">{title}</h3>
      <div className="bg-white dark:bg-[#111111] border border-border/50 dark:border-white/10 rounded-2xl overflow-hidden shadow-sm">
        {settings.map((setting) => (
          <NotificationItem key={setting.id} setting={setting} onToggle={onToggle} />
        ))}
      </div>
    </div>
  );
};

const ReminderComponent = () => {
  const [settings, setSettings] = useState({
    channels: [
      { id: "ch-email", title: "Email Notifications", description: "Receive notifications via email", icon: <EmailIcon width={20} height={20} className="dark:text-white" />, enabled: true },
      { id: "ch-push", title: "Push Notifications", description: "Receive important alerts via browser/mobile", icon: <BellIcon width={20} height={20} className="dark:text-white" />, enabled: false },
      { id: "ch-sms", title: "SMS Notifications", description: "Receive notifications via SMS", icon: <PhoneIcon width={20} height={20} className="dark:text-white" />, enabled: false },
    ],
    activity: [
      { id: "ac-email", title: "Email Notifications", description: "Receive notifications via email", icon: <EmailIcon width={20} height={20} className="dark:text-white" />, enabled: true },
      { id: "ac-push", title: "Push Notifications", description: "Receive important alerts via browser/mobile", icon: <BellIcon width={20} height={20} className="dark:text-white" />, enabled: false },
      { id: "ac-sms", title: "SMS Notifications", description: "Receive notifications via SMS", icon: <PhoneIcon width={20} height={20} className="dark:text-white" />, enabled: false },
    ],
  });



  const handleToggle = (section: 'channels' | 'activity', id: string) => {
    setSettings(prev => ({
      ...prev,
      [section]: prev[section].map(item => 
        item.id === id ? { ...item, enabled: !item.enabled } : item
      )
    }));
  };

  const handleUpdate = () => {
  console.log("settings", settings)
  };

  return (
    <div className="flex flex-col gap-10 max-w-4xl pb-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col gap-2">
        <h2 className="text-xl sm:text-2xl font-bold text-foreground dark:text-white tracking-tight">Reminder</h2>
        <p className="text-sm text-muted-foreground">Manage how you receive alerts and notifications.</p>
      </div>

      <div className="flex flex-col gap-12">
        <NotificationSection 
          title="Notification Channels" 
          settings={settings.channels} 
          onToggle={(id) => handleToggle('channels', id)} 
        />

        <NotificationSection 
          title="Activity Notifications" 
          settings={settings.activity} 
          onToggle={(id) => handleToggle('activity', id)} 
        />
      </div>

      <div className="flex justify-end mt-4">
        <Button 
          onClick={handleUpdate}
          // disabled={isUpdating}
          className={cn(
            "bg-[#f8a982] hover:bg-[#f8a982]/90 text-black px-8 py-6 rounded-xl text-md font-semibold transition-all shadow-lg shadow-[#f8a982]/20",
            // isUpdating && "opacity-80"
          )}
        >
          {/* {isUpdating ? "Updating..." : "Update"} */}
          Update
        </Button>
      </div>
    </div>
  );
};

export default ReminderComponent;
