export type TPlanStatus = "active" | "canceled" | "expired";

export type TPlan = {
  id: string;
  name: string;
  price: string;
  cycle: "Monthly" | "Yearly";
  nextBilling: string;
  status: TPlanStatus;
};

export type TCreditBalance = {
  monthlyFreeUsed: number;
  monthlyFreeTotal: number;
  additionalCreditsUsed: number;
  additionalCreditsTotal: number;
  isAutoRechargeEnabled: boolean;
};

export type TBillingMethod = {
  id: string;
  type: "Mastercard" | "Visa";
  cardNumber: string;
  isPrimary: boolean;
};

export type TInvoiceStatus = "Scheduled" | "Paid" | "Failed" | "Refunded";

export type TInvoice = {
  id: string;
  date: string;
  invoiceNumber: string;
  description: string;
  amount: number;
  status: TInvoiceStatus;
};

// --- Mock Data ---

export const initialPlan: TPlan = {
  id: "plan-1",
  name: "Gold",
  price: "99.99",
  cycle: "Monthly",
  nextBilling: "Sep 25, 2025",
  status: "active",
};

export const initialCreditBalance: TCreditBalance = {
  monthlyFreeUsed: 500,
  monthlyFreeTotal: 600,
  additionalCreditsUsed: 0,
  additionalCreditsTotal: 0,
  isAutoRechargeEnabled: false,
};

export const initialBillingMethods: TBillingMethod[] = [
  {
    id: "card-1",
    type: "Mastercard",
    cardNumber: "**** **** 4758",
    isPrimary: true,
  },
  {
    id: "card-2",
    type: "Visa",
    cardNumber: "**** **** 4758",
    isPrimary: false,
  },
];

export const initialInvoices: TInvoice[] = [
  {
    id: "inv-1",
    date: "Sep 25, 2025",
    invoiceNumber: "INV-9252025",
    description: "Gold",
    amount: 120,
    status: "Scheduled",
  },
  {
    id: "inv-2",
    date: "24 Jul, 2024",
    invoiceNumber: "INV-9252025",
    description: "Addition Credit: 100",
    amount: 50,
    status: "Paid",
  },
  {
    id: "inv-3",
    date: "24 Jul, 2024",
    invoiceNumber: "INV-9252025",
    description: "Gold",
    amount: 120,
    status: "Paid",
  },
  {
    id: "inv-4",
    date: "24 Jul, 2024",
    invoiceNumber: "INV-9252025",
    description: "Gold",
    amount: 120,
    status: "Paid",
  },
];
