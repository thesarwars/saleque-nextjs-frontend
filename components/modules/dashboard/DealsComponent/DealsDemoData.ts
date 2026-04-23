import { Activity, Insight, Action } from "../../../shared/CommonPageDetailsComponent/types";

export interface Stage {
  id: string;
  name: string;
  color: string;
  order: number;
}

export interface Deal {
  id: string;
  name: string;
  company: string;
  amount: number;
  stage: Stage; // Updated to object
  priority: "High" | "Medium" | "Low";
  lastUpdates: string;
  createdAt: string;
  contactName: string;
  contactEmail: string;
  image?: string;
  // Extended fields for Details view
  winProbability?: number;
  owner?: { name: string; image?: string };
  source?: string;
  closeDate?: { date: string; status?: string; isOverdue?: boolean };
  pipeline?: string;
  healthMetrics?: { id: string; label: string; value: number; color: string; statusText?: string }[];
  aiInsights?: Insight[];
  aiSuggestedActions?: Action[];
  activityTimeline?: Activity[];
  tags?: string[];
}

export const stages: Stage[] = [
  { id: "discovery", name: "Discovery", color: "#6366F1", order: 1 },
  { id: "qualification", name: "Qualification", color: "#F59E0B", order: 2 },
  { id: "proposal", name: "Proposal", color: "#8B5CF6", order: 3 },
  { id: "negotiation", name: "Negotiation", color: "#3B82F6", order: 4 },
  { id: "closed-won", name: "Closed Won", color: "#10B981", order: 5 },
  { id: "closed-lost", name: "Closed Lost", color: "#EF4444", order: 6 },
];

export const dealsData: Deal[] = [
  {
    id: "1",
    name: "Enterprise License Upgrade",
    company: "TechCorp Inc.",
    amount: 125000,
    stage: stages[3], // Negotiation
    priority: "High",
    lastUpdates: "Jan 8, 2025",
    createdAt: "Jan 2, 2025",
    contactName: "John Smith",
    contactEmail: "jsmith@techcorp.com",
    image: "/assets/avatar.jpeg",
    winProbability: 25,
    owner: { name: "Sarah Johnson", image: "/assets/avatar.jpeg" },
    source: "Existing Customer",
    closeDate: { date: "Feb 15, 2025", status: "Overdue", isOverdue: true },
    pipeline: "Main Sales Pipeline",
    tags: ["High Priority", "Negotiation"],
    healthMetrics: [
      { id: "h1", label: "Engagement Score", value: 85, color: "bg-emerald-500" },
      { id: "h2", label: "Timeline Health", value: 40, color: "bg-red-500", statusText: "Behind" },
      { id: "h3", label: "Stakeholder Buy-in", value: 65, color: "bg-amber-500", statusText: "Moderate" },
    ],
    aiInsights: [
      {
        id: "i1",
        title: "Win Probability Analysis",
        description: "AI calculates 78% win probability based on historical patterns and current engagement.",
        confidence: 78,
        type: "positive"
      },
      {
        id: "i2",
        title: "Predicted Close Date",
        description: "Based on current stage velocity, deal likely to close on Feb 12, 2025.",
        confidence: 75,
        type: "neutral"
      }
    ],
    aiSuggestedActions: [
      { id: "s1", title: "Send Follow-up Email", description: "Based on last interaction", priority: "High" },
      { id: "s2", title: "Schedule Demo Call", description: "Lead ready for next stage", priority: "High" },
    ],
    activityTimeline: [
      { id: "a1", type: "webinar", title: "webinar", date: "Jan 8, 2025, 5:30 AM", description: 'Attended "Sales Automation Best Practices" webinar' },
    ],
  },
  {
    id: "2",
    name: "Standard License Renewal",
    company: "Medium Business Ltd",
    amount: 15000,
    stage: stages[2], // Proposal
    priority: "Medium",
    lastUpdates: "Jan 5, 2025",
    createdAt: "Jan 1, 2025",
    contactName: "Alice Williams",
    contactEmail: "alice@mbl.com",
    image: "/assets/avatar.jpeg",
  },
  {
    id: "3",
    name: "Consulting Package",
    company: "Innovate AI",
    amount: 45000,
    stage: stages[0], // Discovery
    priority: "Low",
    lastUpdates: "Jan 10, 2025",
    createdAt: "Jan 5, 2025",
    contactName: "Michael Chen",
    contactEmail: "mchen@innovate.ai",
    image: "/assets/avatar.jpeg",
  },
  {
    id: "4",
    name: "SaaS Subscription",
    company: "Dunder Mifflin",
    amount: 32000,
    stage: stages[0], // Discovery
    priority: "Medium",
    lastUpdates: "Jan 12, 2025",
    createdAt: "Jan 6, 2025",
    contactName: "Michael Scott",
    contactEmail: "mscott@dm.com",
    image: "/assets/avatar.jpeg",
  },
  {
    id: "5",
    name: "Mobile App Dev",
    company: "Scranton Business",
    amount: 58000,
    stage: stages[0], // Discovery
    priority: "Medium",
    lastUpdates: "Jan 14, 2025",
    createdAt: "Jan 8, 2025",
    contactName: "Pam Beesly",
    contactEmail: "pam@scranton.com",
    image: "/assets/avatar.jpeg",
  },
  {
    id: "6",
    name: "Cloud Migration",
    company: "Athletes First",
    amount: 85000,
    stage: stages[2], // Proposal
    priority: "High",
    lastUpdates: "Jan 15, 2025",
    createdAt: "Jan 9, 2025",
    contactName: "Jim Halpert",
    contactEmail: "jim@af.com",
    image: "/assets/avatar.jpeg",
  },
  {
    id: "7",
    name: "Security Audit",
    company: "Schrute Farms",
    amount: 12500,
    stage: stages[2], // Proposal
    priority: "Low",
    lastUpdates: "Jan 16, 2025",
    createdAt: "Jan 10, 2025",
    contactName: "Dwight Schrute",
    contactEmail: "dwight@schrute.com",
    image: "/assets/avatar.jpeg",
  }
];
