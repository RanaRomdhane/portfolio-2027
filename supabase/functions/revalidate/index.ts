import { json, preflight } from "../_shared/http.ts";
import { env } from "../_shared/server.ts";

/**
 * Called by the admin editor after saving a post.
 * Checks that the caller is the admin (Supabase user token), then asks GitHub Actions
 * to rebuild and republish the static site (repository_dispatch: blog-updated).
 */
Deno.serve(async (req) => {
  const pre = preflight(req);
  if (pre) return pre;
  if (req.method !== "POST") return json({ ok: false }, { status: 405 });

  const token = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "").trim();
  const url = (env("SUPABASE_URL") || env("NEXT_PUBLIC_SUPABASE_URL")).replace(/\/+$/, "");
  const anon = env("SUPABASE_ANON_KEY") || env("NEXT_PUBLIC_SUPABASE_ANON_KEY");
  const admin = env("ADMIN_EMAIL").toLowerCase();
  if (!token || !url || !anon || !admin) return json({ ok: false, error: "not_configured" }, { status: 401 });

  try {
    const res = await fetch(`${url}/auth/v1/user`, {
      headers: { apikey: anon, Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return json({ ok: false, error: "unauthorized" }, { status: 401 });
    const user = (await res.json()) as { email?: string };
    if ((user.email || "").toLowerCase() !== admin) return json({ ok: false, error: "forbidden" }, { status: 403 });
  } catch {
    return json({ ok: false, error: "auth_unreachable" }, { status: 502 });
  }

  const ghToken = env("GITHUB_DISPATCH_TOKEN") || env("GITHUB_TOKEN");
  const repo = env("GITHUB_REPO") || "RanaRomdhane/portfolio-2027";
  if (!ghToken) return json({ ok: false, error: "dispatch_not_configured" }, { status: 503 });

  try {
    const res = await fetch(`https://api.github.com/repos/${repo}/dispatches`, {
      method: "POST",
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${ghToken}`,
        "X-GitHub-Api-Version": "2022-11-28",
        "Content-Type": "application/json",
        "User-Agent": "portfolio-2027-revalidate",
      },
      body: JSON.stringify({ event_type: "blog-updated" }),
    });
    if (!res.ok) return json({ ok: false, error: "dispatch_failed" }, { status: 502 });
  } catch {
    return json({ ok: false, error: "dispatch_failed" }, { status: 502 });
  }
  return json({ ok: true });
});
