import { featureFlags, siteConfig } from "@/config/site";
import { getAllBlogPosts, getAllKbNotes } from "@/lib/content";
import { labsRegistry } from "@/features/labs/registry";

export const dynamic = "force-static";

export function GET() {
  const baseUrl = siteConfig.url.replace(/\/+$/, "");
  const now = new Date().toISOString();

  const staticPaths = [
    "/",
    "/blog",
    ...(featureFlags.kb ? ["/kb"] : []),
    ...(featureFlags.projects ? ["/projects"] : []),
    ...(featureFlags.labs ? ["/labs"] : []),
    ...(featureFlags.gallery ? ["/gallery"] : []),
    "/about",
  ];

  const staticRoutes = staticPaths.map((route) => ({
    loc: `${baseUrl}${route === "/" ? "" : route}`,
    lastmod: now,
  }));

  const blogRoutes = getAllBlogPosts().map((post) => ({
    loc: `${baseUrl}/blog/${post.slug}`,
    lastmod: new Date(post.updatedAt ?? post.date).toISOString(),
  }));

  const kbRoutes = featureFlags.kb
    ? getAllKbNotes().map((note) => ({
        loc: `${baseUrl}${note.href}`,
        lastmod: new Date(note.updatedAt).toISOString(),
      }))
    : [];

  const labRoutes = featureFlags.labs
    ? labsRegistry.map((lab) => ({
        loc: `${baseUrl}/labs/${lab.slug}`,
        lastmod: now,
      }))
    : [];

  const urls = [...staticRoutes, ...blogRoutes, ...kbRoutes, ...labRoutes]
    .map(
      (entry) => `  <url>
    <loc>${entry.loc}</loc>
    <lastmod>${entry.lastmod}</lastmod>
  </url>`
    )
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
    },
  });
}
