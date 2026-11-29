export type ProjectCategory = "全栈应用" | "开源工具" | "AI 实验";
export type ProjectStatus = "已上线" | "开源维护" | "迭代中";

export interface ProjectItem {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  category: ProjectCategory;
  status: ProjectStatus;
  year: string;
  featured?: boolean;
  techStack: string[];
  highlights: string[];
  repoUrl?: string;
  demoUrl?: string;
}

export const projects: ProjectItem[] = [
  {
    slug: "personal-digital-garden",
    name: "Digital Garden & Lab",
    tagline: "基于 Next.js + MDX 的零耦合个人知识站与交互实验室",
    description:
      "面向长期演进的个人工程主页，融合博客、结构化知识库、项目陈列与客户端交互实验，默认静态导出以适配 EdgeOne / Cloudflare / Vercel 边缘加速，同时预留 Go / Python 独立后端扩展能力。",
    category: "全栈应用",
    status: "已上线",
    year: "2026",
    featured: true,
    techStack: ["Next.js", "TypeScript", "Tailwind CSS", "shadcn/ui", "MDX", "Shiki"],
    highlights: [
      "支持 EdgeOne / Cloudflare / Vercel 静态导出与 Docker standalone 双模式构建",
      "内建双主题 Shiki 语法高亮、自动 TOC 与零后端 ⌘K 全局检索",
      "模块化 Labs 注册机制，支持直接嵌入算法可视化与 AI 交互工具",
    ],
    repoUrl: "https://github.com",
    demoUrl: "/",
  },
  {
    slug: "algo-canvas",
    name: "AlgoCanvas 交互算法实验室",
    tagline: "面向学习与复盘的可视化算法推演引擎",
    description:
      "将排序、搜索、图遍历等核心算法拆分为可暂停、单步执行的生成器帧（Generator Frame），帮助以直觉方式理解指针移动、递归分区与时间复杂度差异。",
    category: "开源工具",
    status: "开源维护",
    year: "2026",
    featured: true,
    techStack: ["React 19", "TypeScript", "Generator API", "Tailwind CSS"],
    highlights: [
      "基于纯函数快照流，天然支持单步调试与倍速回放",
      "内置比较次数与交换次数实时计数器",
      "已直接集成到本站 /labs/sorting-visualizer",
    ],
    demoUrl: "/labs/sorting-visualizer",
  },
  {
    slug: "llm-context-workbench",
    name: "Prompt & Context Workbench",
    tagline: "大模型上下文 Token 预算与成本评估工具",
    description:
      "在开发 RAG 与 Agent 系统前快速评估中英文混合提示词的 Token 消耗、上下文窗口占比与多模型调用成本，支持后续对接 Python FastAPI 网关进行真实评测。",
    category: "AI 实验",
    status: "迭代中",
    year: "2026",
    featured: true,
    techStack: ["TypeScript", "Next.js", "FastAPI (规划中)", "OpenAI / Gemini API"],
    highlights: [
      "区分中文字符、英文词元与代码块密度进行实时估算",
      "支持主流模型上下文窗口进度可视化与单次/千次成本测算",
      "已内置离线版体验：/labs/token-estimator",
    ],
    demoUrl: "/labs/token-estimator",
  },
  {
    slug: "edge-api-gateway-kit",
    name: "Edge-Ready Go API Starter",
    tagline: "轻量级 Go + OpenTelemetry 个人微服务脚手架",
    description:
      "为个人站后续演进（评论系统、访客统计、AI 对话代理）准备的独立后端模板，强调单二进制部署、低内存占用与清晰的分层结构。",
    category: "开源工具",
    status: "迭代中",
    year: "2025",
    featured: false,
    techStack: ["Go", "Chi", "SQLite / PostgreSQL", "Docker"],
    highlights: [
      "内置 CORS、速率限制与 JWT 认证中间件",
      "单容器内存占用 < 25MB，适配轻量云主机独立部署",
      "前端通过统一的 api-client.ts 透明接入，无平台绑定",
    ],
    repoUrl: "https://github.com",
  },
];
