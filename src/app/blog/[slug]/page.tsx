import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Calendar, Clock } from "lucide-react";
import { getAllBlogPosts, getBlogPostBySlug } from "@/lib/content";
import { compileMdxContent, mdxComponents } from "@/lib/mdx";
import { formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { TableOfContents } from "@/components/mdx/table-of-contents";

export function generateStaticParams() {
  return getAllBlogPosts().map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) return {};

  return {
    title: post.title,
    description: post.summary,
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) notFound();

  const { Content, headings } = await compileMdxContent(post.content);

  const allPosts = getAllBlogPosts();
  const currentIndex = allPosts.findIndex((p) => p.slug === slug);
  const prevPost = currentIndex >= 0 ? allPosts[currentIndex + 1] : undefined;
  const nextPost = currentIndex > 0 ? allPosts[currentIndex - 1] : undefined;

  return (
    <div className="mx-auto max-w-7xl px-6 py-10 sm:py-14">
      <div className="mb-8">
        <Link
          href="/blog"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          返回博客列表
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1fr)_270px] xl:gap-16">
        <article className="min-w-0">
          <header className="space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground tabular-nums">
              <Badge variant="accent">{post.category}</Badge>
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" />
                {formatDate(post.date)}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                约 {post.readingTime} 分钟阅读
              </span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-4xl sm:leading-tight">
              {post.title}
            </h1>

            <p className="text-base leading-relaxed text-muted-foreground">
              {post.summary}
            </p>

            <div className="flex flex-wrap gap-1.5 pt-1">
              {post.tags.map((tag) => (
                <Badge key={tag} variant="outline" className="text-xs">
                  #{tag}
                </Badge>
              ))}
            </div>
          </header>

          <Separator className="my-8" />

          <div className="prose prose-zinc max-w-none dark:prose-invert prose-headings:font-semibold prose-headings:tracking-tight prose-a:font-medium prose-a:underline-offset-4 prose-img:rounded-xl">
            <Content components={mdxComponents} />
          </div>

          <Separator className="my-10" />

          <nav
            aria-label="上一篇与下一篇"
            className="grid gap-4 sm:grid-cols-2"
          >
            {prevPost ? (
              <Link
                href={`/blog/${prevPost.slug}`}
                className="group rounded-xl border border-border bg-card p-4 transition-colors hover:border-foreground/25"
              >
                <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                  <ArrowLeft className="h-3 w-3" />
                  上一篇
                </span>
                <p className="mt-1 line-clamp-1 text-sm font-medium text-foreground group-hover:text-blue-600 dark:group-hover:text-blue-400">
                  {prevPost.title}
                </p>
              </Link>
            ) : (
              <div />
            )}

            {nextPost && (
              <Link
                href={`/blog/${nextPost.slug}`}
                className="group rounded-xl border border-border bg-card p-4 text-right transition-colors hover:border-foreground/25"
              >
                <span className="inline-flex items-center justify-end gap-1 text-xs text-muted-foreground">
                  下一篇
                  <ArrowRight className="h-3 w-3" />
                </span>
                <p className="mt-1 line-clamp-1 text-sm font-medium text-foreground group-hover:text-blue-600 dark:group-hover:text-blue-400">
                  {nextPost.title}
                </p>
              </Link>
            )}
          </nav>
        </article>

        <TableOfContents headings={headings} />
      </div>
    </div>
  );
}
