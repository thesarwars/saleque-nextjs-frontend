"use client";

import React, { ReactNode } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

interface ReuseableModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  title?: ReactNode;
  description?: ReactNode;
  children: ReactNode;
  className?: string;
  maxWidth?: string;
  overlayClassName?: string;
  showCloseButton?: boolean;
  trigger?: ReactNode;
  showHeader?: boolean;
}

const ReuseableModal = ({
  isOpen,
  onOpenChange,
  title,
  description,
  children,
  className,
  maxWidth = "500px",
  overlayClassName = "bg-black/40 backdrop-blur-sm",
  showCloseButton = true,
  trigger,
  showHeader = true,
}: ReuseableModalProps) => {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      <DialogContent
        overlayClassName={overlayClassName}
        showCloseButton={showCloseButton}
        className={cn(
          "flex flex-col w-[calc(100vw-2rem)] max-h-[90vh] p-0 bg-white dark:bg-[#171716] border-white/5 text-foreground dark:text-white overflow-hidden rounded-2xl shadow-2xl",
          className
        )}
        style={{ maxWidth }}
      >
        <div className="flex flex-col flex-1 min-h-0">
          {showHeader && (title || description) ? (
            <DialogHeader className="p-6 pb-4 border-b border-border dark:border-white/10">
              {title && (
                <DialogTitle className="md:text-2xl text-xl font-bold text-foreground dark:text-white">
                  {title}
                </DialogTitle>
              )}
              {description && (
                <DialogDescription className="text-sm text-muted-foreground">
                  {description}
                </DialogDescription>
              )}
            </DialogHeader>
          ) : (
            <>
              {title && <DialogTitle className="sr-only">{title}</DialogTitle>}
              {description && (
                <DialogDescription className="sr-only">
                  {description}
                </DialogDescription>
              )}
            </>
          )}

          <div className="flex-1 min-h-0 overflow-y-auto">
            {children}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ReuseableModal;
