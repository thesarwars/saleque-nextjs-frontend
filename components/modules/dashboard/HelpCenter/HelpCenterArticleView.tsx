"use client";

import React from "react";
import { ArrowLeft, Clock } from "lucide-react";
import { HelpArticle, HelpCategory } from "./helpCenterData";

interface HelpCenterArticleViewProps {
  category: HelpCategory;
  article: HelpArticle;
  onBack: () => void;
}

export const HelpCenterArticleView = ({
  category,
  article,
  onBack,
}: HelpCenterArticleViewProps) => {
  return (
    <div className="flex flex-col h-full">
      {/* Back bar */}
      <div className="flex items-center gap-2 px-5 pt-4 pb-3 border-b border-border/50 dark:border-border/30 shrink-0">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors cursor-pointer group"
        >
          <ArrowLeft size={14} className="group-hover:-translate-x-0.5 transition-transform" />
          <span>Back to {category.title}</span>
        </button>
      </div>

      {/* Article content */}
      <div className="flex-1 overflow-y-auto scrollbar-thin px-5 py-5">
        {/* Meta */}
        <div className="flex items-center gap-2 mb-3">
          <span className="text-lg">{category.emoji}</span>
          <span className="text-[11px] font-medium text-muted-foreground">
            {category.title}
          </span>
          <span className="text-muted-foreground/40">·</span>
          <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
            <Clock size={11} />
            <span>{article.readTime}</span>
          </div>
        </div>

        {/* Title */}
        <h2 className="text-base font-bold text-foreground mb-4 leading-snug">
          {article.title}
        </h2>

        {/* Body */}
        <div
          className="prose prose-sm dark:prose-invert max-w-none
            prose-p:text-sm prose-p:text-foreground/80 prose-p:leading-relaxed prose-p:mb-3
            prose-ul:text-sm prose-ul:text-foreground/80 prose-ul:pl-4 prose-ul:space-y-1 prose-ul:mb-3
            prose-ol:text-sm prose-ol:text-foreground/80 prose-ol:pl-4 prose-ol:space-y-1 prose-ol:mb-3
            prose-li:leading-relaxed
            prose-strong:text-foreground prose-strong:font-semibold
            prose-kbd:text-[11px] prose-kbd:bg-muted prose-kbd:dark:bg-white/10 prose-kbd:border prose-kbd:rounded prose-kbd:px-1 prose-kbd:py-0.5"
          dangerouslySetInnerHTML={{ __html: article.content }}
        />
      </div>

      {/* Footer CTA */}
      <div className="shrink-0 border-t border-border/50 dark:border-border/30 px-5 py-3 bg-muted/20 dark:bg-white/[0.02] flex items-center justify-between">
        <p className="text-[11px] text-muted-foreground">Was this article helpful?</p>
        <div className="flex items-center gap-2">
          <button className="text-[11px] font-semibold px-2.5 py-1 rounded-lg border border-border/60 hover:bg-muted/60 dark:hover:bg-white/10 transition-colors cursor-pointer text-muted-foreground hover:text-foreground">
            👍 Yes
          </button>
          <button className="text-[11px] font-semibold px-2.5 py-1 rounded-lg border border-border/60 hover:bg-muted/60 dark:hover:bg-white/10 transition-colors cursor-pointer text-muted-foreground hover:text-foreground">
            👎 No
          </button>
        </div>
      </div>
    </div>
  );
};

export default HelpCenterArticleView;
