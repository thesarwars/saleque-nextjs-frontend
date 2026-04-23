import { Activity, Insight, Note, Email, Media, Action } from "../../../shared/CommonPageDetailsComponent/types";

export interface Lead {
  id: string;
  name: string;
  title: string;
  company: string;
  email: string;
  phone: string;
  status: "Qualified" | "Hot" | "Warm" | "Natural" | "Cold";
  source: string;
  dealPotential: number;
  lastUpdate: string;
  image: string;
  nextAction?: string;
  tags: string[];
  linkedInUrl?: string;
  activityTimeline: Activity[];
  aiSuggestedActions: Action[];
  aiInsights: Insight[];
  engagementMetrics: {
    id: string;
    label: string;
    value: number;
    color: string;
  }[];
  emails: Email[];
  media: Media[];
  notes: Note[];
}

export const leadsData: Lead[] = [
  {
    id: "1",
    name: "David Thompson",
    title: "CMO",
    company: "FastGrowth Marketing",
    email: "dthompson@fastgrowth.com",
    phone: "+1 (555) 321-9876",
    status: "Qualified",
    source: "Webinar",
    dealPotential: 65000,
    lastUpdate: "Jan 8, 2025",
    image: "/assets/avatar.jpeg",
    nextAction: "Call after 2pm",
    tags: ["Marketing", "Qualified"],
    linkedInUrl: "#",
    activityTimeline: [
      {
        id: "a1",
        type: "webinar",
        title: "webinar",
        date: "Jan 8, 2025, 5:30 AM",
        description: 'Attended "Sales Automation Best Practices" webinar',
      },
      {
        id: "a2",
        type: "Email",
        title: "Email",
        date: "Jan 7, 2025, 5:30 AM",
        description: "Requested pricing information",
      },
      {
        id: "a3",
        type: "Form",
        title: "Form",
        date: "Jan 6, 2025, 5:30 AM",
        description: "Completed lead qualification form",
      },
    ],
    aiSuggestedActions: [
      {
        id: "s1",
        title: "Send Follow-up Email",
        description: "Based on last interaction",
        priority: "High",
      },
      {
        id: "s2",
        title: "Schedule Demo Call",
        description: "Lead ready for next stage",
        priority: "High",
      },
      {
        id: "s3",
        title: "Send Proposal",
        description: "AI suggests pricing discussion",
        priority: "Medium",
      },
      {
        id: "s4",
        title: "Book Meeting",
        description: "Decision maker available",
        priority: "Medium",
      },
    ],
    aiInsights: [
      {
        id: "i1",
        title: "High Conversion Probability",
        description: "Lead shows 89% conversion probability based on engagement patterns and behavioral analysis.",
        confidence: 89,
        type: "positive"
      },
      {
        id: "i2",
        title: "Optimal Contact Window",
        description: "Best time to reach this lead is Tuesday-Thursday, 2-4 PM EST based on previous interactions.",
        confidence: 76,
        type: "positive"
      },
    ],
    engagementMetrics: [
      { id: "m1", label: "Overall Engagement", value: 87, color: "bg-blue-500" },
      { id: "m2", label: "Email Response Rate", value: 75, color: "bg-orange-500" },
      { id: "m3", label: "Meeting Attendance", value: 92, color: "bg-emerald-500" },
    ],
    emails: [
      {
        id: "e1",
        subject: "Re: Q1 Strategy Discussion",
        preview: "I've reviewed the proposal you sent over yesterday. The timeline looks aggressive but...",
        date: "Jan 8, 2025, 10:15 AM",
        status: "received",
        isUnread: true,
      },
      {
        id: "e2",
        subject: "Project Introduction",
        preview: "Great meeting you at the webinar. I'd love to learn more about how Saleque can help...",
        date: "Jan 7, 2025, 02:30 PM",
        status: "sent",
        isUnread: false,
      },
    ],
    media: [
      {
        id: "f1",
        name: "Q1_Proposal_Final.pdf",
        type: "pdf",
        size: "2.4 MB",
        date: "Jan 8, 2025",
        url: "#",
      },
      {
        id: "f2",
        name: "Campaign_Assets.zip",
        type: "doc",
        size: "15.8 MB",
        date: "Jan 7, 2025",
        url: "#",
      },
    ],
    notes: [
      {
        id: "n1",
        content: "David mentioned they are looking to switch providers by end of Q1. Focus on migration ease during next call.",
        author: "John Doe",
        date: "Jan 8, 2025, 11:00 AM",
      },
      {
        id: "n2",
        content: "Showed high interest in the AI automation features during the webinar Q&A.",
        author: "Sarah Smith",
        date: "Jan 8, 2025, 09:30 AM",
      },
    ],
  },
  {
    id: "2",
    name: "Sarah Johnson",
    title: "VP of Engineering",
    company: "TechCorp Inc.",
    email: "sarah.johnson@techcorp.com",
    phone: "+1 (555) 123-4567",
    status: "Hot",
    source: "Website",
    dealPotential: 85000,
    lastUpdate: "Jan 7, 2025",
    image: "/assets/avatar.jpeg",
    nextAction: "Call after 2pm",
    tags: ["SaaS", "Engineering"],
    activityTimeline: [],
    aiSuggestedActions: [],
    aiInsights: [],
    engagementMetrics: [],
    emails: [],
    media: [],
    notes: [],
  },
  {
    id: "3",
    name: "Michael Chen",
    title: "Founder & CEO",
    company: "InnovateStart",
    email: "mchen@innovatestart.com",
    phone: "+1 (555) 987-6543",
    status: "Warm",
    source: "Referral",
    dealPotential: 45000,
    lastUpdate: "Jan 6, 2025",
    image: "/assets/avatar.jpeg",
    nextAction: "Call after 2pm",
    tags: ["Startup", "Founder"],
    activityTimeline: [],
    aiSuggestedActions: [],
    aiInsights: [],
    engagementMetrics: [],
    emails: [],
    media: [],
    notes: [],
  },
  {
    id: "4",
    name: "Lisa Wang",
    title: "Operations Manager",
    company: "Nexus Enterprises",
    email: "lisa.wang@nexusent.com",
    phone: "+1 (555) 654-3210",
    status: "Natural",
    source: "Email Campaign",
    dealPotential: 35000,
    lastUpdate: "Jan 5, 2025",
    image: "/assets/avatar.jpeg",
    nextAction: "Call after 2pm",
    tags: ["Operations", "Nexus"],
    activityTimeline: [],
    aiSuggestedActions: [],
    aiInsights: [],
    engagementMetrics: [],
    emails: [],
    media: [],
    notes: [],
  },
  {
    id: "5",
    name: "Emily Rodriguez",
    title: "IT Director",
    company: "GlobalTech Solutions",
    email: "emily.r@globaltech.com",
    phone: "+1 (555) 456-7890",
    status: "Cold",
    source: "LinkedIn",
    dealPotential: 120000,
    lastUpdate: "Jan 2, 2025",
    image: "/assets/avatar.jpeg",
    nextAction: "Call after 2pm",
    tags: ["IT", "Solutions"],
    activityTimeline: [],
    aiSuggestedActions: [],
    aiInsights: [],
    engagementMetrics: [],
    emails: [],
    media: [],
    notes: [],
  },
];
