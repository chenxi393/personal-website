import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function formatDateShort(dateStr: string): string {
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${month}-${day}`;
}

/**
 * Estimates reading time in minutes for mixed Chinese + English markdown content.
 */
export function estimateReadingTime(content: string): number {
  const plainText = content
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`[^`]*`/g, " ")
    .replace(/[#>*_\-\[\]()]/g, " ");

  const cjkChars = (plainText.match(/[\u4e00-\u9fff]/g) || []).length;
  const englishWords = (
    plainText
      .replace(/[\u4e00-\u9fff]/g, " ")
      .match(/[a-zA-Z0-9]+/g) || []
  ).length;

  const minutes = cjkChars / 350 + englishWords / 220;
  return Math.max(1, Math.ceil(minutes));
}
