import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { estimateReadingTime } from "@/lib/utils";
import { kbTopicsConfig, type KbTopicConfig } from "@/config/kb";

const CONTENT_ROOT = path.join(process.cwd(), "content");
const BLOG_DIR = path.join(CONTENT_ROOT, "blog");
const KB_DIR = path.join(CONTENT_ROOT, "kb");

export interface BlogPostMeta {
  slug: string;
  title: string;
  summary: string;
  date: string;
  updatedAt?: string;
  category: string;
  tags: string[];
  featured: boolean;
  draft: boolean;
  readingTime: number;
}

export interface BlogPost extends BlogPostMeta {
  content: string;
}

export type KbStatus = "evergreen" | "growing" | "seedling";

export interface KbNoteMeta {
  topic: string;
  slug: string;
  fullSlug: [string, string];
  href: string;
  title: string;
  summary: string;
  updatedAt: string;
  order: number;
  status: KbStatus;
  tags: string[];
  readingTime: number;
}

export interface KbNote extends KbNoteMeta {
  content: string;
}

export interface KbTopicGroup extends KbTopicConfig {
  notes: KbNoteMeta[];
}

function readMdxFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((file) => file.endsWith(".mdx") || file.endsWith(".md"));
}

export function getAllBlogPosts(includeDrafts = false): BlogPostMeta[] {
  const files = readMdxFiles(BLOG_DIR);

  const posts = files
    .map((file) => {
      const slug = file.replace(/\.mdx?$/, "");
      const raw = fs.readFileSync(path.join(BLOG_DIR, file), "utf-8");
      const { data, content } = matter(raw);

      return {
        slug,
        title: String(data.title ?? slug),
        summary: String(data.summary ?? ""),
        date: String(data.date ?? "2026-01-01"),
        updatedAt: data.updatedAt ? String(data.updatedAt) : undefined,
        category: String(data.category ?? "随笔"),
        tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
        featured: Boolean(data.featured),
        draft: Boolean(data.draft),
        readingTime: estimateReadingTime(content),
      } satisfies BlogPostMeta;
    })
    .filter((post) => (includeDrafts ? true : !post.draft))
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return posts;
}

export function getBlogPostBySlug(slug: string): BlogPost | null {
  const mdxPath = path.join(BLOG_DIR, `${slug}.mdx`);
  const mdPath = path.join(BLOG_DIR, `${slug}.md`);
  const filePath = fs.existsSync(mdxPath)
    ? mdxPath
    : fs.existsSync(mdPath)
      ? mdPath
      : null;

  if (!filePath) return null;

  const raw = fs.readFileSync(filePath, "utf-8");
  const { data, content } = matter(raw);

  return {
    slug,
    title: String(data.title ?? slug),
    summary: String(data.summary ?? ""),
    date: String(data.date ?? "2026-01-01"),
    updatedAt: data.updatedAt ? String(data.updatedAt) : undefined,
    category: String(data.category ?? "随笔"),
    tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
    featured: Boolean(data.featured),
    draft: Boolean(data.draft),
    readingTime: estimateReadingTime(content),
    content,
  };
}

export function getAllBlogTags(): { tag: string; count: number }[] {
  const posts = getAllBlogPosts();
  const counts = new Map<string, number>();

  for (const post of posts) {
    for (const tag of post.tags) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }

  return Array.from(counts.entries())
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag, "zh-CN"));
}

export function getAllKbTopics(): KbTopicGroup[] {
  if (!fs.existsSync(KB_DIR)) return [];

  const topicDirs = fs
    .readdirSync(KB_DIR, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);

  const groups: KbTopicGroup[] = topicDirs.map((topicSlug) => {
    const config = kbTopicsConfig[topicSlug] ?? {
      slug: topicSlug,
      title: topicSlug,
      description: "",
      order: 99,
    };

    const topicPath = path.join(KB_DIR, topicSlug);
    const files = readMdxFiles(topicPath);

    const notes: KbNoteMeta[] = files
      .map((file) => {
        const slug = file.replace(/\.mdx?$/, "");
        const raw = fs.readFileSync(path.join(topicPath, file), "utf-8");
        const { data, content } = matter(raw);
        const statusRaw = String(data.status ?? "growing");
        const status: KbStatus =
          statusRaw === "evergreen" ||
          statusRaw === "growing" ||
          statusRaw === "seedling"
            ? statusRaw
            : "growing";

        return {
          topic: topicSlug,
          slug,
          fullSlug: [topicSlug, slug] as [string, string],
          href: `/kb/${topicSlug}/${slug}`,
          title: String(data.title ?? slug),
          summary: String(data.summary ?? ""),
          updatedAt: String(data.updatedAt ?? "2026-01-01"),
          order: typeof data.order === "number" ? data.order : 99,
          status,
          tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
          readingTime: estimateReadingTime(content),
        };
      })
      .sort(
        (a, b) =>
          a.order - b.order ||
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      );

    return {
      ...config,
      notes,
    };
  });

  return groups
    .filter((group) => group.notes.length > 0)
    .sort((a, b) => a.order - b.order);
}

export function getAllKbNotes(): KbNoteMeta[] {
  return getAllKbTopics().flatMap((topic) => topic.notes);
}

export function getKbNoteBySlug(topic: string, slug: string): KbNote | null {
  const mdxPath = path.join(KB_DIR, topic, `${slug}.mdx`);
  const mdPath = path.join(KB_DIR, topic, `${slug}.md`);
  const filePath = fs.existsSync(mdxPath)
    ? mdxPath
    : fs.existsSync(mdPath)
      ? mdPath
      : null;

  if (!filePath) return null;

  const raw = fs.readFileSync(filePath, "utf-8");
  const { data, content } = matter(raw);
  const statusRaw = String(data.status ?? "growing");
  const status: KbStatus =
    statusRaw === "evergreen" ||
    statusRaw === "growing" ||
    statusRaw === "seedling"
      ? statusRaw
      : "growing";

  return {
    topic,
    slug,
    fullSlug: [topic, slug],
    href: `/kb/${topic}/${slug}`,
    title: String(data.title ?? slug),
    summary: String(data.summary ?? ""),
    updatedAt: String(data.updatedAt ?? "2026-01-01"),
    order: typeof data.order === "number" ? data.order : 99,
    status,
    tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
    readingTime: estimateReadingTime(content),
    content,
  };
}
