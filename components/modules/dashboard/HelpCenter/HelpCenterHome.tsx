"use client";

import React, { useMemo, useState } from "react";
import { Search, ChevronRight, Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import { HELP_CATEGORIES, HelpArticle, HelpCategory } from "./helpCenterData";

interface HelpCenterHomeProps {
  onSelectArticle: (category: HelpCategory, article: HelpArticle) => void;
}

export const HelpCenterHome = ({ onSelectArticle }: HelpCenterHomeProps) => {
  const [query, setQuery] = useState("");

  const searchResults = useMemo(() => {
    if (!query.trim()) return null;
    const q = query.toLowerCase();
    const results: { category: HelpCategory; article: HelpArticle }[] = [];
    HELP_CATEGORIES.forEach((cat) => {
      cat.articles.forEach((art) => {
        if (
          art.title.toLowerCase().includes(q) ||
          art.summary.toLowerCase().includes(q)
        ) {
          results.push({ category: cat, article: art });
        }
      });
    });
    return results;
  }, [query]);

  return (
    <div className="flex flex-col">
      {/* Search */}
      <div className="px-5 pt-5 pb-4">
        <div className="relative">
          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search articles..."
            className="w-full pl-8 pr-4 py-2 text-sm rounded-xl bg-muted/40 dark:bg-white/5 border border-border/60 dark:border-border/40 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition-all"
          />
        </div>
      </div>

      {/* Search Results */}
      {searchResults !== null && (
        <div className="px-5 pb-5">
          {searchResults.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">
              No articles found for &quot;{query}&quot;
            </p>
          ) : (
            <div className="space-y-1">
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-2">
                {searchResults.length} result{searchResults.length !== 1 ? "s" : ""}
              </p>
              {searchResults.map(({ category, article }) => (
                <ArticleRow
                  key={article.id}
                  article={article}
                  categoryEmoji={category.emoji}
                  onClick={() => onSelectArticle(category, article)}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Category Grid */}
      {searchResults === null && (
        <div className="px-5 pb-5 space-y-5">
          <div className="grid grid-cols-2 gap-3">
            {HELP_CATEGORIES.map((cat) => (
              <CategoryCard
                key={cat.id}
                category={cat}
                onSelectArticle={onSelectArticle}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// ─── Category Card ────────────────────────────────────────────────────────────

interface CategoryCardProps {
  category: HelpCategory;
  onSelectArticle: (category: HelpCategory, article: HelpArticle) => void;
}

const CategoryCard = ({ category, onSelectArticle }: CategoryCardProps) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="rounded-xl border border-border/60 dark:border-border/40 overflow-hidden bg-muted/20 dark:bg-white/[0.02]">
      {/* Header */}
      <button
        onClick={() => setExpanded((v) => !v)}
        className="w-full flex items-center gap-3 p-3.5 hover:bg-muted/40 dark:hover:bg-white/5 transition-colors cursor-pointer text-left"
      >
        <span className="text-xl shrink-0">{category.emoji}</span>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-semibold text-foreground truncate">{category.title}</p>
          <p className="text-[10px] text-muted-foreground mt-0.5">
            {category.articles.length} articles
          </p>
        </div>
        <ChevronRight
          size={14}
          className={cn(
            "text-muted-foreground shrink-0 transition-transform duration-200",
            expanded && "rotate-90"
          )}
        />
      </button>

      {/* Article list (expanded) */}
      {expanded && (
        <div className="border-t border-border/40">
          {category.articles.map((article) => (
            <button
              key={article.id}
              onClick={() => onSelectArticle(category, article)}
              className="w-full flex items-center gap-2 px-3.5 py-2.5 text-left hover:bg-muted/40 dark:hover:bg-white/5 transition-colors border-b border-border/30 last:border-0 cursor-pointer"
            >
              <span className="text-[11px] font-medium text-foreground/80 truncate flex-1">
                {article.title}
              </span>
              <ChevronRight size={12} className="text-muted-foreground shrink-0" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

// ─── Article Row (used in search results) ────────────────────────────────────

interface ArticleRowProps {
  article: HelpArticle;
  categoryEmoji: string;
  onClick: () => void;
}

const ArticleRow = ({ article, categoryEmoji, onClick }: ArticleRowProps) => (
  <button
    onClick={onClick}
    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left hover:bg-muted/40 dark:hover:bg-white/5 transition-colors cursor-pointer"
  >
    <span className="text-base shrink-0">{categoryEmoji}</span>
    <div className="flex-1 min-w-0">
      <p className="text-xs font-semibold text-foreground truncate">{article.title}</p>
      <p className="text-[10px] text-muted-foreground truncate mt-0.5">{article.summary}</p>
    </div>
    <div className="flex items-center gap-1 shrink-0 text-[10px] text-muted-foreground">
      <Clock size={10} />
      <span>{article.readTime}</span>
    </div>
  </button>
);

export default HelpCenterHome;
