export interface KbTopicConfig {
  slug: string;
  title: string;
  description: string;
  order: number;
}

export const kbTopicsConfig: Record<string, KbTopicConfig> = {
  frontend: {
    slug: "frontend",
    title: "现代前端工程",
    description: "React 渲染机制、Next.js 架构、TypeScript 类型体操与性能调优笔记。",
    order: 1,
  },
  architecture: {
    slug: "architecture",
    title: "系统与云原生架构",
    description: "分布式系统基础、边缘计算部署、CI/CD 流水线与可观测性实践。",
    order: 2,
  },
  algorithms: {
    slug: "algorithms",
    title: "数据结构与算法",
    description: "高频算法模板、复杂度直觉与可视化推导记录。",
    order: 3,
  },
  "ai-engineering": {
    slug: "ai-engineering",
    title: "AI Engineering",
    description: "LLM 上下文管理、RAG 检索管线、Agent 工作流与评测实践。",
    order: 4,
  },
};

export const kbStatusLabels: Record<
  "evergreen" | "growing" | "seedling",
  { label: string; variant: "success" | "accent" | "warning" }
> = {
  evergreen: { label: "常青笔记", variant: "success" },
  growing: { label: "持续整理", variant: "accent" },
  seedling: { label: "初步记录", variant: "warning" },
};
