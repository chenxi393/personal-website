import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { featureFlags } from "@/config/site";
import { getLabBySlug, labsRegistry } from "@/features/labs/registry";
import { SortingVisualizer } from "@/features/labs/sorting-visualizer";
import { TokenEstimator } from "@/features/labs/token-estimator";
import { Badge } from "@/components/ui/badge";

export function generateStaticParams() {
  return labsRegistry.map((lab) => ({
    slug: lab.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const lab = getLabBySlug(slug);
  if (!lab) return {};

  return {
    title: `${lab.title} · 实验室`,
    description: lab.description,
  };
}

function renderLabComponent(slug: string) {
  switch (slug) {
    case "sorting-visualizer":
      return <SortingVisualizer />;
    case "token-estimator":
      return <TokenEstimator />;
    default:
      return null;
  }
}

export default async function LabDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  if (!featureFlags.labs) notFound();

  const { slug } = await params;
  const lab = getLabBySlug(slug);
  if (!lab) notFound();

  const labView = renderLabComponent(slug);
  if (!labView) notFound();

  return (
    <div className="mx-auto max-w-7xl px-6 py-10 sm:py-14">
      <div className="mb-6">
        <Link
          href="/labs"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          返回实验室列表
        </Link>
      </div>

      <header className="mb-8 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="accent">{lab.category}</Badge>
          <Badge variant="secondary">{lab.status}</Badge>
        </div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          {lab.title}
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          {lab.description}
        </p>
      </header>

      {labView}
    </div>
  );
}
