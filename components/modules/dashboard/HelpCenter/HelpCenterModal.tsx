"use client";

import React, { useState } from "react";
import { LifeBuoy } from "lucide-react";
import ReuseableModal from "@/components/shared/CommonPageComponent/ReuseableModal";
import HelpCenterHome from "./HelpCenterHome";
import HelpCenterArticleView from "./HelpCenterArticleView";
import { HelpArticle, HelpCategory } from "./helpCenterData";

type ViewState =
  | { page: "home" }
  | { page: "article"; category: HelpCategory; article: HelpArticle };

interface HelpCenterModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HelpCenterModal = ({ isOpen, onClose }: HelpCenterModalProps) => {
  const [view, setView] = useState<ViewState>({ page: "home" });

  const handleClose = () => {
    setView({ page: "home" });
    onClose();
  };

  const title =
    view.page === "article" ? (
      <div className="flex items-center gap-2.5">
        <div className="w-7 h-7 rounded-lg bg-blue-100 dark:bg-blue-950/40 flex items-center justify-center">
          <LifeBuoy size={15} className="text-blue-600 dark:text-blue-400" />
        </div>
        <span>Help Center</span>
      </div>
    ) : (
      <div className="flex items-center gap-2.5">
        <div className="w-7 h-7 rounded-lg bg-blue-100 dark:bg-blue-950/40 flex items-center justify-center">
          <LifeBuoy size={15} className="text-blue-600 dark:text-blue-400" />
        </div>
        <span>Help Center</span>
      </div>
    );

  const description =
    view.page === "home"
      ? "Search articles or browse categories below."
      : undefined;

  return (
    <ReuseableModal
      isOpen={isOpen}
      onOpenChange={(open) => !open && handleClose()}
      title={title}
      description={description}
      showHeader
      showCloseButton
      maxWidth="580px"
      overlayClassName="bg-black/40 backdrop-blur-sm"
      className="max-h-[80vh]"
    >
      <div style={{ maxHeight: "calc(80vh - 88px)", overflowY: "auto" }} className="scrollbar-thin">
        {view.page === "home" && (
          <HelpCenterHome
            onSelectArticle={(category, article) =>
              setView({ page: "article", category, article })
            }
          />
        )}
        {view.page === "article" && (
          <HelpCenterArticleView
            category={view.category}
            article={view.article}
            onBack={() => setView({ page: "home" })}
          />
        )}
      </div>
    </ReuseableModal>
  );
};

export default HelpCenterModal;
