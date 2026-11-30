import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, BookOpen, Clock } from "lucide-react";
import { featureFlags } from "@/config/site";
import { getAllKbTopics } from "@/lib/content";
import { kbStatusLabels } from "@/config/kb";
import { formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const metadata: Metadata = {
  title: "知识库",
  description: "按技术主题组织、长期迭代的个人知识库与工程备忘录。",
};

export default function KbIndexPage() {
  if (!featureFlags.kb) notFound();

  const topics = getAllKbTopics();
  const totalNotes = topics.reduce((sum, topic) => sum + topic.notes.length, 0);

  return (
    <div className="mx-auto max-w-7xl px-6 py-12 sm:py-16">
      <header className="mb-10 max-w-3xl space-y-2">
        <div className="flex items-center gap-2">
          <h1 className="text-3xl font-bold tracking-tight">知识库</h1>
          <Badge variant="secondary" className="tabular-nums">
            {topics.length} 个专题 · {totalNotes} 篇笔记
          </Badge>
        </div>
        <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
          不同于按时间流排列的博客，这里是一个持续生长的数字花园——按领域沉淀常青笔记、架构清单与最佳实践。
        </p>
      </header>

      <div className="grid gap-6 md:grid-cols-2">
        {topics.map((topic) => (
          <Card key={topic.slug} className="flex flex-col">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-medium text-blue-600 dark:text-blue-400">
                  <BookOpen className="h-4 w-4" />
                  <span className="font-mono text-xs">{topic.slug}</span>
                </div>
                <span className="text-xs text-muted-foreground tabular-nums">
                  {topic.notes.length} 篇
                </span>
              </div>
              <CardTitle className="pt-1 text-lg">{topic.title}</CardTitle>
              <CardDescription>{topic.description}</CardDescription>
            </CardHeader>

            <CardContent className="mt-auto space-y-2">
              {topic.notes.map((note) => {
                const statusInfo = kbStatusLabels[note.status];
                return (
                  <Link
                    key={note.href}
                    href={note.href}
                    className="group flex items-start justify-between gap-3 rounded-lg border border-border/70 bg-background/60 p-3 transition-colors hover:border-foreground/25 hover:bg-muted/40"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-medium text-foreground group-hover:text-blue-600 dark:group-hover:text-blue-400">
                          {note.title}
                        </span>
                        <Badge
                          variant={statusInfo.variant}
                          className="text-[10px]"
                        >
                          {statusInfo.label}
                        </Badge>
                      </div>
                      <p className="line-clamp-1 text-xs text-muted-foreground">
                        {note.summary}
                      </p>
                      <div className="flex items-center gap-3 text-[11px] text-muted-foreground tabular-nums">
                        <span>更新于 {formatDate(note.updatedAt)}</span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {note.readingTime} 分钟
                        </span>
                      </div>
                    </div>
                    <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground" />
                  </Link>
                );
              })}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
