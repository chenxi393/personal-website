"use client";

import * as React from "react";
import { useTheme } from "next-themes";

export function MermaidDiagram({ chart }: { chart: string }) {
  const { resolvedTheme } = useTheme();
  const [svg, setSvg] = React.useState<string>("");
  const [error, setError] = React.useState<string | null>(null);
  const id = React.useId().replace(/:/g, "");

  React.useEffect(() => {
    let cancelled = false;

    async function renderChart() {
      try {
        const mermaid = (await import("mermaid")).default;
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: "strict",
          theme: resolvedTheme === "dark" ? "dark" : "neutral",
          fontFamily:
            '"Inter", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif',
          flowchart: {
            useMaxWidth: true,
            htmlLabels: true,
            curve: "basis",
          },
        });

        const { svg: renderedSvg } = await mermaid.render(
          `mermaid-${id}-${Date.now()}`,
          chart
        );

        if (!cancelled) {
          setSvg(renderedSvg);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Mermaid 渲染失败");
        }
      }
    }

    renderChart();
    return () => {
      cancelled = true;
    };
  }, [chart, resolvedTheme, id]);

  if (error) {
    return (
      <pre className="not-prose my-6 overflow-x-auto rounded-xl border border-border bg-card p-4 font-mono text-xs text-muted-foreground">
        {chart}
      </pre>
    );
  }

  return (
    <figure className="not-prose my-6 overflow-x-auto rounded-xl border border-border bg-card p-4 sm:p-6">
      {svg ? (
        <div
          className="flex min-w-[320px] justify-center [&_svg]:h-auto [&_svg]:max-w-full"
          dangerouslySetInnerHTML={{ __html: svg }}
        />
      ) : (
        <div className="flex h-40 items-center justify-center text-xs text-muted-foreground">
          正在渲染流程图...
        </div>
      )}
    </figure>
  );
}
