import type { NextConfig } from "next";

const basePath = (process.env.NEXT_PUBLIC_BASE_PATH || "").replace(/\/+$/, "");

const nextConfig: NextConfig = {
  // GitHub Pages only serves static files: `next build` emits the whole site into `out/`.
  output: "export",
  trailingSlash: true,
  // Project Pages live under /<repo> (e.g. /portfolio-2027). Empty for local dev, user sites or custom domains.
  ...(basePath ? { basePath: basePath.startsWith("/") ? basePath : `/${basePath}` } : {}),
  experimental: {
    // Dedicated 404 for the static export (the app has multiple root layouts and a top-level [locale] segment).
    globalNotFound: true,
  },
  images: {
    // No image optimisation server on GitHub Pages.
    unoptimized: true,
    remotePatterns: [{ protocol: "https", hostname: "*.supabase.co" }],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
