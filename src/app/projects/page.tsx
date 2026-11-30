import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { featureFlags } from "@/config/site";
import { projects } from "@/data/projects";
import { ProjectsGrid } from "@/components/projects/projects-grid";

export const metadata: Metadata = {
  title: "项目",
  description: "个人开源项目、工程脚手架、交互式工具与 AI 应用探索成果。",
};

export default function ProjectsPage() {
  if (!featureFlags.projects) notFound();

  return (
    <div className="mx-auto max-w-7xl px-6 py-12 sm:py-16">
      <header className="mb-10 max-w-3xl space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">项目与成果</h1>
        <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
          这里展示我正在维护和实验的工程项目、开源工具以及交互式原型。
        </p>
      </header>

      <ProjectsGrid items={projects} />
    </div>
  );
}
