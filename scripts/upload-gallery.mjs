#!/usr/bin/env node

/**
 * Compress local photos to WebP, strip ALL EXIF/GPS metadata,
 * upload to Cloudflare R2 (personal-assets -> https://assets.dyf.ink/gallery/...),
 * and prepend a new entry to content/gallery.json.
 *
 * Usage:
 *   pnpm gallery:add <file-or-dir...> --location "京都 · 鸭川" [--date 2026-11-30] [--caption "可选说明"] [--tags 旅行,日常] [--dry-run]
 */

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { execFileSync } from "node:child_process";
import sharp from "sharp";

const BUCKET_NAME = process.env.R2_BUCKET_NAME || "personal-assets";
const PUBLIC_BASE_URL = (
  process.env.R2_PUBLIC_BASE_URL || "https://assets.dyf.ink"
).replace(/\/+$/, "");
const GALLERY_JSON_PATH = path.join(process.cwd(), "content", "gallery.json");
const SUPPORTED_EXTS = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".avif",
  ".heic",
  ".heif",
  ".tif",
  ".tiff",
]);

function printUsage() {
  console.log(`
用法:
  pnpm gallery:add <图片或文件夹...> --location "地点" [选项]

选项:
  --location, -l <文本>   拍摄地点（必填），例如 "杭州 · 西湖"
  --date, -d <YYYY-MM-DD> 日期（可选，默认取首张图片修改日期或今天）
  --caption, -c <文本>    简要说明（可选，默认隐藏，点开大图后展示）
  --tags, -t <a,b>        标签（可选，逗号分隔）
  --slug <英文标识>        自定义 ID/文件名前缀（可选）
  --max-edge <px>         长边最大像素（默认 2200）
  --quality <1-100>       WebP 画质（默认 84）
  --dry-run               仅本地压缩去 GPS 并预览结果，不上传 R2、不修改 JSON
  --help, -h              显示帮助
`);
}

function parseArgs(argv) {
  const inputs = [];
  const opts = {
    location: "",
    date: "",
    caption: "",
    tags: [],
    slug: "",
    maxEdge: 2200,
    quality: 84,
    dryRun: false,
    help: false,
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--help" || arg === "-h") {
      opts.help = true;
    } else if (arg === "--dry-run") {
      opts.dryRun = true;
    } else if (arg === "--location" || arg === "-l") {
      opts.location = argv[++i] ?? "";
    } else if (arg === "--date" || arg === "-d") {
      opts.date = argv[++i] ?? "";
    } else if (arg === "--caption" || arg === "-c") {
      opts.caption = argv[++i] ?? "";
    } else if (arg === "--tags" || arg === "-t") {
      const raw = argv[++i] ?? "";
      opts.tags = raw
        .split(/[,，]/)
        .map((s) => s.trim())
        .filter(Boolean);
    } else if (arg === "--slug") {
      opts.slug = argv[++i] ?? "";
    } else if (arg === "--max-edge") {
      opts.maxEdge = Number(argv[++i]) || 2200;
    } else if (arg === "--quality") {
      opts.quality = Number(argv[++i]) || 84;
    } else if (!arg.startsWith("-")) {
      inputs.push(arg);
    } else {
      console.error(`未知参数: ${arg}`);
      process.exit(1);
    }
  }

  return { inputs, opts };
}

function collectImageFiles(inputs) {
  const files = [];
  for (const input of inputs) {
    const resolved = path.resolve(input);
    if (!fs.existsSync(resolved)) {
      console.error(`找不到文件或目录: ${input}`);
      process.exit(1);
    }
    const stat = fs.statSync(resolved);
    if (stat.isDirectory()) {
      const entries = fs.readdirSync(resolved).sort();
      for (const name of entries) {
        const full = path.join(resolved, name);
        if (
          fs.statSync(full).isFile() &&
          SUPPORTED_EXTS.has(path.extname(name).toLowerCase())
        ) {
          files.push(full);
        }
      }
    } else if (stat.isFile()) {
      if (!SUPPORTED_EXTS.has(path.extname(resolved).toLowerCase())) {
        console.error(`不支持的图片格式: ${input}`);
        process.exit(1);
      }
      files.push(resolved);
    }
  }
  return files;
}

function formatDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function makeSlug(raw, fallbackDate) {
  const cleaned = raw
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  const suffix = crypto.randomBytes(3).toString("hex");
  return cleaned ? `${fallbackDate}-${cleaned}-${suffix}` : `${fallbackDate}-${suffix}`;
}

