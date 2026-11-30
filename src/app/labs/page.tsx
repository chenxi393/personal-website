import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, FlaskConical, Sparkles } from "lucide-react";
import { featureFlags } from "@/config/site";
import { labsRegistry } from "@/features/labs/registry";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const metadata: Metadata = {
  title: "实验室",
  description: "交互式工具、算法可视化与 AI Engineering 实验场。",
};

export default function LabsIndexPage() {
  if (!featureFlags.labs) notFound();

  return (
    <div className="mx-auto max-w-7xl px-6 py-12 sm:py-16">
      <header className="mb-10 max-w-3xl space-y-2">
        <div className="flex items-center gap-2">
          <h1 className="text-3xl font-bold tracking-tight">交互实验室</h1>
          <Badge variant="accent">
            <Sparkles className="h-3 w-3" />
            Interactive
          </Badge>
        </div>
        <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
          这里用于沉淀可交互的算法可视化、开发者效率工具以及 AI 应用原型。每个实验都以独立模块注册，便于长期扩展。
        </p>
      </header>

      <div className="grid gap-5 md:grid-cols-2">
        {labsRegistry.map((lab) => (
          <Link key={lab.slug} href={`/labs/${lab.slug}`} className="group">
            <Card className="flex h-full flex-col justify-between transition-all hover:border-foreground/25 hover:shadow-sm">
              <CardHeader className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FlaskConical className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                    <Badge variant="accent">{lab.category}</Badge>
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground" />
                </div>

                <div>
                  <CardTitle className="text-lg transition-colors group-hover:text-blue-600 dark:group-hover:text-blue-400">
                    {lab.title}
                  </CardTitle>
                  <p className="mt-1 font-mono text-xs text-muted-foreground">
                    {lab.subtitle}
                  </p>
                </div>

                <CardDescription>{lab.description}</CardDescription>
              </CardHeader>

              <CardContent>
                <div className="flex flex-wrap gap-1.5">
                  {lab.tags.map((tag) => (
                    <Badge key={tag} variant="outline" className="text-[11px]">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <div className="mt-10 rounded-xl border border-dashed border-border bg-muted/30 p-5 text-sm text-muted-foreground">
        <span className="font-medium text-foreground">如何扩展新实验？</span>{" "}
        在 <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs">src/features/labs/</code> 下新增组件并在{" "}
        <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs">registry.ts</code> 注册即可自动进入导航、站点地图与 ⌘K 全局搜索。
      </div>
    </div>
  );
}
