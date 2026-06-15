"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { getTask } from "@/lib/task/api";
import type { Task } from "@/lib/task/types";
import TaskDetailsComponent from "@/components/modules/dashboard/TasksComponent/TaskDetails/TaskDetailsComponent";
import CaretLeft from "@/public/assets/saleque-icons/CaretLeft";

const TaskDetailsPage = () => {
  const params = useParams();
  const id = params.id as string;

  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setNotFound(false);
    getTask(id)
      .then((t) => {
        if (cancelled) return;
        setTask(t);
        setLoading(false);
      })
      .catch(() => {
        if (cancelled) return;
        setNotFound(true);
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [id, reloadTick]);

  const refresh = useCallback(() => setReloadTick((t) => t + 1), []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] text-muted-foreground text-sm">
        Loading task…
      </div>
    );
  }

  if (notFound || !task) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 p-8">
        <h2 className="text-2xl font-bold">Task not found</h2>
        <p className="text-muted-foreground italic">
          The task with ID &quot;{id}&quot; does not exist.
        </p>
        <Link
          href="/tasks/list"
          className="flex items-center gap-2 px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-all font-bold mt-4"
        >
          <CaretLeft width={14} height={14} color="currentColor" />
          Back to Tasks
        </Link>
      </div>
    );
  }

  return <TaskDetailsComponent task={task} onRefresh={refresh} />;
};

export default TaskDetailsPage;
