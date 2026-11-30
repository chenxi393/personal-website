import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, Clock, RefreshCw } from "lucide-react";
import { featureFlags } from "@/config/site";
import {
  getAllKbNotes,
  getAllKbTopics,
  getKbNoteBySlug,
} from "@/lib/content";
import { kbStatusLabels } from "@/config/kb";
import { compileMdxContent, mdxComponents } from "@/lib/mdx";
import { formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { KbSidebar } from "@/components/kb/kb-sidebar";
import { TableOfContents } from "@/components/mdx/table-of-contents";

export function generateStaticParams() {
  return getAllKbNotes().map((note) => ({
    topic: note.topic,
    slug: note.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ topic: string; slug: string }>;
}): Promise<Metadata> {
  const { topic, slug } = await params;
  const note = getKbNoteBySlug(topic, slug);
  if (!note) return {};

  return {
    title: `${note.title} · 知识库`,
    description: note.summary,
  };
}

export default async function KbNotePage({
  params,
}: {
  params: Promise<{ topic: string; slug: string }>;
}) {
  if (!featureFlags.kb) notFound();

  const { topic, slug } = await params;
  const note = getKbNoteBySlug(topic, slug);
  if (!note) notFound();

  const topics = getAllKbTopics();
  const currentTopic = topics.find((t) => t.slug === topic);
  const statusInfo = kbStatusLabels[note.status];

  const { Content, headings } = await compileMdxContent(note.content);

  return (
    <div className="mx-auto max-w-7xl px-6 py-10 sm:py-14">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[240px_minmax(0,1fr)] xl:grid-cols-[240px_minmax(0,1fr)_250px]">
        <KbSidebar topics={topics} activeHref={note.href} />

        <article className="min-w-0">
          {/* Breadcrumb */}
          <nav
            aria-label="面包屑"
            className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground"
          >
            <Link href="/kb" className="hover:text-foreground">
              知识库
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span>{currentTopic?.title ?? topic}</span>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="font-medium text-foreground">{note.title}</span>
          </nav>

          <header className="space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground tabular-nums">
              <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>
              <span className="inline-flex items-center gap-1">
                <RefreshCw className="h-3 w-3" />
                更新于 {formatDate(note.updatedAt)}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3 w-3" />
                约 {note.readingTime} 分钟
              </span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {note.title}
            </h1>
            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
              {note.summary}
            </p>
          </header>

          <Separator className="my-7" />

          <div className="prose prose-zinc max-w-none dark:prose-invert prose-headings:font-semibold prose-headings:tracking-tight prose-a:font-medium prose-a:underline-offset-4">
            <Content components={mdxComponents} />
          </div>

          {note.tags.length > 0 && (
            <div className="mt-10 flex flex-wrap items-center gap-2 border-t border-border pt-6">
              <span className="text-xs text-muted-foreground">标签：</span>
              {note.tags.map((tag) => (
                <Badge key={tag} variant="outline" className="text-xs">
                  #{tag}
                </Badge>
              ))}
            </div>
          )}
        </article>

        <TableOfContents headings={headings} className="lg:hidden xl:block" />
      </div>
    </div>
  );
}
