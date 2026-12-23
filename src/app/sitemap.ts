import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/paths";
import { listPosts } from "@/lib/posts";

export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await listPosts(500);
  const pages = ["", "/blog"].flatMap((p) =>
    (["en", "fr"] as const).map((l) => ({
      url: siteUrl(`/${l}${p}/`),
      changeFrequency: "weekly" as const,
      priority: p ? 0.6 : 1,
      alternates: { languages: { en: siteUrl(`/en${p}/`), fr: siteUrl(`/fr${p}/`) } },
    })),
  );
  const articles = posts.flatMap((post) =>
    (["en", "fr"] as const).map((l) => ({
      url: siteUrl(`/${l}/blog/${post.slug}/`),
      lastModified: post.updated_at,
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
  );
  return [...pages, ...articles];
}
