export interface Notification {
  id: string;
  actor: {
    name: string;
    avatar?: string;
  };
  title: string;
  preview: string;
  createdAt: string; // ISO string
  isUnread: boolean;
}

export const mockNotifications: Notification[] = [
  {
    id: "1",
    actor: {
      name: "eleantitlts",
      avatar: "/assets/RoundProfile.png",
    },
    title: "Task name",
    preview: "eleantitlts assigned this task to you",
    createdAt: new Date(Date.now() - 60000).toISOString(), // 1 min ago
    isUnread: true,
  },
  {
    id: "2",
    actor: {
      name: "John Doe",
    },
    title: "New Lead Assigned",
    preview: "John Doe assigned a new high-priority lead: Acme Corp",
    createdAt: new Date(Date.now() - 300000).toISOString(), // 5 min ago
    isUnread: true,
  },
  {
    id: "3",
    actor: {
      name: "Sarah Connor",
      avatar: "/assets/RoundProfile.png",
    },
    title: "Deal Closed",
    preview: "Sarah Connor marked the deal 'Enterprise Upgrade' as Won 🎉",
    createdAt: new Date(Date.now() - 3600000).toISOString(), // 1 hour ago
    isUnread: false,
  },
  {
    id: "4",
    actor: {
      name: "eleantitlts",
    },
    title: "Comment on Task",
    preview: "eleantitlts left a comment: 'Please check the latest design requirements.'",
    createdAt: new Date(Date.now() - 7200000).toISOString(), // 2 hours ago
    isUnread: false,
  },
  {
    id: "5",
    actor: {
      name: "Alex Mercer",
      avatar: "/assets/RoundProfile.png",
    },
    title: "Meeting Scheduled",
    preview: "Alex Mercer scheduled a call for tomorrow at 10:00 AM",
    createdAt: new Date(Date.now() - 14400000).toISOString(), // 4 hours ago
    isUnread: true,
  },
  {
    id: "6",
    actor: {
      name: "Emma Watson",
    },
    title: "Workspace Updated",
    preview: "Emma Watson updated the workspace settings for Sales HQ",
    createdAt: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
    isUnread: false,
  },
  {
    id: "7",
    actor: {
      name: "Bruce Wayne",
      avatar: "/assets/RoundProfile.png",
    },
    title: "Security Alert",
    preview: "A new login was detected from a Chrome browser on Windows",
    createdAt: new Date(Date.now() - 172800000).toISOString(), // 2 days ago
    isUnread: false,
  },
  {
    id: "8",
    actor: {
      name: "Peter Parker",
    },
    title: "Task Completed",
    preview: "Peter Parker completed the task: 'Prepare API Integration Schema'",
    createdAt: new Date(Date.now() - 259200000).toISOString(), // 3 days ago
    isUnread: false,
  },
  {
    id: "9",
    actor: {
      name: "Tony Stark",
      avatar: "/assets/RoundProfile.png",
    },
    title: "Invoice Generated",
    preview: "Invoice #INV-2026-004 has been generated and sent to the client",
    createdAt: new Date(Date.now() - 604800000).toISOString(), // 7 days ago
    isUnread: false,
  },
  {
    id: "10",
    actor: {
      name: "Clark Kent",
    },
    title: "Lead Status Changed",
    preview: "Clark Kent moved lead 'Daily Planet' to 'Proposal Sent'",
    createdAt: new Date(Date.now() - 1209600000).toISOString(), // 14 days ago
    isUnread: false,
  },
];
