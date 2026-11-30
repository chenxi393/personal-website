"use client";

import * as React from "react";
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Images,
  MapPin,
  X,
} from "lucide-react";
import type { GalleryEntry } from "@/lib/gallery";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

function formatYearMonth(dateStr: string): string {
  const parts = dateStr.split("-");
  if (parts.length >= 2) return `${parts[0]}.${parts[1]}`;
  return dateStr;
}

function getYear(dateStr: string): string {
  return dateStr.slice(0, 4) || "未知";
}

export function GalleryView({ entries }: { entries: GalleryEntry[] }) {
  const [selectedYear, setSelectedYear] = React.useState<string>("全部");
  const [selectedLocation, setSelectedLocation] = React.useState<string>("全部");
  const [activeEntryId, setActiveEntryId] = React.useState<string | null>(null);
  const [activeImageIdx, setActiveImageIdx] = React.useState<number>(0);

  const years = React.useMemo(() => {
    const set = new Set(entries.map((e) => getYear(e.date)));
    return ["全部", ...Array.from(set).sort((a, b) => b.localeCompare(a))];
  }, [entries]);

  const locations = React.useMemo(() => {
    const set = new Set(
      entries
        .map((e) => e.location.split(/[·・,，/]/)[0]?.trim())
        .filter(Boolean)
    );
    return ["全部", ...Array.from(set)];
  }, [entries]);

  const filtered = React.useMemo(() => {
    return entries.filter((entry) => {
      if (selectedYear !== "全部" && getYear(entry.date) !== selectedYear) {
        return false;
      }
      if (selectedLocation !== "全部") {
        const city = entry.location.split(/[·・,，/]/)[0]?.trim();
        if (city !== selectedLocation) return false;
      }
      return true;
    });
  }, [entries, selectedYear, selectedLocation]);

  const groupedByYear = React.useMemo(() => {
    const map = new Map<string, GalleryEntry[]>();
    for (const entry of filtered) {
      const year = getYear(entry.date);
      const list = map.get(year) ?? [];
      list.push(entry);
      map.set(year, list);
    }
    return Array.from(map.entries());
  }, [filtered]);

  const activeEntryIndex = React.useMemo(
    () => filtered.findIndex((e) => e.id === activeEntryId),
    [filtered, activeEntryId]
  );
  const activeEntry =
    activeEntryIndex >= 0 ? filtered[activeEntryIndex] : null;

  const openEntry = (entry: GalleryEntry, imgIdx = 0) => {
    setActiveEntryId(entry.id);
    setActiveImageIdx(imgIdx);
  };

  const closeLightbox = () => {
    setActiveEntryId(null);
    setActiveImageIdx(0);
  };

  const goPrev = React.useCallback(() => {
    if (!activeEntry) return;
    if (activeImageIdx > 0) {
      setActiveImageIdx((i) => i - 1);
      return;
    }
    if (activeEntryIndex > 0) {
      const prevEntry = filtered[activeEntryIndex - 1];
      setActiveEntryId(prevEntry.id);
      setActiveImageIdx(prevEntry.images.length - 1);
    }
  }, [activeEntry, activeImageIdx, activeEntryIndex, filtered]);

  const goNext = React.useCallback(() => {
    if (!activeEntry) return;
    if (activeImageIdx < activeEntry.images.length - 1) {
      setActiveImageIdx((i) => i + 1);
      return;
    }
    if (activeEntryIndex < filtered.length - 1) {
      const nextEntry = filtered[activeEntryIndex + 1];
      setActiveEntryId(nextEntry.id);
      setActiveImageIdx(0);
    }
  }, [activeEntry, activeImageIdx, activeEntryIndex, filtered]);

  React.useEffect(() => {
    if (!activeEntry) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        goPrev();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        goNext();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeEntry, goPrev, goNext]);

  if (entries.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border/90 bg-card/50 px-6 py-24 text-center">
        <div className="flex h-11 w-11 items-center justify-center rounded-full border border-border bg-background text-muted-foreground">
          <Images className="h-5 w-5" />
        </div>
        <h2 className="mt-4 text-base font-medium text-foreground">
          画廊尚在布展中
        </h2>
        <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-muted-foreground">
          旅途与日常的精选照片将按时间线陆续陈列于此。
        </p>
      </div>
    );
  }

  const activeImage = activeEntry?.images[activeImageIdx];
  const hasPrev = activeEntry
    ? activeImageIdx > 0 || activeEntryIndex > 0
    : false;
  const hasNext = activeEntry
    ? activeImageIdx < activeEntry.images.length - 1 ||
      activeEntryIndex < filtered.length - 1
    : false;

  return (
    <div className="space-y-12">
      {/* Subtle Filter Bar */}
      {(years.length > 2 || locations.length > 2) && (
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border/60 pb-4">
          <div className="flex flex-wrap items-center gap-1.5">
            {years.map((year) => (
              <button
                key={year}
                type="button"
                onClick={() => setSelectedYear(year)}
                className={cn(
                  "rounded-md px-2.5 py-1 text-xs font-medium tabular-nums transition-colors cursor-pointer",
                  selectedYear === year
                    ? "bg-foreground text-background"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                )}
              >
                {year}
              </button>
            ))}
          </div>

          {locations.length > 2 && (
            <div className="flex flex-wrap items-center gap-1.5">
              {locations.map((loc) => (
                <button
                  key={loc}
                  type="button"
                  onClick={() => setSelectedLocation(loc)}
                  className={cn(
                    "rounded-full border px-2.5 py-0.5 text-xs transition-colors cursor-pointer",
                    selectedLocation === loc
                      ? "border-foreground/40 bg-secondary font-medium text-foreground"
                      : "border-transparent text-muted-foreground hover:border-border hover:text-foreground"
                  )}
                >
                  {loc}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Timeline Groups + Minimal Masonry Wall */}
      <div className="space-y-14">
        {groupedByYear.map(([year, yearEntries]) => (
          <section key={year} className="space-y-6">
            <div className="flex items-baseline gap-3">
              <h2 className="font-mono text-sm font-semibold tracking-wider text-foreground tabular-nums">
                {year}
              </h2>
              <span className="h-px flex-1 bg-border/60" />
              <span className="font-mono text-xs text-muted-foreground tabular-nums">
                {yearEntries.length} 组
              </span>
            </div>

            <div className="columns-1 gap-6 space-y-6 sm:columns-2 lg:columns-3">
              {yearEntries.map((entry) => {
                const cover = entry.images[0];
                const count = entry.images.length;
                const aspectRatio =
                  cover.width && cover.height
                    ? `${cover.width} / ${cover.height}`
                    : "4 / 3";

                return (
                  <figure
                    key={entry.id}
                    className="group break-inside-avoid"
                  >
                    <button
                      type="button"
                      onClick={() => openEntry(entry, 0)}
                      className="relative block w-full overflow-hidden rounded-xl bg-muted/60 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-zoom-in"
                      style={{ aspectRatio }}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={cover.src}
                        alt={cover.alt || `${entry.location} ${entry.date}`}
                        width={cover.width}
                        height={cover.height}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
                      />

                      {count > 1 && (
                        <span className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-black/55 px-2 py-0.5 font-mono text-[11px] text-white/95 backdrop-blur-xs tabular-nums">
                          <Images className="h-3 w-3" />
                          {count}
                        </span>
                      )}
                    </button>

                    {/* Deliberately quiet metadata only; caption stays hidden until Lightbox */}
                    <figcaption className="mt-2 flex items-center justify-between gap-2 px-0.5 text-xs text-muted-foreground/85">
                      <span className="inline-flex min-w-0 items-center gap-1 truncate">
                        <MapPin className="h-3 w-3 shrink-0 opacity-65" />
                        <span className="truncate">{entry.location}</span>
                      </span>
                      <time
                        dateTime={entry.date}
                        className="shrink-0 font-mono text-[11px] opacity-75 tabular-nums"
                      >
                        {formatYearMonth(entry.date)}
                      </time>
                    </figcaption>
                  </figure>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      {/* Fullscreen Lightbox Dialog */}
      <Dialog
        open={Boolean(activeEntry)}
        onOpenChange={(open) => {
          if (!open) closeLightbox();
        }}
      >
        <DialogContent
          hideClose
          className="flex h-[92vh] w-[96vw] max-w-6xl flex-col gap-0 overflow-hidden border-zinc-800 bg-zinc-950/96 p-0 text-zinc-100 shadow-2xl"
        >
          <DialogHeader className="sr-only">
            <DialogTitle>{activeEntry?.location ?? "照片预览"}</DialogTitle>
            <DialogDescription>
              {activeEntry?.caption || activeEntry?.date || "画廊大图预览"}
            </DialogDescription>
          </DialogHeader>

          {/* Top Bar */}
          <div className="flex items-center justify-between px-4 py-3 text-xs text-zinc-400">
            <div className="flex items-center gap-3 tabular-nums">
              {activeEntry && activeEntry.images.length > 1 && (
                <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-[11px] text-zinc-200">
                  {activeImageIdx + 1} / {activeEntry.images.length}
                </span>
              )}
              <span className="hidden sm:inline text-zinc-500">
                ← → 切换 · ESC 关闭
              </span>
            </div>
            <button
              type="button"
              onClick={closeLightbox}
              aria-label="关闭大图预览"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full text-zinc-400 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Main Photo Stage */}
          <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 pb-4 sm:px-14">
            {hasPrev && (
              <button
                type="button"
                onClick={goPrev}
                aria-label="上一张"
                className="absolute left-3 top-1/2 z-10 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white/80 backdrop-blur-xs transition-colors hover:bg-black/80 hover:text-white cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
            )}

            {activeImage && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={activeImage.src}
                alt={activeImage.alt || activeEntry?.location || "照片"}
                className="max-h-full max-w-full rounded-md object-contain select-none"
              />
            )}

            {hasNext && (
              <button
                type="button"
                onClick={goNext}
                aria-label="下一张"
                className="absolute right-3 top-1/2 z-10 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white/80 backdrop-blur-xs transition-colors hover:bg-black/80 hover:text-white cursor-pointer"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            )}
          </div>

          {/* Bottom Quiet Metadata & Optional Caption */}
          {activeEntry && (
            <div className="border-t border-white/10 bg-black/40 px-6 py-4">
              <div className="mx-auto flex max-w-3xl flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-400">
                    <span className="inline-flex items-center gap-1 font-medium text-zinc-200">
                      <MapPin className="h-3.5 w-3.5 text-zinc-400" />
                      {activeEntry.location}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                      <Calendar className="h-3 w-3 text-zinc-500" />
                      {activeEntry.date}
                    </span>
                  </div>
                  {activeEntry.caption && (
                    <p className="text-sm leading-relaxed text-zinc-300">
                      {activeEntry.caption}
                    </p>
                  )}
                </div>

                {activeEntry.images.length > 1 && (
                  <div className="flex shrink-0 items-center gap-1.5 pt-1 sm:pt-0">
                    {activeEntry.images.map((img, idx) => (
                      <button
                        key={img.src}
                        type="button"
                        onClick={() => setActiveImageIdx(idx)}
                        aria-label={`切换到第 ${idx + 1} 张`}
                        className={cn(
                          "h-9 w-9 overflow-hidden rounded border transition-all cursor-pointer",
                          idx === activeImageIdx
                            ? "border-white opacity-100"
                            : "border-transparent opacity-50 hover:opacity-85"
                        )}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={img.src}
                          alt=""
                          className="h-full w-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
