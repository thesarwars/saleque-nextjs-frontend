import React from "react";
import CustomFieldsComponent from "@/components/modules/dashboard/SettingsComponent/CustomFields/CustomFieldsComponent";

export const metadata = {
  title: "Custom Fields | Settings",
  description: "Manage your custom fields for Accounts, Deals, and Leads.",
};

const CustomFieldsPage = () => {
  return (
    <div className="flex flex-col gap-6">
      <CustomFieldsComponent />
    </div>
  );
};

export default CustomFieldsPage;
