"use client";

import React, { useMemo } from "react";
import { Task } from "./TasksDemoData";
import { TableComponent, TableHeader } from "@/components/shared/CommonPageComponent/TableComponent";
import { TasksTableRow } from "./TasksTableRow";
import ArrowUpDown from "@/public/assets/saleque-icons/ArrowUpDown";

interface TasksListTabProps {
  tasks: Task[];
}

export const TasksListTab = ({ tasks }: TasksListTabProps) => {
  const headers: TableHeader[] = useMemo(() => [
    { label: "Task", icon: <ArrowUpDown width={14} height={14} color="currentColor" /> },
    { label: "Assigned To" },
    { label: "Created at", align: "center" },
    { label: "Due Date", align: "center" },
    { label: "Estimation Time", align: "center" },
    { label: "Spent", align: "center" },
    { label: "Status", align: "center" },
    { label: "Priority", align: "center" },
    { label: "Action", align: "center" },
  ], []);

  return (
    <TableComponent
      headers={headers}
      items={tasks}
      RowComponent={TasksTableRow}
    />
  );
};
