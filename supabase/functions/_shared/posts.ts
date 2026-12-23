import { env } from "./server.ts";

export type PostRow = {
  slug: string;
  title_en: string;
  title_fr: string;
  excerpt_en: string;
  excerpt_fr: string;
  published_at: string | null;
  updated_at: string;
};

/** Public read-only list of published posts (REST, so no extra dependency is needed). */
export async function listPosts(limit = 50): Promise<PostRow[]> {
  const url = (env("SUPABASE_URL") || env("NEXT_PUBLIC_SUPABASE_URL")).replace(/\/+$/, "");
  const anon = env("SUPABASE_ANON_KEY") || env("NEXT_PUBLIC_SUPABASE_ANON_KEY");
  if (!url || !anon) return [];
  const n = Math.max(1, Math.min(500, Math.floor(limit)));
  try {
    const res = await fetch(
      `${url}/rest/v1/posts?select=*&published=eq.true&order=published_at.desc&limit=${n}`,
      { headers: { apikey: anon, Authorization: `Bearer ${anon}` } },
    );
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? (data as PostRow[]) : [];
  } catch {
    return [];
  }
}
