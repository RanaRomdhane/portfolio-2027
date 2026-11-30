import "server-only";

export type RepoInfo = { stars: number; language: string | null; updated: string; url: string; homepage: string | null };

/** Live repo stats from GitHub, cached for a day. Returns an empty map if GitHub is unreachable. */
export async function getRepos(owner = "RanaRomdhane"): Promise<Record<string, RepoInfo>> {
  const headers: Record<string, string> = { Accept: "application/vnd.github+json" };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  try {
    const res = await fetch(`https://api.github.com/users/${owner}/repos?per_page=100&sort=updated`, {
      headers,
      next: { revalidate: 86400 },
    });
    if (!res.ok) return {};
    const list = (await res.json()) as {
      full_name: string;
      stargazers_count: number;
      language: string | null;
      pushed_at: string;
      html_url: string;
      homepage: string | null;
    }[];
    const out: Record<string, RepoInfo> = {};
    for (const r of list) {
      out[r.full_name.toLowerCase()] = {
        stars: r.stargazers_count,
        language: r.language,
        updated: r.pushed_at,
        url: r.html_url,
        homepage: r.homepage || null,
      };
    }
    return out;
  } catch {
    return {};
  }
}
