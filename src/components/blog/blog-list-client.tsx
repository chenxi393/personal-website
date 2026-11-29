"use client";

import * as React from "react";
import Link from "next/link";
import { Clock, Search, X } from "lucide-react";
import type { BlogPostMeta } from "@/lib/content";
import { formatDate, cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

export function BlogListClient({
  posts,
  tags,
}: {
  posts: BlogPostMeta[];
  tags: { tag: string; count: number }[];
}) {
  const [query, setQuery] = React.useState("");
  const [selectedCategory, setSelectedCategory] = React.useState<string>("全部");
  const [selectedTag, setSelectedTag] = React.useState<string | null>(null);

  const categories = React.useMemo(() => {
    const set = new Set(posts.map((p) => p.category));
    return ["全部", ...Array.from(set)];
  }, [posts]);

  const filteredPosts = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((post) => {
      if (selectedCategory !== "全部" && post.category !== selectedCategory) {
        return false;
      }
      if (selectedTag && !post.tags.includes(selectedTag)) {
        return false;
      }
      if (!q) return true;
      const haystack = [post.title, post.summary, post.category, ...post.tags]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [posts, query, selectedCategory, selectedTag]);

  const hasFilter = Boolean(query || selectedCategory !== "全部" || selectedTag);

  return (
    <div className="space-y-8">
      {/* Controls */}
      <div className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                  selectedCategory === category
                    ? "bg-foreground text-background"
                    : "bg-secondary text-muted-foreground hover:text-foreground"
                )}
              >
                {category}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="筛选标题、摘要或标签..."
              className="pl-8 pr-8 text-xs"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="清空搜索"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Tag Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          {tags.map(({ tag, count }) => {
            const active = selectedTag === tag;
            return (
              <button
                key={tag}
                type="button"
                onClick={() => setSelectedTag(active ? null : tag)}
                className={cn(
                  "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs transition-colors cursor-pointer",
                  active
                    ? "border-blue-500/40 bg-blue-500/10 text-blue-600 dark:text-blue-400"
                    : "border-border bg-card text-muted-foreground hover:border-foreground/30 hover:text-foreground"
                )}
              >
                <span>#{tag}</span>
                <span className="font-mono text-[10px] opacity-70">{count}</span>
              </button>
            );
          })}
          {hasFilter && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setSelectedCategory("全部");
                setSelectedTag(null);
              }}
              className="ml-1 text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground cursor-pointer"
            >
              重置筛选
            </button>
          )}
        </div>
      </div>

      {/* Article List */}
      {filteredPosts.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border py-16 text-center text-sm text-muted-foreground">
          没有符合条件的文章，试试调整关键词或重置筛选。
        </div>
      ) : (
        <div className="space-y-4">
          {filteredPosts.map((post) => (
            <article key={post.slug}>
              <Link
                href={`/blog/${post.slug}`}
                className="group block rounded-xl border border-border bg-card p-5 transition-all hover:border-foreground/25 hover:shadow-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground tabular-nums">
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary">{post.category}</Badge>
                    <time dateTime={post.date}>{formatDate(post.date)}</time>
                  </div>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    约 {post.readingTime} 分钟阅读
                  </span>
                </div>

                <h2 className="mt-3 text-lg font-semibold tracking-tight text-foreground transition-colors group-hover:text-blue-600 dark:group-hover:text-blue-400">
                  {post.title}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  {post.summary}
                </p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {post.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md bg-muted/80 px-2 py-0.5 text-[11px] text-muted-foreground"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </Link>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
