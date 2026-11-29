import type { NextConfig } from "next";

const outputMode = process.env.NEXT_OUTPUT_MODE;

const nextConfig: NextConfig = {
  // Default to static export for zero-cost, vendor-agnostic CDN deployment
  // (Tencent EdgeOne Pages / Cloudflare Pages / Vercel / Nginx).
  // Set NEXT_OUTPUT_MODE=standalone when deploying with Docker / Node server.
  output: outputMode === "standalone" ? "standalone" : "export",
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  reactStrictMode: true,
};

export default nextConfig;
