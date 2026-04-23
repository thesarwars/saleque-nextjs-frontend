import React from "react";
import PipelinesComponent from "@/components/modules/dashboard/SettingsComponent/Pipelines/PipelinesComponent";

export const metadata = {
  title: "Pipelines | Settings",
  description: "Manage your Deal and Task pipelines",
};

const SettingsPipelinesPage = () => {
  return (
    <div className="p-4 md:p-8">
      <PipelinesComponent />
    </div>
  );
};

export default SettingsPipelinesPage;
