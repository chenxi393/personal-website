"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  FileText,
  FlaskConical,
  FolderGit2,
  Search,
  CornerDownLeft,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import type { SearchItem, SearchItemType } from "@/lib/search";

const typeConfig: Record<
  SearchItemType,
  { label: string; icon: React.ComponentType<{ className?: string }> }
> = {
  blog: { label: "博客", icon: FileText },
  kb: { label: "知识库", icon: BookOpen },
  lab: { label: "实验室", icon: FlaskConical },
  project: { label: "项目", icon: FolderGit2 },
};

export function CommandSearch({ items }: { items: SearchItem[] }) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [activeIndex, setActiveIndex] = React.useState(0);

  React.useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const results = React.useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return items.slice(0, 8);

    const keywords = trimmed.split(/\s+/);
    return items
      .filter((item) => {
        const haystack = [
          item.title,
          item.summary,
          item.meta ?? "",
          ...item.tags,
        ]
          .join(" ")
          .toLowerCase();
        return keywords.every((kw) => haystack.includes(kw));
      })
      .slice(0, 12);
  }, [items, query]);

  React.useEffect(() => {
    setActiveIndex(0);
  }, [query, open]);

  const navigateTo = (href: string) => {
    setOpen(false);
    setQuery("");
    router.push(href);
  };

  const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (results.length === 0) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((prev) => (prev + 1) % results.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((prev) => (prev - 1 + results.length) % results.length);
    } else if (event.key === "Enter") {
      event.preventDefault();
      const target = results[activeIndex];
      if (target) navigateTo(target.href);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="全局搜索"
        className="inline-flex h-8 items-center gap-2 rounded-lg border border-border bg-card/80 px-2.5 text-xs text-muted-foreground transition-colors hover:border-foreground/25 hover:text-foreground cursor-pointer"
      >
        <Search className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">搜索内容...</span>
        <kbd className="hidden rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground sm:inline-block">
          ⌘K
        </kbd>
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          hideClose
          className="top-[18%] max-w-xl translate-y-0 gap-0 overflow-hidden p-0"
        >
          <DialogHeader className="sr-only">
            <DialogTitle>站内全局搜索</DialogTitle>
            <DialogDescription>
              搜索博客文章、知识库笔记、个人项目与实验室工具
            </DialogDescription>
          </DialogHeader>

          <div className="flex items-center border-b border-border px-4">
            <Search className="mr-2.5 h-4 w-4 shrink-0 text-muted-foreground" />
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleInputKeyDown}
              placeholder="输入关键词搜索文章、知识库、项目或实验室..."
              className="h-12 w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
            />
            <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
              ESC
            </kbd>
          </div>

          <div className="max-h-[380px] overflow-y-auto p-2">
            {results.length === 0 ? (
              <div className="py-10 text-center text-sm text-muted-foreground">
                未找到与 “{query}” 匹配的内容
              </div>
            ) : (
              <ul className="space-y-1">
                {results.map((item, idx) => {
                  const cfg = typeConfig[item.type];
                  const Icon = cfg.icon;
                  const isActive = idx === activeIndex;

                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={() => navigateTo(item.href)}
                        className={cn(
                          "flex w-full items-start gap-3 rounded-lg px-3 py-2.5 text-left transition-colors cursor-pointer",
                          isActive
                            ? "bg-accent text-accent-foreground"
                            : "text-foreground hover:bg-accent/60"
                        )}
                      >
                        <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-border bg-card text-muted-foreground">
                          <Icon className="h-3.5 w-3.5" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="truncate text-sm font-medium">
                              {item.title}
                            </span>
                            <span className="shrink-0 rounded bg-secondary px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                              {cfg.label}
                            </span>
                          </div>
                          <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
                            {item.summary}
                          </p>
                        </div>
                        {isActive && (
                          <CornerDownLeft className="mt-1.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div className="flex items-center justify-between border-t border-border bg-muted/40 px-4 py-2 text-[11px] text-muted-foreground">
            <span>↑↓ 选择 · Enter 跳转</span>
            <span>共索引 {items.length} 条内容（离线即时检索）</span>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
