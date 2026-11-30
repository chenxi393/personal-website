import { featureFlags } from "@/config/site";
import { getAllBlogPosts, getAllKbTopics } from "@/lib/content";
import { projects } from "@/data/projects";
import { labsRegistry } from "@/features/labs/registry";

export type SearchItemType = "blog" | "kb" | "project" | "lab";

export interface SearchItem {
  id: string;
  type: SearchItemType;
  title: string;
  summary: string;
  href: string;
  tags: string[];
  meta?: string;
}

export function buildSearchIndex(): SearchItem[] {
  const posts = getAllBlogPosts().map<SearchItem>((post) => ({
    id: `blog:${post.slug}`,
    type: "blog",
    title: post.title,
    summary: post.summary,
    href: `/blog/${post.slug}`,
    tags: [post.category, ...post.tags],
    meta: post.date,
  }));

  const kbNotes = featureFlags.kb
    ? getAllKbTopics().flatMap((topic) =>
        topic.notes.map<SearchItem>((note) => ({
          id: `kb:${note.topic}/${note.slug}`,
          type: "kb",
          title: note.title,
          summary: note.summary,
          href: note.href,
          tags: [topic.title, ...note.tags],
          meta: topic.title,
        }))
      )
    : [];

  const projectItems = featureFlags.projects
    ? projects.map<SearchItem>((project) => ({
        id: `project:${project.slug}`,
        type: "project",
        title: project.name,
        summary: project.tagline,
        href: "/projects",
        tags: [project.category, ...project.techStack],
        meta: project.year,
      }))
    : [];

  const labItems = featureFlags.labs
    ? labsRegistry.map<SearchItem>((lab) => ({
        id: `lab:${lab.slug}`,
        type: "lab",
        title: lab.title,
        summary: lab.description,
        href: `/labs/${lab.slug}`,
        tags: [lab.category, ...lab.tags],
        meta: lab.category,
      }))
    : [];

  return [...posts, ...kbNotes, ...labItems, ...projectItems];
}
