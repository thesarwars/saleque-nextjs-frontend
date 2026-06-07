export type SearchResultType = "lead" | "deal" | "task" | "account";
export type BadgeVariant = "green" | "blue" | "amber" | "red" | "violet" | "gray";

export interface SearchResult {
  id: string;
  type: SearchResultType;
  title: string;
  subtitle: string;
  badge: string;
  badgeVariant: BadgeVariant;
  value?: string;
  image?: string;
  href: string;
}

export const ALL_SEARCH_RESULTS: SearchResult[] = [
  // Leads
  { id: "lead-1", type: "lead", title: "David Thompson", subtitle: "CMO at FastGrowth Marketing", badge: "Qualified", badgeVariant: "green", value: "$65,000", image: "/assets/avatar.jpeg", href: "/leads/list" },
  { id: "lead-2", type: "lead", title: "Sarah Johnson", subtitle: "VP of Engineering at TechCorp Inc.", badge: "Hot", badgeVariant: "red", value: "$85,000", image: "/assets/avatar.jpeg", href: "/leads/list" },
  { id: "lead-3", type: "lead", title: "Michael Chen", subtitle: "Founder & CEO at InnovateStart", badge: "Warm", badgeVariant: "amber", value: "$45,000", image: "/assets/avatar.jpeg", href: "/leads/list" },
  { id: "lead-4", type: "lead", title: "Lisa Wang", subtitle: "Operations Manager at Nexus Enterprises", badge: "Natural", badgeVariant: "gray", value: "$35,000", image: "/assets/avatar.jpeg", href: "/leads/list" },
  { id: "lead-5", type: "lead", title: "Emily Rodriguez", subtitle: "IT Director at GlobalTech Solutions", badge: "Cold", badgeVariant: "blue", value: "$120,000", image: "/assets/avatar.jpeg", href: "/leads/list" },
  // Deals
  { id: "deal-1", type: "deal", title: "Enterprise License Upgrade", subtitle: "TechCorp Inc. · John Smith", badge: "Negotiation", badgeVariant: "blue", value: "$125,000", image: "/assets/avatar.jpeg", href: "/deals/grid" },
  { id: "deal-2", type: "deal", title: "Standard License Renewal", subtitle: "Medium Business Ltd · Alice Williams", badge: "Proposal", badgeVariant: "violet", value: "$15,000", image: "/assets/avatar.jpeg", href: "/deals/grid" },
  { id: "deal-3", type: "deal", title: "Consulting Package", subtitle: "Innovate AI · Michael Chen", badge: "Discovery", badgeVariant: "gray", value: "$45,000", image: "/assets/avatar.jpeg", href: "/deals/grid" },
  { id: "deal-4", type: "deal", title: "Cloud Migration", subtitle: "Athletes First · Jim Halpert", badge: "Proposal", badgeVariant: "violet", value: "$85,000", image: "/assets/avatar.jpeg", href: "/deals/grid" },
  { id: "deal-5", type: "deal", title: "Security Audit", subtitle: "Schrute Farms · Dwight Schrute", badge: "Proposal", badgeVariant: "violet", value: "$12,500", image: "/assets/avatar.jpeg", href: "/deals/grid" },
  // Tasks
  { id: "task-1", type: "task", title: "Enterprise License Upgrade", subtitle: "Assigned to David Thompson · Due Jan 15, 2025", badge: "High", badgeVariant: "red", image: "/assets/avatar.jpeg", href: "/tasks/grid" },
  { id: "task-2", type: "task", title: "Quick Security Review", subtitle: "Assigned to David Thompson · Due Jan 5, 2025", badge: "Medium", badgeVariant: "amber", image: "/assets/avatar.jpeg", href: "/tasks/grid" },
  { id: "task-3", type: "task", title: "Update Documentation", subtitle: "Assigned to David Thompson · Due Jan 10, 2025", badge: "Low", badgeVariant: "green", image: "/assets/avatar.jpeg", href: "/tasks/grid" },
  // Accounts
  { id: "account-1", type: "account", title: "Global Manufacturing Co.", subtitle: "Manufacturing · North America · 1,200 employees", badge: "Champion", badgeVariant: "green", value: "$1,800,000", image: "/assets/marketing.jpg", href: "/accounts/list" },
  { id: "account-2", type: "account", title: "TechCorp Inc.", subtitle: "Software · Europe · 850 employees", badge: "Strategic", badgeVariant: "blue", value: "$450,000", image: "/assets/marketing.jpg", href: "/accounts/list" },
  { id: "account-3", type: "account", title: "Global Solutions", subtitle: "Consulting · Asia Pacific · 45 employees", badge: "Growth", badgeVariant: "amber", value: "$125,000", image: "/assets/marketing.jpg", href: "/accounts/list" },
  { id: "account-4", type: "account", title: "Innovate AI", subtitle: "Artificial Intelligence · Startup · 15 employees", badge: "Seed", badgeVariant: "gray", value: "$50,000", image: "/assets/marketing.jpg", href: "/accounts/list" },
];

export const RECENT_SEARCH_RESULTS: SearchResult[] = [
  { id: "lead-1", type: "lead", title: "David Thompson", subtitle: "CMO at FastGrowth Marketing", badge: "Qualified", badgeVariant: "green", value: "$65,000", image: "/assets/avatar.jpeg", href: "/leads/list" },
  { id: "deal-1", type: "deal", title: "Enterprise License Upgrade", subtitle: "TechCorp Inc. · John Smith", badge: "Negotiation", badgeVariant: "blue", value: "$125,000", image: "/assets/avatar.jpeg", href: "/deals/grid" },
  { id: "account-1", type: "account", title: "Global Manufacturing Co.", subtitle: "Manufacturing · North America", badge: "Champion", badgeVariant: "green", value: "$1,800,000", image: "/assets/marketing.jpg", href: "/accounts/list" },
  { id: "task-2", type: "task", title: "Quick Security Review", subtitle: "Assigned to David Thompson", badge: "Medium", badgeVariant: "amber", image: "/assets/avatar.jpeg", href: "/tasks/grid" },
];

export const SEARCH_RESULT_TYPES: SearchResultType[] = ["lead", "deal", "task", "account"];
