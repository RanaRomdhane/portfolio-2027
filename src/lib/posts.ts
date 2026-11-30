import "server-only";
import { createClient } from "@supabase/supabase-js";

export type Post = {
  id: string;
  slug: string;
  title_en: string;
  title_fr: string;
  excerpt_en: string;
  excerpt_fr: string;
  body_en: string;
  body_fr: string;
  cover_url: string | null;
  tags: string[];
  published: boolean;
  published_at: string | null;
  updated_at: string;
};

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/** Public read-only client: row-level security only lets it see published posts. */
const db = url && anon ? createClient(url, anon, { auth: { persistSession: false } }) : null;

export async function listPosts(limit = 50): Promise<Post[]> {
  if (!db) return [];
  const { data, error } = await db
    .from("posts")
    .select("*")
    .eq("published", true)
    .order("published_at", { ascending: false })
    .limit(limit);
  if (error) {
    console.error("listPosts", error.message);
    return [];
  }
  return (data ?? []) as Post[];
}

export async function getPost(slug: string): Promise<Post | null> {
  if (!db) return null;
  const { data } = await db.from("posts").select("*").eq("slug", slug).eq("published", true).maybeSingle();
  return (data as Post) ?? null;
}

export function readingMinutes(text: string): number {
  return Math.max(1, Math.round(text.split(/\s+/).filter(Boolean).length / 220));
}
