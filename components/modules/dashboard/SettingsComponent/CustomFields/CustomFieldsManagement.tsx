"use client";

import React from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Can } from "@/components/shared/Can";

interface CustomFieldsManagementProps {
  onAddField: () => void;
}

const CustomFieldsManagement = ({ onAddField }: CustomFieldsManagementProps) => {
  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
      <h3 className="text-xl sm:text-2xl font-bold text-foreground dark:text-white">
        Add Fields
      </h3>

      <Can perm="manage:custom_field:workspace">
        <Button
          onClick={onAddField}
          className="w-full md:w-auto justify-center bg-[#f8a982] hover:bg-[#f8a982]/90 text-black px-6 h-11 rounded-xl text-sm font-bold flex items-center gap-2 transition-all shadow-lg active:scale-95 border-none"
        >
          <Plus size={18} />
          Add Field
        </Button>
      </Can>
    </div>
  );
};

export default CustomFieldsManagement;
