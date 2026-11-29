"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { CommandSearch } from "@/components/layout/command-search";
import { Button } from "@/components/ui/button";
import type { SearchItem } from "@/lib/search";

export function SiteHeader({ searchItems }: { searchItems: SearchItem[] }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  React.useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const isActive = (href: string) => {
    const normalized = pathname.replace(/\/+$/, "") || "/";
    if (href === "/") return normalized === "/";
    return normalized === href || normalized.startsWith(`${href}/`);
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/70 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-6">
        <div className="flex items-center gap-7">
          <Link
            href="/"
            className="group flex items-center gap-2 text-sm font-semibold tracking-tight text-foreground"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-foreground font-mono text-xs font-bold text-background transition-transform group-hover:scale-105">
              Y
            </span>
            <span>{siteConfig.shortName}</span>
          </Link>

          <nav aria-label="主导航" className="hidden items-center gap-1 md:flex">
            {siteConfig.nav.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "rounded-md px-3 py-1.5 text-sm transition-colors",
                    active
                      ? "bg-secondary font-medium text-foreground"
                      : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground"
                  )}
                >
                  {item.title}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-1.5">
          <CommandSearch items={searchItems} />
          <ThemeToggle />
          <Button
            variant="ghost"
            size="icon"
            aria-label="打开导航菜单"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="h-8 w-8 md:hidden"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </Button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-border bg-background px-6 py-3 md:hidden">
          <nav aria-label="移动端导航" className="flex flex-col gap-1">
            {siteConfig.nav.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "rounded-lg px-3 py-2 text-sm transition-colors",
                    active
                      ? "bg-secondary font-medium text-foreground"
                      : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground"
                  )}
                >
                  {item.title}
                </Link>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}
