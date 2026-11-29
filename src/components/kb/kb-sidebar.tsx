import Link from "next/link";
import type { KbTopicGroup } from "@/lib/content";
import { cn } from "@/lib/utils";

export function KbSidebar({
  topics,
  activeHref,
}: {
  topics: KbTopicGroup[];
  activeHref: string;
}) {
  return (
    <aside className="hidden self-start sticky top-24 lg:block">
      <div className="max-h-[calc(100vh-8rem)] space-y-6 overflow-y-auto pr-2">
        <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          知识库目录
        </div>

        <nav aria-label="知识库导航" className="space-y-5">
          {topics.map((topic) => (
            <div key={topic.slug} className="space-y-1.5">
              <div className="text-xs font-semibold text-foreground">
                {topic.title}
              </div>
              <ul className="space-y-1 border-l border-border/80 pl-2.5">
                {topic.notes.map((note) => {
                  const active = note.href === activeHref;
                  return (
                    <li key={note.href}>
                      <Link
                        href={note.href}
                        className={cn(
                          "block rounded-md px-2 py-1 text-[13px] leading-snug transition-colors",
                          active
                            ? "bg-secondary font-medium text-foreground"
                            : "text-muted-foreground hover:bg-secondary/50 hover:text-foreground"
                        )}
                      >
                        {note.title}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
      </div>
    </aside>
  );
}
