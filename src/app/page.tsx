import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Clock,
  FlaskConical,
  FolderGit2,
  Github,
  Mail,
  Sparkles,
} from "lucide-react";
import { featureFlags, siteConfig } from "@/config/site";
import { getAllBlogPosts, getAllKbTopics } from "@/lib/content";
import { projects } from "@/data/projects";
import { labsRegistry } from "@/features/labs/registry";
import { formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function HomePage() {
  const recentPosts = getAllBlogPosts().slice(0, 6);
  const featuredProjects = featureFlags.projects
    ? projects.filter((p) => p.featured).slice(0, 3)
    : [];
  const kbTopics = featureFlags.kb ? getAllKbTopics() : [];

  return (
    <div className="mx-auto max-w-7xl px-6">
      {/* Hero */}
      <section className="relative overflow-hidden py-16 sm:py-24">
        <div
          aria-hidden="true"
          className="bg-dot-grid pointer-events-none absolute inset-0 -z-10 mask-[radial-gradient(ellipse_at_top,black_30%,transparent_75%)] opacity-70"
        />

        <div className="max-w-3xl space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card/90 px-3 py-1 text-xs text-muted-foreground shadow-2xs">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            <span>{siteConfig.author.status}</span>
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-5xl sm:leading-[1.15]">
            你好，我是 {siteConfig.author.name}。
            <span className="mt-2 block text-xl font-medium text-muted-foreground sm:text-2xl">
              {siteConfig.author.role}
            </span>
          </h1>

          <p className="text-base leading-relaxed text-muted-foreground sm:text-[17px]">
            {siteConfig.author.bio}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Button asChild>
              <Link href="/blog">
                阅读技术博客
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            {featureFlags.labs && (
              <Button variant="outline" asChild>
                <Link href="/labs">
                  <FlaskConical className="h-4 w-4" />
                  探索交互实验室
                </Link>
              </Button>
            )}
            {featureFlags.kb && (
              <Button variant="ghost" asChild>
                <Link href="/kb">
                  <BookOpen className="h-4 w-4" />
                  浏览知识库
                </Link>
              </Button>
            )}
            {!featureFlags.labs && !featureFlags.kb && (
              <Button variant="outline" asChild>
                <Link href="/about">关于我</Link>
              </Button>
            )}
          </div>

          <div className="flex items-center gap-4 pt-2 text-xs text-muted-foreground">
            <a
              href={siteConfig.author.github}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 transition-colors hover:text-foreground"
            >
              <Github className="h-3.5 w-3.5" />
              GitHub
            </a>
            <a
              href={`mailto:${siteConfig.author.email}`}
              className="inline-flex items-center gap-1.5 transition-colors hover:text-foreground"
            >
              <Mail className="h-3.5 w-3.5" />
              联系我
            </a>
            <span className="text-border">|</span>
            <span>按 ⌘K 可随时全局检索</span>
          </div>
        </div>
      </section>

      {/* Recent Writing */}
      <section className="space-y-6 border-t border-border/70 py-14">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold tracking-tight">最新文章</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              技术博客、工程复盘与长期思考。
            </p>
          </div>
          <Link
            href="/blog"
            className="inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            全部文章
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="divide-y divide-border/70 rounded-xl border border-border bg-card">
          {recentPosts.map((post) => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="group flex flex-col gap-2 px-5 py-4 transition-colors hover:bg-muted/40 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
            >
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-medium text-foreground transition-colors group-hover:text-blue-600 dark:group-hover:text-blue-400">
                    {post.title}
                  </h3>
                  <Badge variant="secondary" className="text-[11px]">
                    {post.category}
                  </Badge>
                </div>
                <p className="line-clamp-1 text-sm text-muted-foreground">
                  {post.summary}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-3 text-xs text-muted-foreground tabular-nums">
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {post.readingTime} 分钟
                </span>
                <time dateTime={post.date}>{formatDate(post.date)}</time>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Interactive Labs Preview */}
      {featureFlags.labs && (
        <section className="space-y-6 border-t border-border/70 py-14">
          <div className="flex items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-semibold tracking-tight">
                  交互实验室
                </h2>
                <Badge variant="accent">
                  <Sparkles className="h-3 w-3" />
                  Live
                </Badge>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                算法可视化、效率工具与 AI Engineering 实验场。
              </p>
            </div>
            <Link
              href="/labs"
              className="inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              全部实验
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {labsRegistry.map((lab) => (
              <Link key={lab.slug} href={`/labs/${lab.slug}`} className="group">
                <Card className="h-full transition-all hover:border-foreground/25 hover:shadow-sm">
                  <CardHeader>
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="accent">{lab.category}</Badge>
                      <ArrowUpRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground" />
                    </div>
                    <CardTitle className="pt-2 transition-colors group-hover:text-blue-600 dark:group-hover:text-blue-400">
                      {lab.title}
                    </CardTitle>
                    <CardDescription>{lab.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-1.5">
                      {lab.tags.map((tag) => (
                        <Badge
                          key={tag}
                          variant="outline"
                          className="text-[11px]"
                        >
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Knowledge Base Topics */}
      {featureFlags.kb && (
        <section className="space-y-6 border-t border-border/70 py-14">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold tracking-tight">
                个人知识库
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                按领域持续沉淀的结构化笔记与工程清单。
              </p>
            </div>
            <Link
              href="/kb"
              className="inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              进入知识库
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {kbTopics.map((topic) => (
              <Link
                key={topic.slug}
                href={topic.notes[0]?.href ?? "/kb"}
                className="group"
              >
                <Card className="h-full transition-all hover:border-foreground/25 hover:shadow-sm">
                  <CardHeader className="p-4">
                    <div className="flex items-center justify-between">
                      <BookOpen className="h-4 w-4 text-muted-foreground group-hover:text-blue-600 dark:group-hover:text-blue-400" />
                      <span className="font-mono text-xs text-muted-foreground tabular-nums">
                        {topic.notes.length} 篇
                      </span>
                    </div>
                    <CardTitle className="pt-2 text-[15px]">
                      {topic.title}
                    </CardTitle>
                    <CardDescription className="line-clamp-2 text-xs">
                      {topic.description}
                    </CardDescription>
                  </CardHeader>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Featured Projects */}
      {featureFlags.projects && (
        <section className="space-y-6 border-t border-border/70 py-14">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold tracking-tight">精选项目</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                代表性的开源工具、全栈应用与技术实验成果。
              </p>
            </div>
            <Link
              href="/projects"
              className="inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              全部项目
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {featuredProjects.map((project) => (
              <Card
                key={project.slug}
                className="flex h-full flex-col justify-between transition-all hover:border-foreground/25 hover:shadow-sm"
              >
                <CardHeader>
                  <div className="flex items-center justify-between gap-2">
                    <FolderGit2 className="h-4 w-4 text-muted-foreground" />
                    <Badge
                      variant={
                        project.status === "已上线"
                          ? "success"
                          : project.status === "开源维护"
                            ? "accent"
                            : "secondary"
                      }
                    >
                      {project.status}
                    </Badge>
                  </div>
                  <CardTitle className="pt-2">{project.name}</CardTitle>
                  <CardDescription className="line-clamp-3">
                    {project.description}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex flex-wrap gap-1.5">
                    {project.techStack.slice(0, 4).map((tech) => (
                      <Badge
                        key={tech}
                        variant="outline"
                        className="text-[11px]"
                      >
                        {tech}
                      </Badge>
                    ))}
                  </div>
                  <div className="flex items-center gap-3 text-xs font-medium">
                    {project.demoUrl && (
                      <Link
                        href={project.demoUrl}
                        className="inline-flex items-center gap-1 text-blue-600 hover:underline dark:text-blue-400"
                      >
                        立即体验
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                    )}
                    {project.repoUrl && (
                      <a
                        href={project.repoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground"
                      >
                        源码
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