async function main() {
  const { inputs, opts } = parseArgs(process.argv.slice(2));

  if (opts.help || inputs.length === 0) {
    printUsage();
    process.exit(opts.help ? 0 : 1);
  }

  if (!opts.location.trim()) {
    console.error("请通过 --location 提供地点，例如：--location \"杭州 · 西湖\"");
    process.exit(1);
  }

  const files = collectImageFiles(inputs);
  if (files.length === 0) {
    console.error("未找到可处理的图片文件。");
    process.exit(1);
  }

  const dateStr = opts.date.trim() || formatDate(fs.statSync(files[0]).mtime);
  const year = dateStr.slice(0, 4);
  const entryId = makeSlug(opts.slug, dateStr);
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "gallery-upload-"));
  const uploadedImages = [];

  try {
    console.log(
      `\n准备处理 ${files.length} 张图片 → R2 桶 ${BUCKET_NAME} (${opts.dryRun ? "DRY-RUN" : "正式上传"})\n`
    );

    for (let i = 0; i < files.length; i++) {
      const srcPath = files[i];
      const origBytes = fs.statSync(srcPath).size;
      const indexTag = String(i + 1).padStart(2, "0");
      const objectKey = `gallery/${year}/${entryId}-${indexTag}.webp`;
      const tmpOut = path.join(tmpDir, `${entryId}-${indexTag}.webp`);

      // .rotate() honors EXIF orientation before stripping; omitting .withMetadata() strips 100% EXIF/GPS
      const info = await sharp(srcPath)
        .rotate()
        .resize({
          width: opts.maxEdge,
          height: opts.maxEdge,
          fit: "inside",
          withoutEnlargement: true,
        })
        .webp({ quality: opts.quality, effort: 5 })
        .toFile(tmpOut);

      // Double-check output has no EXIF/GPS metadata remaining
      const outMeta = await sharp(tmpOut).metadata();
      if (outMeta.exif) {
        throw new Error(`安全检查失败：输出文件 ${tmpOut} 仍包含 EXIF 元数据`);
      }

      const publicUrl = `${PUBLIC_BASE_URL}/${objectKey}`;
      console.log(
        `[${i + 1}/${files.length}] ${path.basename(srcPath)} (${formatBytes(origBytes)}) -> ${info.width}x${info.height} WebP (${formatBytes(info.size)}, 已清除全部 EXIF/GPS)`
      );

      if (!opts.dryRun) {
        execFileSync(
          "cf",
          [
            "r2",
            "buckets",
            "objects",
            "upload",
            objectKey,
            "--bucket-name",
            BUCKET_NAME,
            "--file",
            tmpOut,
            "--content-type",
            "image/webp",
          ],
          { stdio: "inherit" }
        );
      }

      uploadedImages.push({
        src: publicUrl,
        width: info.width,
        height: info.height,
        alt: `${opts.location} ${dateStr}`,
      });
    }

    const newEntry = {
      id: entryId,
      date: dateStr,
      location: opts.location.trim(),
      ...(opts.caption.trim() ? { caption: opts.caption.trim() } : {}),
      ...(opts.tags.length > 0 ? { tags: opts.tags } : {}),
      images: uploadedImages,
    };

    if (opts.dryRun) {
      console.log("\n[DRY-RUN] 预览将写入 content/gallery.json 的条目：\n");
      console.log(JSON.stringify(newEntry, null, 2));
      return;
    }

    let existing = [];
    if (fs.existsSync(GALLERY_JSON_PATH)) {
      const raw = fs.readFileSync(GALLERY_JSON_PATH, "utf-8");
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) existing = parsed;
    }

    const updated = [newEntry, ...existing];
    fs.writeFileSync(
      GALLERY_JSON_PATH,
      `${JSON.stringify(updated, null, 2)}\n`,
      "utf-8"
    );

    console.log(`\n✓ 已上传 ${uploadedImages.length} 张图片并自动追加到 content/gallery.json`);
    console.log(`  条目 ID: ${entryId}`);
    console.log("  下一步：检查 content/gallery.json 后执行 git add content/gallery.json && git commit && git push origin main 即可自动上线。\n");
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error("\n上传失败:", err instanceof Error ? err.message : err);
  process.exit(1);
});
