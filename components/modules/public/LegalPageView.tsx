"use client";

import React, { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

interface LegalSection {
  id: string;
  title: string;
  content: string;
}

interface LegalPageViewProps {
  title: string;
  lastUpdated: string;
  effectiveDate: string;
  sections: LegalSection[];
}

export const LegalPageView = ({
  title,
  lastUpdated,
  effectiveDate,
  sections,
}: LegalPageViewProps) => {
  const [activeId, setActiveId] = useState<string>(sections[0]?.id ?? "");

  // Highlight active TOC item on scroll
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveId(entry.target.id);
        });
      },
      { rootMargin: "-20% 0px -70% 0px" }
    );

    sections.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [sections]);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="max-w-5xl mx-auto px-6 py-10 lg:py-14">
      {/* Hero */}
      <div className="mb-10 border-b border-border/60 dark:border-border/40 pb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-2">{title}</h1>
        <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-muted-foreground">
          <span>Last updated: <span className="font-medium text-foreground">{lastUpdated}</span></span>
          <span>Effective date: <span className="font-medium text-foreground">{effectiveDate}</span></span>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-10">
        {/* Sticky TOC — desktop */}
        <aside className="hidden lg:block w-56 shrink-0">
          <div className="sticky top-24">
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-3">
              Contents
            </p>
            <nav className="space-y-0.5">
              {sections.map((s) => (
                <button
                  key={s.id}
                  onClick={() => scrollTo(s.id)}
                  className={cn(
                    "w-full text-left text-xs px-3 py-1.5 rounded-lg transition-colors cursor-pointer",
                    activeId === s.id
                      ? "bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 font-semibold"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/40 dark:hover:bg-white/5"
                  )}
                >
                  {s.title}
                </button>
              ))}
            </nav>
          </div>
        </aside>

        {/* Mobile TOC */}
        <div className="lg:hidden mb-6 p-4 rounded-xl border border-border/60 dark:border-border/40 bg-muted/20 dark:bg-white/[0.02]">
          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-2">Contents</p>
          <div className="flex flex-wrap gap-1.5">
            {sections.map((s) => (
              <button
                key={s.id}
                onClick={() => scrollTo(s.id)}
                className={cn(
                  "text-[11px] px-2.5 py-1 rounded-lg border transition-colors cursor-pointer",
                  activeId === s.id
                    ? "border-blue-400 bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 font-semibold"
                    : "border-border/60 text-muted-foreground hover:text-foreground hover:bg-muted/40"
                )}
              >
                {s.title.replace(/^\d+\.\s/, "")}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <article className="flex-1 min-w-0 space-y-10">
          {sections.map((s) => (
            <section key={s.id} id={s.id} className="scroll-mt-24">
              <h2 className="text-base font-bold text-foreground mb-3 pb-2 border-b border-border/40">
                {s.title}
              </h2>
              <div
                className="
                  prose prose-sm dark:prose-invert max-w-none
                  prose-p:text-sm prose-p:text-foreground/80 prose-p:leading-relaxed prose-p:mb-3
                  prose-ul:text-sm prose-ul:text-foreground/80 prose-ul:leading-relaxed prose-ul:pl-5 prose-ul:space-y-1.5 prose-ul:mb-3
                  prose-ol:text-sm prose-ol:text-foreground/80 prose-ol:leading-relaxed prose-ol:pl-5 prose-ol:space-y-1.5 prose-ol:mb-3
                  prose-li:leading-relaxed
                  prose-strong:text-foreground prose-strong:font-semibold
                  prose-a:text-blue-600 dark:prose-a:text-blue-400 prose-a:no-underline hover:prose-a:underline
                "
                dangerouslySetInnerHTML={{ __html: s.content }}
              />
            </section>
          ))}

          {/* Footer note */}
          <div className="pt-6 border-t border-border/60 dark:border-border/40">
            <p className="text-xs text-muted-foreground">
              © {new Date().getFullYear()} Elegant IT Limited. All rights reserved.
            </p>
          </div>
        </article>
      </div>
    </div>
  );
};

export default LegalPageView;
