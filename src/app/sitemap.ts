import type { MetadataRoute } from "next";
import { listPosts } from "@/lib/posts";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await listPosts(500);
  const pages = ["", "/blog"].flatMap((p) =>
    (["en", "fr"] as const).map((l) => ({
      url: `${SITE}/${l}${p}`,
      changeFrequency: "weekly" as const,
      priority: p ? 0.6 : 1,
      alternates: { languages: { en: `${SITE}/en${p}`, fr: `${SITE}/fr${p}` } },
    })),
  );
  const articles = posts.flatMap((post) =>
    (["en", "fr"] as const).map((l) => ({
      url: `${SITE}/${l}/blog/${post.slug}`,
      lastModified: post.updated_at,
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
  );
  return [...pages, ...articles];
}
