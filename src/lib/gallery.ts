import fs from "node:fs";
import path from "node:path";

export interface GalleryImage {
  src: string;
  width: number;
  height: number;
  alt?: string;
}

export interface GalleryEntry {
  id: string;
  date: string;
  location: string;
  caption?: string;
  tags?: string[];
  images: GalleryImage[];
}

const GALLERY_FILE = path.join(process.cwd(), "content", "gallery.json");

export function getAllGalleryEntries(): GalleryEntry[] {
  if (!fs.existsSync(GALLERY_FILE)) return [];
  try {
    const raw = fs.readFileSync(GALLERY_FILE, "utf-8");
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];

    return (parsed as GalleryEntry[])
      .filter(
        (entry) =>
          entry &&
          typeof entry.id === "string" &&
          Array.isArray(entry.images) &&
          entry.images.length > 0
      )
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  } catch {
    return [];
  }
}
