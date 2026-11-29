import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowUpRight,
  Code2,
  Cpu,
  Github,
  Globe,
  Layers,
  Mail,
  Rss,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export const metadata: Metadata = {
  title: "关于",
  description: "关于作者、技术栈关注方向以及本站的工程架构说明。",
};

const skillGroups = [
  {
    title: "现代 Web 与交互",
    icon: Code2,
    items: ["TypeScript", "React 19", "Next.js", "Tailwind CSS", "shadcn/ui", "MDX"],
  },
  {
    title: "后端与系统工程",
    icon: Layers,
    items: ["Go", "Python (FastAPI)", "PostgreSQL", "Redis", "Docker", "REST / SSE"],
  },
  {
    title: "AI Engineering",
    icon: Cpu,
    items: ["LLM Context Engineering", "RAG 检索管线", "Agent 工作流", "评测与可观测性"],
  },
  {
    title: "部署与边缘网络",
    icon: Globe,
    items: ["EdgeOne Pages", "Cloudflare Pages", "Vercel", "GitHub Actions", "Nginx"],
  },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-12 sm:py-16">
      <header className="space-y-4">
        <Badge variant="accent">About & Colophon</Badge>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          关于我与这个数字花园
        </h1>
        <p className="max-w-2xl text-base leading-relaxed text-muted-foreground">
          {siteConfig.author.bio}
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <Button asChild>
            <a href={`mailto:${siteConfig.author.email}`}>
              <Mail className="h-4 w-4" />
              发送邮件
            </a>
          </Button>
          <Button variant="outline" asChild>
            <a href={siteConfig.author.github} target="_blank" rel="noreferrer">
              <Github className="h-4 w-4" />
              GitHub
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </Button>
          <Button variant="ghost" asChild>
            <a href="/rss.xml">
              <Rss className="h-4 w-4" />
              RSS 订阅
            </a>
          </Button>
        </div>
      </header>

      <Separator className="my-10" />

      <section className="space-y-6">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">
            技术栈与关注方向
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            贴近主流工程实践，强调可读性、性能与长期可演进性。
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {skillGroups.map((group) => {
            const Icon = group.icon;
            return (
              <Card key={group.title}>
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Icon className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                    {group.title}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-1.5">
                    {group.items.map((item) => (
                      <Badge key={item} variant="secondary">
                        {item}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      <Separator className="my-10" />

      <section className="space-y-4">
        <h2 className="text-xl font-semibold tracking-tight">
          本站工程设计（Colophon）
        </h2>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              静态优先 · 无平台锁定 · 独立后端可扩展
            </CardTitle>
            <CardDescription>
              使用 Next.js App Router + TypeScript + Tailwind CSS v4 + shadcn/ui +
              本地 MDX 构建，默认静态导出为标准 HTML/CSS/JS。
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm leading-relaxed text-muted-foreground">
            <p>
              •{" "}
              <strong className="text-foreground">内容与代码同仓管理</strong>：
              所有博客与知识库直接以 <code className="rounded bg-muted px-1 py-0.5 font-mono text-xs">.mdx</code> 存放在 Git 仓库，构建期完成 Shiki 语法高亮与目录提取。
            </p>
            <p>
              •{" "}
              <strong className="text-foreground">多云边缘部署友好</strong>：
              无云厂商专属运行时耦合，可一键部署到腾讯 EdgeOne Pages、Cloudflare Pages、Vercel 或自托管 Docker 容器。
            </p>
            <p>
              •{" "}
              <strong className="text-foreground">预留独立后端接口层</strong>：
              通过 <code className="rounded bg-muted px-1 py-0.5 font-mono text-xs">src/lib/api-client.ts</code> 与环境变量，后续可平滑对接 Go / Python 微服务，实现评论、认证与流式 AI 应用。
            </p>
            <div className="pt-2">
              <Link
                href="/blog/nextjs-static-architecture"
                className="inline-flex items-center gap-1 text-sm font-medium text-blue-600 hover:underline dark:text-blue-400"
              >
                阅读完整架构设计说明
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
