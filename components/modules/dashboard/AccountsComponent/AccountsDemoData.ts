import { Insight } from "../../../shared/CommonPageDetailsComponent/types";

export interface AccountProfile {
  name: string;
  role: string;
  image?: string;
}

export interface ActivityTimelineItem {
  id: string;
  type: "Email" | "Call" | "Form" | "webinar" | "Meeting";
  title: string;
  description: string;
  date: string;
  time: string;
}

export interface Account {
  id: string;
  name: string;
  region: string;
  industry: string;
  segment: string;
  status: "Champion" | "Strategic" | "Growth" | "Seed";
  pipelineValue: number;
  openDeals: number;
  contacts: number;
  size: number;
  lastUpdates: string;
  image: string;
  tasksCount: number;
  
  // Extension for Details Page
  email?: string;
  phone?: string;
  website?: string;
  address?: string;
  revenue?: string;
  manager?: AccountProfile;
  keyContacts?: AccountProfile[];
  aiInsights?: Insight[];
  tags?: string[];
  marketSegments?: string[];
  activityTimeline?: ActivityTimelineItem[];
}

export const accountsData: Account[] = [
  {
    id: "1",
    name: "Global Manufacturing Co.",
    region: "North America",
    industry: "Manufacturing",
    segment: "Enterprise",
    status: "Champion",
    pipelineValue: 1800000, // $1.8M
    openDeals: 0,
    contacts: 6,
    size: 1200,
    lastUpdates: "Jan 1, 2025",
    image: "/assets/marketing.jpg",
    tasksCount: 0,
    email: "info@globalmanufacturing.com",
    phone: "+1(555) 987-6543",
    website: "https://globalmanufacturing.com",
    address: "456 Industrial Ave, Detroit, MI 48201",
    revenue: "$120,000,000",
    manager: {
      name: "Wanda Maximoff",
      role: "Account Manager",
      image: "/assets/avatar.jpeg"
    },
    keyContacts: [
      { name: "Jane Cooper", role: "COO", image: "/assets/avatar.jpeg" },
      { name: "Robert Fox", role: "VP Operations", image: "/assets/avatar.jpeg" }
    ],
    aiInsights: [
      { 
        id: "1", 
        title: "Account Health Trend", 
        description: "Health score improved by 12 points in the last quarter. Strong engagement across multiple touchpoints.", 
        confidence: 72, 
        type: "positive" 
      },
      { 
        id: "2", 
        title: "Expansion Opportunity", 
        description: "Account shows signs of growth potential. Consider presenting additional services", 
        confidence: 72, 
        type: "neutral" 
      },
      { 
        id: "3", 
        title: "Risk Assessment", 
        description: "Account relationship is stable with low risk indicators.", 
        confidence: 28, 
        type: "negative" 
      }
    ],
    tags: ["Marketing", "Qualified"],
    marketSegments: ["Marketing", "Enterprise", "startup", "Technology", "AI"],
    activityTimeline: [
      {
        id: "a1",
        type: "webinar",
        title: "webinar",
        description: "Attended \"Sales Automation Best Practices\" webinar",
        date: "Jan 8, 2025",
        time: "5:30 AM"
      },
      {
        id: "a2",
        type: "Email",
        title: "Email",
        description: "Requested pricing information",
        date: "Jan 7, 2025",
        time: "5:30 AM"
      },
      {
        id: "a3",
        type: "Form",
        title: "Form",
        description: "Completed lead qualification form",
        date: "Jan 6, 2025",
        time: "5:30 AM"
      }
    ]
  },
  {
    id: "2",
    name: "TechCorp Inc.",
    region: "Europe",
    industry: "Software",
    segment: "Enterprise",
    status: "Strategic",
    pipelineValue: 450000,
    openDeals: 5,
    contacts: 12,
    size: 850,
    lastUpdates: "08 Jan, 2025",
    image: "/assets/marketing.jpg",
    tasksCount: 0,
  },
  {
    id: "3",
    name: "Global Solutions",
    region: "Asia Pacific",
    industry: "Consulting",
    segment: "Mid-Market",
    status: "Growth",
    pipelineValue: 125000,
    openDeals: 1,
    contacts: 4,
    size: 45,
    lastUpdates: "12 Dec, 2024",
    image: "/assets/marketing.jpg",
    tasksCount: 0,
  },
  {
    id: "4",
    name: "Innovate AI",
    region: "North America",
    industry: "Artificial Intelligence",
    segment: "Startup",
    status: "Seed",
    pipelineValue: 50000,
    openDeals: 3,
    contacts: 8,
    size: 15,
    lastUpdates: "05 Jan, 2025",
    image: "/assets/marketing.jpg",
    tasksCount: 0,
  },
];
