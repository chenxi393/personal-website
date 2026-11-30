import Link from "next/link";
import { Github, Mail, Rss } from "lucide-react";
import { siteConfig } from "@/config/site";

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-24 border-t border-border/70 bg-background/60">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-6 py-10 sm:flex-row sm:items-center">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-sm font-medium text-foreground">
            <span className="inline-block h-2 w-2 rounded-full bg-emerald-500" />
            <span>{siteConfig.name}</span>
          </div>
          <p className="text-xs text-muted-foreground">
            © {year} {siteConfig.author.name}. Built with Next.js, Tailwind CSS &
            MDX.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-xs text-muted-foreground">
          <Link
            href="/blog"
            className="transition-colors hover:text-foreground"
          >
            博客
          </Link>
          <Link href="/kb" className="transition-colors hover:text-foreground">
            知识库
          </Link>
          <Link
            href="/projects"
            className="transition-colors hover:text-foreground"
          >
            项目
          </Link>
          <Link
            href="/labs"
            className="transition-colors hover:text-foreground"
          >
            实验室
          </Link>
          <Link
            href="/gallery"
            className="transition-colors hover:text-foreground"
          >
            Gallery
          </Link>
          <span className="hidden h-3 w-px bg-border sm:inline-block" />
          <div className="flex items-center gap-3">
            <a
              href={siteConfig.author.github}
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub"
              className="transition-colors hover:text-foreground"
            >
              <Github className="h-4 w-4" />
            </a>
            <a
              href={`mailto:${siteConfig.author.email}`}
              aria-label="Email"
              className="transition-colors hover:text-foreground"
            >
              <Mail className="h-4 w-4" />
            </a>
            <a
              href="/rss.xml"
              aria-label="RSS Feed"
              className="transition-colors hover:text-foreground"
            >
              <Rss className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
