export type LabCategory = "算法可视化" | "AI 工具" | "效率工具";

export interface LabMeta {
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  category: LabCategory;
  tags: string[];
  status: "可交互" | "实验性";
}

export const labsRegistry: LabMeta[] = [
  {
    slug: "sorting-visualizer",
    title: "排序算法可视化引擎",
    subtitle: "Quick / Merge / Insertion / Bubble Sort",
    description:
      "基于确定性状态快照流（Step Snapshot）构建的交互式排序算法播放器，支持变速播放、单步前/后退、实时比较与交换统计。",
    category: "算法可视化",
    tags: ["排序算法", "可视化", "React", "状态机"],
    status: "可交互",
  },
  {
    slug: "token-estimator",
    title: "LLM Token 与上下文成本估算器",
    subtitle: "Context Window & Pricing Estimator",
    description:
      "面向中英文及代码混合场景的离线 Token 估算与上下文窗口预算工具，辅助规划 Prompt 结构与主流大模型调用成本。",
    category: "AI 工具",
    tags: ["LLM", "Token", "Prompt Engineering", "AI 应用"],
    status: "可交互",
  },
];

export function getLabBySlug(slug: string): LabMeta | undefined {
  return labsRegistry.find((item) => item.slug === slug);
}
