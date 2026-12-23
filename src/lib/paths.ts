/**
 * URL helpers for the static GitHub Pages build.
 * The site is served from a sub-path (e.g. https://<user>.github.io/portfolio-2027/), so every
 * root-relative asset/link that does not go through next/link or next/image needs `withBase`.
 * NEXT_PUBLIC_* values are inlined by Next.js at build time, so this module is safe on the client.
 */

const rawBase = (process.env.NEXT_PUBLIC_BASE_PATH || "").replace(/\/+$/, "");
export const BASE_PATH = rawBase.startsWith("/") ? rawBase : rawBase ? `/${rawBase}` : "";

/** Adds the deployment base path to a root-relative app/asset path. External URLs are left untouched. */
export function withBase(path: string): string {
  if (!path || !path.startsWith("/") || path.startsWith("//")) return path;
  if (BASE_PATH && (path === BASE_PATH || path.startsWith(`${BASE_PATH}/`))) return path;
  return `${BASE_PATH}${path}`;
}

function withSiteBase(raw: string): string {
  if (!BASE_PATH) return raw;
  try {
    const u = new URL(raw);
    const path = u.pathname.replace(/\/+$/, "");
    if (path === BASE_PATH || path.endsWith(BASE_PATH)) return raw;
  } catch {
    /* fall through */
  }
  return `${raw}${BASE_PATH}`;
}

const rawSite = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, "");
/** Absolute public URL of the site, always including the deployment base path when there is one. */
export const SITE_URL = withSiteBase(rawSite);

/** Absolute URL for a public file or app route (path starts with "/", without the base path). */
export function siteUrl(path = "/"): string {
  const p = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_URL}${p === "/" ? "/" : p}`;
}

const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/+$/, "");
const explicitApi = (process.env.NEXT_PUBLIC_API_BASE_URL || "").replace(/\/+$/, "");

/**
 * Base URL of the serverless API (Supabase Edge Functions).
 * Defaults to <SUPABASE_URL>/functions/v1. Empty string => static-only mode (no server features).
 */
export const API_BASE = explicitApi || (supabaseUrl ? `${supabaseUrl}/functions/v1` : "");

/** Full URL of an Edge Function, or null when no API backend is configured. */
export function apiUrl(fn: string): string | null {
  return API_BASE ? `${API_BASE}/${fn}` : null;
}

/** Headers accepted by Supabase Edge Functions (the anon key is public by design) plus extras. */
export function apiHeaders(extra: Record<string, string> = {}): Record<string, string> {
  const headers: Record<string, string> = { ...extra };
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (anon && API_BASE.endsWith("/functions/v1")) {
    headers.apikey = anon;
    if (!headers.Authorization) headers.Authorization = `Bearer ${anon}`;
  }
  return headers;
}

/** Normalises a pathname from usePathname (base path / trailing slash stripped) to "/en", "/fr/blog", ... */
export function normalizePathname(pathname: string | null | undefined): string {
  let p = pathname || "/";
  try {
    const u = new URL(p, "http://local");
    p = u.pathname;
  } catch {
    /* keep raw */
  }
  if (BASE_PATH && (p === BASE_PATH || p.startsWith(`${BASE_PATH}/`))) p = p.slice(BASE_PATH.length) || "/";
  p = p.replace(/\/+$/, "");
  return p || "/";
}
