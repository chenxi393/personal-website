import * as React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Info,
  Lightbulb,
  BookOpen,
  ArrowUpRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { PreBlock } from "@/components/mdx/pre-block";
import { MermaidDiagram } from "@/components/mdx/mermaid-diagram";

type CalloutType = "info" | "tip" | "warning" | "note";

const calloutStyles: Record<
  CalloutType,
  { container: string; icon: React.ComponentType<{ className?: string }>; defaultTitle: string }
> = {
  info: {
    container:
      "border-blue-500/25 bg-blue-500/5 text-blue-950 dark:text-blue-100 [&_svg]:text-blue-600 dark:[&_svg]:text-blue-400",
    icon: Info,
    defaultTitle: "说明",
  },
  tip: {
    container:
      "border-emerald-500/25 bg-emerald-500/5 text-emerald-950 dark:text-emerald-100 [&_svg]:text-emerald-600 dark:[&_svg]:text-emerald-400",
    icon: Lightbulb,
    defaultTitle: "实践建议",
  },
  warning: {
    container:
      "border-amber-500/25 bg-amber-500/5 text-amber-950 dark:text-amber-100 [&_svg]:text-amber-600 dark:[&_svg]:text-amber-400",
    icon: AlertTriangle,
    defaultTitle: "注意事项",
  },
  note: {
    container:
      "border-border bg-muted/40 text-foreground [&_svg]:text-muted-foreground",
    icon: BookOpen,
    defaultTitle: "笔记",
  },
};

export function Callout({
  type = "info",
  title,
  children,
}: {
  type?: CalloutType;
  title?: string;
  children: React.ReactNode;
}) {
  const style = calloutStyles[type] ?? calloutStyles.info;
  const Icon = style.icon;

  return (
    <div
      className={cn(
        "not-prose my-6 rounded-xl border px-4 py-3.5 text-sm leading-relaxed",
        style.container
      )}
    >
      <div className="mb-1.5 flex items-center gap-2 font-medium">
        <Icon className="h-4 w-4 shrink-0" />
        <span>{title ?? style.defaultTitle}</span>
      </div>
      <div className="text-foreground/85 [&>p]:my-1">{children}</div>
    </div>
  );
}

function MdxLink({
  href = "",
  children,
  className,
  ...props
}: React.AnchorHTMLAttributes<HTMLAnchorElement>) {
  if (href.startsWith("/") || href.startsWith("#")) {
    return (
      <Link href={href} className={className} {...props}>
        {children}
      </Link>
    );
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className={cn("inline-flex items-baseline gap-0.5", className)}
      {...props}
    >
      {children}
      <ArrowUpRight className="inline h-3.5 w-3.5 shrink-0 translate-y-0.5 opacity-70" />
    </a>
  );
}

function MdxTable({
  className,
  ...props
}: React.TableHTMLAttributes<HTMLTableElement>) {
  return (
    <div className="my-6 w-full overflow-x-auto rounded-lg border border-border">
      <table className={cn("my-0 w-full text-sm", className)} {...props} />
    </div>
  );
}

export const mdxComponents = {
  a: MdxLink,
  pre: PreBlock,
  table: MdxTable,
  Callout,
  Mermaid: MermaidDiagram,
};
