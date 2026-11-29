"use client";

import * as React from "react";
import { ListTree } from "lucide-react";
import { cn } from "@/lib/utils";
import type { TocHeading } from "@/lib/mdx";

export function TableOfContents({
  headings,
  className,
}: {
  headings: TocHeading[];
  className?: string;
}) {
  const [activeId, setActiveId] = React.useState<string>(headings[0]?.id ?? "");

  const hasH2 = React.useMemo(
    () => headings.some((h) => h.level === 2),
    [headings]
  );
  const hasH3 = React.useMemo(
    () => headings.some((h) => h.level === 3),
    [headings]
  );
  const isLongToc = hasH2 && hasH3 && headings.length > 10;
  const [showSubHeadings, setShowSubHeadings] = React.useState(!isLongToc);

  // Map every H3 to its preceding H2 so H2 stays highlighted when reading inside its subsection
  const parentH2Map = React.useMemo(() => {
    const map = new Map<string, string>();
    let currentH2 = "";
    for (const h of headings) {
      if (h.level === 2) {
        currentH2 = h.id;
        map.set(h.id, h.id);
      } else if (currentH2) {
        map.set(h.id, currentH2);
      }
    }
    return map;
  }, [headings]);

  React.useEffect(() => {
    if (headings.length === 0) return;

    const elements = headings
      .map((h) => document.getElementById(h.id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting);
        if (visible.length > 0) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: "-80px 0px -70% 0px",
        threshold: 0.1,
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [headings]);

  if (headings.length === 0) return null;

  const visibleHeadings =
    showSubHeadings || !hasH2
      ? headings
      : headings.filter((h) => h.level === 2);

  const highlightedId = showSubHeadings
    ? activeId
    : (parentH2Map.get(activeId) ?? activeId);

  return (
    <aside
      className={cn(
        "hidden self-start sticky top-24 lg:block",
        className
      )}
    >
      <div className="max-h-[calc(100vh-8rem)] space-y-3 overflow-y-auto pr-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            <ListTree className="h-3.5 w-3.5" />
            <span>目录</span>
          </div>
          {hasH2 && hasH3 && (
            <button
              type="button"
              onClick={() => setShowSubHeadings((prev) => !prev)}
              className="rounded px-1.5 py-0.5 text-[11px] text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground cursor-pointer"
            >
              {showSubHeadings ? "仅主章节" : "展开子节"}
            </button>
          )}
        </div>

        <nav aria-label="文章目录" className="border-l border-border/80">
          <ul className="space-y-2 text-[13px]">
            {visibleHeadings.map((heading) => {
              const isActive = highlightedId === heading.id;
              return (
                <li key={heading.id}>
                  <a
                    href={`#${heading.id}`}
                    title={heading.text}
                    className={cn(
                      "block border-l-2 -ml-[1px] py-0.5 leading-snug transition-colors line-clamp-2",
                      heading.level === 3 ? "pl-5 text-xs" : "pl-3.5",
                      isActive
                        ? "border-blue-500 font-medium text-foreground"
                        : "border-transparent text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {heading.text}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </aside>
  );
}
