
import BillingComponent from "@/components/modules/dashboard/SettingsComponent/Billing/BillingComponent";

export const metadata = {
  title: "Billings & Plans | Settings",
  description: "Manage your subscription, credits, and billing methods.",
};

const BillingPage = () => {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-xl sm:text-2xl font-bold text-foreground dark:text-white">
          Billings & Plans
        </h1>
      </div>
      <BillingComponent />
    </div>
  );
};

export default BillingPage;
