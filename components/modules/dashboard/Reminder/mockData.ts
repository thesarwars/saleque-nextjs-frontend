export interface Reminder {
  id: string;
  title: string;
  triggerAt: string; // ISO string
  createdAt: string; // ISO string
  status: "todo" | "done";
}

export const mockReminders: Reminder[] = [
  {
    id: "1",
    title: "Follow up with John Doe",
    triggerAt: new Date(Date.now() - 60000).toISOString(), // 1 min ago
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    status: "todo",
  },
  {
    id: "2",
    title: "Prepare Q3 Marketing Report",
    triggerAt: new Date(Date.now() - 300000).toISOString(), // 5 min ago
    createdAt: new Date(Date.now() - 172800000).toISOString(),
    status: "todo",
  },
  {
    id: "3",
    title: "Client Onboarding Call - Acme Corp",
    triggerAt: new Date(Date.now() + 3600000).toISOString(), // In 1 hour
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    status: "todo",
  },
  {
    id: "4",
    title: "Review pending invoices",
    triggerAt: new Date(Date.now() + 7200000).toISOString(), // In 2 hours
    createdAt: new Date(Date.now() - 259200000).toISOString(),
    status: "todo",
  },
  {
    id: "5",
    title: "Send weekly update email to team",
    triggerAt: new Date(Date.now() + 86400000).toISOString(), // Tomorrow
    createdAt: new Date(Date.now() - 604800000).toISOString(),
    status: "todo",
  },
  {
    id: "6",
    title: "Call Sarah regarding enterprise plan",
    triggerAt: new Date(Date.now() - 3600000).toISOString(), // 1 hour ago
    createdAt: new Date(Date.now() - 172800000).toISOString(),
    status: "done",
  },
  {
    id: "7",
    title: "Update API documentation",
    triggerAt: new Date(Date.now() - 86400000).toISOString(), // Yesterday
    createdAt: new Date(Date.now() - 1209600000).toISOString(),
    status: "done",
  },
  {
    id: "8",
    title: "Approve vacation requests",
    triggerAt: new Date(Date.now() - 172800000).toISOString(), // 2 days ago
    createdAt: new Date(Date.now() - 604800000).toISOString(),
    status: "done",
  },
  {
    id: "9",
    title: "Sync with design team on mockups",
    triggerAt: new Date(Date.now() - 259200000).toISOString(), // 3 days ago
    createdAt: new Date(Date.now() - 864000000).toISOString(),
    status: "done",
  },
  {
    id: "10",
    title: "Submit expense reports",
    triggerAt: new Date(Date.now() - 604800000).toISOString(), // 1 week ago
    createdAt: new Date(Date.now() - 1209600000).toISOString(),
    status: "done",
  },
];
