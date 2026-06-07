export interface CalendarEvent {
  id: string;
  title: string;
  start: Date;
  end: Date;
  description?: string;
  location?: string;
  organizer?: string;
  type: "meeting" | "call" | "task" | "reminder" | "event";
  priority: "high" | "medium" | "low";
}

// Helper to create dates relative to the current month
const today = new Date();
const year = today.getFullYear();
const month = today.getMonth();

const d = (day: number, hour: number, minute = 0): Date =>
  new Date(year, month, day, hour, minute);

export const MOCK_EVENTS: CalendarEvent[] = [
  {
    id: "1",
    title: "Product Demo — TechCorp",
    start: d(2, 10, 0),
    end: d(2, 11, 30),
    description:
      "Present the latest CRM dashboard features to the TechCorp team. Prepare slides and demo environment beforehand.",
    location: "Zoom Meeting",
    organizer: "Sarah Johnson",
    type: "meeting",
    priority: "high",
  },
  {
    id: "2",
    title: "Follow-up Call — John Smith",
    start: d(4, 14, 0),
    end: d(4, 14, 45),
    description:
      "Discuss pricing proposal and next steps for the enterprise deal.",
    organizer: "You",
    type: "call",
    priority: "high",
  },
  {
    id: "3",
    title: "Team Standup",
    start: d(today.getDate(), 9, 0),
    end: d(today.getDate(), 9, 30),
    description: "Daily standup — review sprint progress and blockers.",
    location: "Conference Room A",
    organizer: "Mike Chen",
    type: "meeting",
    priority: "medium",
  },
  {
    id: "4",
    title: "Send Proposal to InnovateLabs",
    start: d(6, 11, 0),
    end: d(6, 12, 0),
    description:
      "Finalize and send the Q3 pricing proposal for the InnovateLabs onboarding.",
    organizer: "You",
    type: "task",
    priority: "medium",
  },
  {
    id: "5",
    title: "Client Lunch — Emma Davis",
    start: d(9, 12, 30),
    end: d(9, 14, 0),
    description:
      "Casual lunch meeting to strengthen the relationship and explore upsell opportunities.",
    location: "The Grand Café, 5th Ave",
    organizer: "You",
    type: "event",
    priority: "low",
  },
  {
    id: "6",
    title: "Quarterly Review Meeting",
    start: d(12, 15, 0),
    end: d(12, 17, 0),
    description:
      "Review Q2 performance metrics and plan Q3 sales targets with leadership.",
    location: "Board Room",
    organizer: "David Park",
    type: "meeting",
    priority: "high",
  },
  {
    id: "7",
    title: "Pipeline Cleanup Reminder",
    start: d(15, 10, 0),
    end: d(15, 10, 30),
    description:
      "Go through stale deals and update pipeline stages. Archive any dead opportunities.",
    organizer: "You",
    type: "reminder",
    priority: "low",
  },
  {
    id: "8",
    title: "Onboarding Call — StartupXYZ",
    start: d(17, 11, 0),
    end: d(17, 12, 0),
    description:
      "Kick-off onboarding session for StartupXYZ. Walk through initial setup and integrations.",
    location: "Google Meet",
    organizer: "You",
    type: "call",
    priority: "high",
  },
  {
    id: "9",
    title: "Marketing Sync",
    start: d(today.getDate(), 14, 0),
    end: d(today.getDate(), 15, 0),
    description:
      "Align with marketing on upcoming campaign schedule and lead gen targets.",
    location: "Slack Huddle",
    organizer: "Lisa Wong",
    type: "meeting",
    priority: "medium",
  },
  {
    id: "10",
    title: "Contract Renewal — GlobalTrade",
    start: d(20, 9, 0),
    end: d(20, 10, 0),
    description:
      "Negotiate and finalize the annual contract renewal with GlobalTrade Inc.",
    organizer: "You",
    type: "task",
    priority: "high",
  },
  {
    id: "11",
    title: "Design Sprint Kickoff",
    start: d(22, 13, 0),
    end: d(22, 16, 0),
    description:
      "Launch the 5-day design sprint for the new reporting module. Gather stakeholders.",
    location: "Innovation Lab",
    organizer: "Anna Lee",
    type: "event",
    priority: "medium",
  },
  {
    id: "12",
    title: "Invoice Follow-up",
    start: d(25, 10, 0),
    end: d(25, 10, 30),
    description:
      "Check on overdue invoices and send gentle reminders to clients.",
    organizer: "You",
    type: "reminder",
    priority: "low",
  },
  {
    id: "13",
    title: "Sales Training Workshop",
    start: d(27, 9, 0),
    end: d(27, 12, 0),
    description:
      "Internal workshop on advanced negotiation techniques. All sales reps must attend.",
    location: "Training Center — Floor 3",
    organizer: "HR Team",
    type: "event",
    priority: "medium",
  },
  {
    id: "14",
    title: "Strategy Call — Investor Update",
    start: d(today.getDate(), 16, 0),
    end: d(today.getDate(), 17, 0),
    description:
      "Monthly investor update call. Share growth metrics and roadmap highlights.",
    location: "Zoom Meeting",
    organizer: "CEO Office",
    type: "call",
    priority: "high",
  },
  {
    id: "15",
    title: "End-of-Month Report",
    start: d(28, 14, 0),
    end: d(28, 16, 0),
    description:
      "Compile end-of-month sales report with projections for next month.",
    organizer: "You",
    type: "task",
    priority: "medium",
  },
];
