export type TrashItemType = "lead" | "deal" | "task" | "account";
export type BadgeVariant = "green" | "blue" | "amber" | "red" | "violet" | "gray";

export interface TrashedItem {
  id: string;
  type: TrashItemType;
  name: string;
  subtitle: string;
  badge: string;
  badgeVariant: BadgeVariant;
  value?: string;
  image?: string;
  deletedAt: string;
  deletedBy: string;
  expiresAt: string;
}

export const TRASH_MOCK_DATA: TrashedItem[] = [
  // Leads
  {
    id: "trash-lead-1",
    type: "lead",
    name: "David Thompson",
    subtitle: "CMO at FastGrowth Marketing",
    badge: "Qualified",
    badgeVariant: "green",
    value: "$65,000",
    image: "/assets/avatar.jpeg",
    deletedAt: "2026-06-05T10:30:00Z",
    deletedBy: "Arfaz Ahamed",
    expiresAt: "2026-07-05T10:30:00Z",
  },
  {
    id: "trash-lead-2",
    type: "lead",
    name: "Emily Rodriguez",
    subtitle: "IT Director at GlobalTech Solutions",
    badge: "Cold",
    badgeVariant: "blue",
    value: "$120,000",
    image: "/assets/avatar.jpeg",
    deletedAt: "2026-05-08T09:00:00Z",
    deletedBy: "Arfaz Ahamed",
    expiresAt: "2026-06-07T09:00:00Z",
  },
  {
    id: "trash-lead-3",
    type: "lead",
    name: "Lisa Wang",
    subtitle: "Operations Manager at Nexus Enterprises",
    badge: "Natural",
    badgeVariant: "amber",
    value: "$35,000",
    image: "/assets/avatar.jpeg",
    deletedAt: "2026-06-01T14:00:00Z",
    deletedBy: "Arfaz Ahamed",
    expiresAt: "2026-07-01T14:00:00Z",
  },
  // Deals
  {
    id: "trash-deal-1",
    type: "deal",
    name: "Enterprise License Upgrade",
    subtitle: "TechCorp Inc. · John Smith",
    badge: "Negotiation",
    badgeVariant: "blue",
    value: "$125,000",
    image: "/assets/avatar.jpeg",
    deletedAt: "2026-06-04T11:00:00Z",
    deletedBy: "Arfaz Ahamed",
    expiresAt: "2026-07-04T11:00:00Z",
  },
  {
    id: "trash-deal-2",
    type: "deal",
    name: "Security Audit",
    subtitle: "Schrute Farms · Dwight Schrute",
    badge: "Proposal",
    badgeVariant: "violet",
    value: "$12,500",
    image: "/assets/avatar.jpeg",
    deletedAt: "2026-05-10T08:00:00Z",
    deletedBy: "Arfaz Ahamed",
    expiresAt: "2026-06-09T08:00:00Z",
  },
  {
    id: "trash-deal-3",
    type: "deal",
    name: "Consulting Package",
    subtitle: "Innovate AI · Michael Chen",
    badge: "Discovery",
    badgeVariant: "gray",
    value: "$45,000",
    image: "/assets/avatar.jpeg",
    deletedAt: "2026-05-28T15:00:00Z",
    deletedBy: "Arfaz Ahamed",
    expiresAt: "2026-06-27T15:00:00Z",
  },
  // Tasks
  {
    id: "trash-task-1",
    type: "task",
    name: "Enterprise License Upgrade",
    subtitle: "Assigned to David Thompson · Due Jan 15, 2025",
    badge: "High",
    badgeVariant: "red",
    image: "/assets/avatar.jpeg",
    deletedAt: "2026-06-03T09:00:00Z",
    deletedBy: "Arfaz Ahamed",
    expiresAt: "2026-07-03T09:00:00Z",
  },
  {
    id: "trash-task-2",
    type: "task",
    name: "Quick Security Review",
    subtitle: "Assigned to David Thompson · Due Jan 5, 2025",
    badge: "Medium",
    badgeVariant: "amber",
    image: "/assets/avatar.jpeg",
    deletedAt: "2026-05-08T10:00:00Z",
    deletedBy: "Arfaz Ahamed",
    expiresAt: "2026-06-07T10:00:00Z",
  },
  {
    id: "trash-task-3",
    type: "task",
    name: "Update Documentation",
    subtitle: "Assigned to David Thompson · Due Jan 10, 2025",
    badge: "Low",
    badgeVariant: "green",
    image: "/assets/avatar.jpeg",
    deletedAt: "2026-05-31T11:00:00Z",
    deletedBy: "Arfaz Ahamed",
    expiresAt: "2026-06-30T11:00:00Z",
  },
  // Accounts
  {
    id: "trash-account-1",
    type: "account",
    name: "Global Manufacturing Co.",
    subtitle: "Manufacturing · North America · 1,200 employees",
    badge: "Champion",
    badgeVariant: "green",
    value: "$1,800,000",
    image: "/assets/marketing.jpg",
    deletedAt: "2026-06-02T08:00:00Z",
    deletedBy: "Arfaz Ahamed",
    expiresAt: "2026-07-02T08:00:00Z",
  },
  {
    id: "trash-account-2",
    type: "account",
    name: "Innovate AI",
    subtitle: "Artificial Intelligence · Startup · 15 employees",
    badge: "Seed",
    badgeVariant: "gray",
    value: "$50,000",
    image: "/assets/marketing.jpg",
    deletedAt: "2026-05-06T12:00:00Z",
    deletedBy: "Arfaz Ahamed",
    expiresAt: "2026-06-05T12:00:00Z",
  },
  {
    id: "trash-account-3",
    type: "account",
    name: "Global Solutions",
    subtitle: "Consulting · Asia Pacific · 45 employees",
    badge: "Growth",
    badgeVariant: "blue",
    value: "$125,000",
    image: "/assets/marketing.jpg",
    deletedAt: "2026-05-25T14:00:00Z",
    deletedBy: "Arfaz Ahamed",
    expiresAt: "2026-06-24T14:00:00Z",
  },
];
