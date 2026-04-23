"use client"

import React, { useState } from "react"
import { FormProvider, useForm, FieldValues } from "react-hook-form"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import Plus from "@/public/assets/saleque-icons/Plus"
import DropdownSVGComponent from "@/public/assets/saleque-icons/Dropdown"
import { AddTaskModalContent } from "./AddTaskModalContent"

interface AddTaskModalProps {
    children?: React.ReactNode;
    defaultPriority?: string;
}

export const AddTaskModal = ({ children, defaultPriority }: AddTaskModalProps) => {
    const [open, setOpen] = useState(false)

    const methods = useForm({
        defaultValues: {
            title: "",
            description: "",
            assignTo: "",
            dueDate: "",
            priority: defaultPriority || "",
            relatedTo: "",
            tags: [],
        }
    })

    const onSubmit = (data: FieldValues) => {
        console.log("Task FormData ready to submit:", data)
        setOpen(false)
        methods.reset()
    }

    const handleClose = () => {
        setOpen(false)
        methods.reset()
    }

    return (
        <Dialog open={open} onOpenChange={(isOpen) => { if (isOpen) setOpen(true); else handleClose() }}>
            <DialogTrigger asChild>
                {children ? children : (
                    <div className="flex items-center bg-white dark:bg-[#1c1c1b] text-foreground dark:text-white rounded-lg border border-border dark:border-white/10 overflow-hidden shadow-sm shadow-black/5 dark:shadow-black/20 group transition-all cursor-pointer">
                        <button className="flex items-center gap-2 px-5 py-2.5 hover:bg-muted dark:hover:bg-white/5 transition-all font-semibold text-sm border-r border-border dark:border-white/10">
                            <Plus width={16} height={16} color="currentColor" />
                            Add Task
                        </button>
                        <div className="px-3 py-2.5 hover:bg-muted dark:hover:bg-white/5 transition-all">
                            <DropdownSVGComponent width={18} height={18} color="currentColor" className="opacity-60 group-hover:opacity-100 transition-opacity" />
                        </div>
                    </div>
                )}
            </DialogTrigger>
            <DialogContent
                overlayClassName="bg-black/40 backdrop-blur-sm"
                className="w-[90vw] max-w-[1200px] p-0 overflow-hidden bg-white dark:bg-[#171716] border-neutral-200 dark:border-white/5"
                showCloseButton={false}
            >
                <DialogTitle className="sr-only">Add New Task</DialogTitle>
                <DialogDescription className="sr-only">Fill in the form to create a new task.</DialogDescription>
                <FormProvider {...methods}>
                    <form onSubmit={methods.handleSubmit(onSubmit)}>
                        <AddTaskModalContent
                            onClose={handleClose}
                        />
                    </form>
                </FormProvider>
            </DialogContent>
        </Dialog>
    )
}
