import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { featureFlags } from "@/config/site";
import { getAllGalleryEntries } from "@/lib/gallery";
import { GalleryView } from "@/components/gallery/gallery-view";

export const metadata: Metadata = {
  title: "画廊",
  description: "旅途与日常的精选照片画廊，按时间线与地点记录。",
};

export default function GalleryPage() {
  if (!featureFlags.gallery) notFound();

  const entries = getAllGalleryEntries();

  return (
    <div className="mx-auto max-w-7xl px-6 py-12 sm:py-16">
      <header className="mb-10 max-w-2xl space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">画廊</h1>
        <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
          旅途与日常的精选定格。点击任意照片可全屏查看与阅读背后记录。
        </p>
      </header>

      <GalleryView entries={entries} />
    </div>
  );
}
