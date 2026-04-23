"use client";


import { useParams } from "next/navigation";
import { tasksData } from "@/components/modules/dashboard/TasksComponent/TasksDemoData";
import TaskDetailsComponent from "@/components/modules/dashboard/TasksComponent/TaskDetails/TaskDetailsComponent";
import Link from "next/link";
import CaretLeft from "@/public/assets/saleque-icons/CaretLeft";

const TaskDetailsPage = () => {
    const params = useParams();
    const id = params.id as string;
    
    // Find task by ID
    const task = tasksData.find((t) => t.id === id);

    if (!task) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 p-8 bg-[#000000] text-white">
                <h2 className="text-2xl font-bold text-white">Task not found</h2>
                <p className="text-muted-foreground italic">The task with ID &quot;{id}&quot; does not exist.</p>
                <Link 
                    href="/tasks"
                    className="flex items-center gap-2 px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-all font-bold mt-4"
                >
                    <CaretLeft width={14} height={14} color="currentColor" />
                    Back to Tasks
                </Link>
            </div>
        );
    }

    return (
        <TaskDetailsComponent task={task} />
    );
};

export default TaskDetailsPage;
