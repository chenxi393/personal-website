export interface NavItem {
  title: string;
  href: string;
  description?: string;
}

function parseFeatureFlag(
  envValue: string | undefined,
  fallback: boolean
): boolean {
  if (envValue === undefined || envValue.trim() === "") return fallback;
  const normalized = envValue.trim().toLowerCase();
  return normalized === "true" || normalized === "1";
}

/**
 * Build-time feature flags with environment-variable overrides.
 * Defaults to false for sections still being prepared; override via
 * NEXT_PUBLIC_FEATURE_<NAME>=true (in .env.local or Vercel/EdgeOne env vars).
 */
export const featureFlags = {
  kb: parseFeatureFlag(process.env.NEXT_PUBLIC_FEATURE_KB, false),
  projects: parseFeatureFlag(process.env.NEXT_PUBLIC_FEATURE_PROJECTS, false),
  labs: parseFeatureFlag(process.env.NEXT_PUBLIC_FEATURE_LABS, false),
  gallery: parseFeatureFlag(process.env.NEXT_PUBLIC_FEATURE_GALLERY, false),
} as const;

const allNavItems: Array<NavItem & { enabled: boolean }> = [
  { title: "首页", href: "/", enabled: true },
  { title: "博客", href: "/blog", enabled: true },
  { title: "知识库", href: "/kb", enabled: featureFlags.kb },
  { title: "项目", href: "/projects", enabled: featureFlags.projects },
  { title: "实验室", href: "/labs", enabled: featureFlags.labs },
  { title: "画廊", href: "/gallery", enabled: featureFlags.gallery },
  { title: "关于", href: "/about", enabled: true },
];

export const siteConfig = {
  name: "Yefan's Digital Garden",
  shortName: "Yefan",
  title: "Yefan — 工程师笔记、知识库与实验场",
  description:
    "记录软件工程实践、全栈开发笔记、系统设计与 AI 应用探索的个人网站与数字花园。",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://dyf.ink",
  locale: "zh-CN",
  author: {
    name: "Yefan",
    role: "全栈工程师 · 系统与 AI 应用探索者",
    location: "China",
    email: "hello@example.com",
    bio: "关注现代 Web 工程、分布式系统架构、开发体验与 AI Engineering。在这里整理技术文章、长期知识库、开源项目以及交互式算法与工具实验。",
    status: "正在探索 Next.js 工程架构与 AI 应用开发",
    github: "https://github.com/chenxi393",
    twitter: "https://x.com",
  },
  nav: allNavItems
    .filter((item) => item.enabled)
    .map(({ title, href, description }) => ({
      title,
      href,
      ...(description ? { description } : {}),
    })) satisfies NavItem[],
} as const;
