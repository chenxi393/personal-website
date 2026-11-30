export interface NavItem {
  title: string;
  href: string;
  description?: string;
}

export const siteConfig = {
  name: "Yefan's Digital Garden",
  shortName: "Yefan",
  title: "Yefan — 工程师笔记、知识库与实验场",
  description:
    "记录软件工程实践、全栈开发笔记、系统设计与 AI 应用探索的个人网站与数字花园。",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://example.com",
  locale: "zh-CN",
  author: {
    name: "Yefan",
    role: "全栈工程师 · 系统与 AI 应用探索者",
    location: "China",
    email: "hello@example.com",
    bio: "关注现代 Web 工程、分布式系统架构、开发体验与 AI Engineering。在这里整理技术文章、长期知识库、开源项目以及交互式算法与工具实验。",
    status: "正在探索 Next.js 工程架构与 AI 应用开发",
    github: "https://github.com",
    twitter: "https://x.com",
  },
  nav: [
    { title: "首页", href: "/" },
    { title: "博客", href: "/blog" },
    { title: "知识库", href: "/kb" },
    { title: "项目", href: "/projects" },
    { title: "实验室", href: "/labs" },
    { title: "Gallery", href: "/gallery" },
    { title: "关于", href: "/about" },
  ] satisfies NavItem[],
} as const;
