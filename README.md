# Personal Website & Digital Garden

一个基于 **Next.js App Router + TypeScript + Tailwind CSS v4 + shadcn/ui + MDX** 构建的现代个人网站，融合技术博客、结构化知识库、个人项目陈列与交互实验室。

## 特性概览

- **技术博客 (`/blog`)**：支持分类、标签、关键词即时筛选；内置 Shiki 双主题语法高亮、代码块一键复制、自定义 `<Callout>` 组件与右侧高亮目录（TOC）。
- **个人知识库 (`/kb`)**：按主题目录组织的数字花园，支持左侧树形导航、面包屑、阅读进度状态（常青笔记 / 持续整理 / 初步记录）与右侧 TOC。
- **项目展示 (`/projects`)**：支持分类筛选、技术栈标签、核心亮点与源码/体验入口。
- **交互实验室 (`/labs`)**：模块化注册机制，已内置两个纯前端交互实验：
  - `sorting-visualizer`：基于状态快照流的排序算法可视化播放器（快速/归并/插入/冒泡排序）。
  - `token-estimator`：面向中英文及代码混合场景的 LLM Token 与成本估算器。
- **全站体验**：`⌘K` / `Ctrl+K` 离线即时全局检索、明暗主题无闪烁切换、自动生成 `/rss.xml`、`/sitemap.xml` 与 `/robots.txt`。
- **多云无锁定部署**：默认 `output: "export"` 输出纯静态 `out/` 目录，适配腾讯 EdgeOne Pages、Cloudflare Pages、Vercel、GitHub Pages 与 Nginx；同时支持 `NEXT_OUTPUT_MODE=standalone` 容器化独立部署。

## 目录结构

```text
├── content/
│   ├── blog/                 # 博客 MDX 文件（文件名即 URL slug）
│   └── kb/                   # 知识库 MDX（按专题子目录组织）
│       ├── frontend/
│       ├── architecture/
│       ├── algorithms/
│       └── ai-engineering/
├── src/
│   ├── app/                  # Next.js App Router 页面与静态路由
│   ├── components/
│   │   ├── ui/               # shadcn/ui 基础原语（Button, Card, Badge, Dialog...）
│   │   ├── layout/           # Header, Footer, ThemeToggle, CommandSearch
│   │   ├── mdx/              # Callout, PreBlock, TableOfContents
│   │   ├── blog/             # 博客列表筛选器
│   │   ├── kb/               # 知识库侧边栏
│   │   └── projects/         # 项目筛选网格
│   ├── config/               # 站点信息（site.ts）与知识库专题配置（kb.ts）
│   ├── data/                 # 项目数据（projects.ts）
│   ├── features/labs/        # 交互实验室组件与注册表（registry.ts）
│   └── lib/                  # MDX 编译、内容读取、全局检索索引与独立 API 客户端
└── next.config.ts
```

## 快速开始

```bash
# 1. 安装依赖
pnpm install

# 2. 启动本地开发服务器
pnpm dev

# 3. 类型检查与代码规范检查
pnpm typecheck
pnpm lint

# 4. 构建静态产物（输出到 ./out）
pnpm build
```

## 日常内容维护

1. **修改个人信息**：编辑 `src/config/site.ts`。
2. **新增博客文章**：在 `content/blog/` 下新建 `<slug>.mdx` 文件，写入 Frontmatter（`title`、`summary`、`date`、`category`、`tags`）。
3. **新增知识库笔记**：在 `content/kb/<topic>/` 下新建 `.mdx` 文件；如需新专题，可在 `src/config/kb.ts` 中补充中文名称和简介。
4. **新增项目**：编辑 `src/data/projects.ts`。
5. **新增画廊（`/gallery`）照片**：将本地照片通过内置脚本一键压缩转 WebP、彻底抹除 GPS/EXIF、上传至 Cloudflare R2（`personal-assets` / `https://assets.dyf.ink`）并自动追加到 `content/gallery.json`：
   ```bash
   pnpm gallery:add ./photo1.jpg ./photo2.jpg --location "京都 · 鸭川" --date 2026-11-30 --caption "可选说明"
   ```
   （也支持直接传文件夹路径，或加 `--dry-run` 仅本地预览；`caption` 为可选，默认隐藏，点开全屏灯箱后展示。）
6. **按需开启/隐藏栏目（Feature Flags）**：知识库、项目、实验室、画廊默认关闭（隐藏入口且直接访问返回 404）。如需启用，在 Vercel / EdgeOne 环境变量或本地 `.env.local` 中设置：
   - `NEXT_PUBLIC_FEATURE_KB=true`
   - `NEXT_PUBLIC_FEATURE_PROJECTS=true`
   - `NEXT_PUBLIC_FEATURE_LABS=true`
   - `NEXT_PUBLIC_FEATURE_GALLERY=true`
7. **新增交互实验 / AI 工具**：在 `src/features/labs/` 中新建客户端组件，并在 `src/features/labs/registry.ts` 与 `src/app/labs/[slug]/page.tsx` 注册。

## 部署指南

### 1. 腾讯 EdgeOne Pages（推荐中国大陆访问优先）

1. 将代码推送到 GitHub 仓库。
2. 在腾讯 EdgeOne Pages 控制台关联该仓库：
   - **构建命令**：`pnpm build`
   - **输出目录**：`out`
   - **Node.js 版本**：`20` 或 `22`
   - **环境变量**：`NEXT_PUBLIC_SITE_URL=https://your-domain.com`

### 2. Cloudflare Pages / Vercel

使用完全相同的配置（构建命令 `pnpm build`，输出目录 `out`）即可一键部署，零平台绑定。

### 3. 未来独立服务器 / Docker 部署

如需在自有服务器或容器中以 Node.js 模式运行：

```bash
NEXT_OUTPUT_MODE=standalone pnpm build
```

## 接入独立后端（Go / Python）

本站预留了轻量的平台无关请求封装 `src/lib/api-client.ts`。未来部署 Go / Python（FastAPI）后端提供评论、登录或 AI 对话接口时：

1. 在环境变量中配置 `NEXT_PUBLIC_API_BASE_URL=https://api.your-domain.com`。
2. 在前端交互组件中调用 `apiRequest<T>("/v1/...")` 或消费 SSE 流即可，无需改动静态站点托管架构。
