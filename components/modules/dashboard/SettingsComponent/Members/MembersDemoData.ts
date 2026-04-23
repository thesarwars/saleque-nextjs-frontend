export interface Member {
  id: string;
  name: string;
  email: string;
  role: string;
  joined: string;
  lastSeen: string;
  image: string;
  status: "Online" | "Offline" | "Away";
  isInvited?: boolean;
}

export const membersDemoData: Member[] = [
  {
    id: "1",
    name: "Member 1",
    email: "member1@gmail.com",
    role: "Admin",
    joined: "01 Jan, 2025. 06:85 pm",
    lastSeen: "Online",
    image: "/assets/avatar.jpeg",
    status: "Online",
  },
  {
    id: "2",
    name: "Member 1",
    email: "member1@gmail.com",
    role: "Admin",
    joined: "01 Jan, 2025. 06:85 pm",
    lastSeen: "Online",
    image: "/assets/avatar.jpeg",
    status: "Online",
    isInvited: true,
  },
  {
    id: "3",
    name: "Alex Rivera",
    email: "alex.rivera@example.com",
    role: "Editor",
    joined: "12 Feb, 2025. 10:30 am",
    lastSeen: "Online",
    image: "/assets/avatar.jpeg",
    status: "Online",
  },
  {
    id: "4",
    name: "Sarah Chen",
    email: "sarah.c@company.com",
    role: "Viewer",
    joined: "05 Mar, 2025. 02:15 pm",
    lastSeen: "2 hours ago",
    image: "/assets/avatar.jpeg",
    status: "Offline",
  },
];
