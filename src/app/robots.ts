import type { MetadataRoute } from "next";
import { siteUrl, withBase } from "@/lib/paths";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: [withBase("/admin"), withBase("/api/")] }],
    sitemap: siteUrl("/sitemap.xml"),
  };
}
