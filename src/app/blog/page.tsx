import type { Metadata } from "next";
import { getAllBlogPosts, getAllBlogTags } from "@/lib/content";
import { BlogListClient } from "@/components/blog/blog-list-client";

export const metadata: Metadata = {
  title: "博客",
  description: "技术博客、工程复盘、架构笔记与个人思考。",
};

export default function BlogIndexPage() {
  const posts = getAllBlogPosts();
  const tags = getAllBlogTags();

  return (
    <div className="mx-auto max-w-5xl px-6 py-12 sm:py-16">
      <header className="mb-10 max-w-2xl space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">博客</h1>
        <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
          记录工程实践、架构权衡与日常思考。所有文章基于本地 MDX 编写，支持全文搜索与 RSS 订阅。
        </p>
      </header>

      <BlogListClient posts={posts} tags={tags} />
    </div>
  );
}
