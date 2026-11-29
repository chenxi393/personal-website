"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowUpRight, CheckCircle2, FolderGit2 } from "lucide-react";
import type { ProjectItem } from "@/data/projects";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export function ProjectsGrid({ items }: { items: ProjectItem[] }) {
  const [selectedCategory, setSelectedCategory] = React.useState<string>("全部");

  const categories = React.useMemo(() => {
    const set = new Set(items.map((item) => item.category));
    return ["全部", ...Array.from(set)];
  }, [items]);

  const filtered = React.useMemo(() => {
    if (selectedCategory === "全部") return items;
    return items.filter((item) => item.category === selectedCategory);
  }, [items, selectedCategory]);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center gap-1.5">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={cn(
              "rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer",
              selectedCategory === cat
                ? "bg-foreground text-background"
                : "bg-secondary text-muted-foreground hover:text-foreground"
            )}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {filtered.map((project) => (
          <Card
            key={project.slug}
            className="flex flex-col justify-between transition-all hover:border-foreground/25 hover:shadow-xs"
          >
            <CardHeader className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <FolderGit2 className="h-4 w-4" />
                  <span>{project.category}</span>
                  <span>·</span>
                  <span className="font-mono tabular-nums">{project.year}</span>
                </div>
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

              <div>
                <CardTitle className="text-lg">{project.name}</CardTitle>
                <p className="mt-1 text-xs font-medium text-blue-600 dark:text-blue-400">
                  {project.tagline}
                </p>
              </div>

              <CardDescription>{project.description}</CardDescription>
            </CardHeader>

            <CardContent className="space-y-5">
              <ul className="space-y-1.5 text-xs text-muted-foreground">
                {project.highlights.map((highlight) => (
                  <li key={highlight} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                    <span>{highlight}</span>
                  </li>
                ))}
              </ul>

              <div className="flex flex-wrap gap-1.5">
                {project.techStack.map((tech) => (
                  <Badge key={tech} variant="outline" className="text-[11px]">
                    {tech}
                  </Badge>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                {project.demoUrl && (
                  <Button size="sm" asChild>
                    {project.demoUrl.startsWith("/") ? (
                      <Link href={project.demoUrl}>
                        在线体验
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                    ) : (
                      <a
                        href={project.demoUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        在线体验
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </Button>
                )}
                {project.repoUrl && (
                  <Button size="sm" variant="outline" asChild>
                    <a href={project.repoUrl} target="_blank" rel="noreferrer">
                      查看源码
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
