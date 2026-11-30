"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import { Maximize2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export function MermaidDiagram({ chart }: { chart: string }) {
  const { resolvedTheme } = useTheme();
  const [svg, setSvg] = React.useState<string>("");
  const [error, setError] = React.useState<string | null>(null);
  const [zoomOpen, setZoomOpen] = React.useState(false);
  const id = React.useId().replace(/:/g, "");

  React.useEffect(() => {
    let cancelled = false;
    const isDark = resolvedTheme === "dark";

    async function renderChart() {
      try {
        const mermaid = (await import("mermaid")).default;
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: "strict",
          theme: "base",
          fontFamily:
            '"Inter", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif',
          themeVariables: isDark
            ? {
                background: "transparent",
                primaryColor: "#18181b",
                primaryTextColor: "#f4f4f5",
                primaryBorderColor: "#3f3f46",
                secondaryColor: "#111114",
                tertiaryColor: "#111114",
                lineColor: "#71717a",
                textColor: "#e4e4e7",
                mainBkg: "#18181b",
                nodeBorder: "#3f3f46",
                clusterBkg: "#0f0f12",
                clusterBorder: "#27272a",
                edgeLabelBackground: "#18181b",
                fontSize: "13px",
              }
            : {
                background: "transparent",
                primaryColor: "#ffffff",
                primaryTextColor: "#18181b",
                primaryBorderColor: "#d4d4d8",
                secondaryColor: "#f4f4f5",
                tertiaryColor: "#f8fafc",
                lineColor: "#71717a",
                textColor: "#27272a",
                mainBkg: "#ffffff",
                nodeBorder: "#d4d4d8",
                clusterBkg: "#f8fafc",
                clusterBorder: "#e4e4e7",
                edgeLabelBackground: "#ffffff",
                fontSize: "13px",
              },
          flowchart: {
            useMaxWidth: true,
            htmlLabels: true,
            curve: "basis",
            wrappingWidth: 360,
            nodeSpacing: 26,
            rankSpacing: 34,
            padding: 14,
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
    <>
      <figure className="not-prose group relative my-7 overflow-x-auto rounded-xl border border-border bg-card p-4 sm:p-6">
        {svg && (
          <button
            type="button"
            onClick={() => setZoomOpen(true)}
            aria-label="全屏查看流程图"
            className="absolute right-3 top-3 z-10 inline-flex items-center gap-1 rounded-md border border-border bg-background/90 px-2 py-1 text-[11px] text-muted-foreground opacity-0 backdrop-blur-xs transition-all hover:text-foreground focus:opacity-100 group-hover:opacity-100 cursor-pointer"
          >
            <Maximize2 className="h-3 w-3" />
            <span>放大</span>
          </button>
        )}

        {svg ? (
          <div
            onClick={() => setZoomOpen(true)}
            title="点击放大查看"
            className="flex min-w-[320px] justify-center cursor-zoom-in [&_svg]:h-auto [&_svg]:max-w-full [&_.node_rect]:rx-[8px] [&_.node_rect]:ry-[8px] [&_.cluster_rect]:rx-[12px] [&_.cluster_rect]:ry-[12px]"
            dangerouslySetInnerHTML={{ __html: svg }}
          />
        ) : (
          <div className="flex h-40 items-center justify-center text-xs text-muted-foreground">
            正在渲染流程图...
          </div>
        )}
      </figure>

      <Dialog open={zoomOpen} onOpenChange={setZoomOpen}>
        <DialogContent className="max-h-[90vh] max-w-6xl overflow-auto p-6">
          <DialogHeader className="sr-only">
            <DialogTitle>流程图预览</DialogTitle>
            <DialogDescription>放大查看当前文章内的流程图</DialogDescription>
          </DialogHeader>
          <div
            className="flex justify-center pt-2 [&_svg]:h-auto [&_svg]:max-w-full [&_.node_rect]:rx-[8px] [&_.node_rect]:ry-[8px] [&_.cluster_rect]:rx-[12px] [&_.cluster_rect]:ry-[12px]"
            dangerouslySetInnerHTML={{ __html: svg }}
          />
        </DialogContent>
      </Dialog>
    </>
  );
}
