"use client";

import { useMemo, useState } from "react";
import type { Locale } from "@/i18n";
import BunnyNote from "./BunnyNote";
import PostCard, { type PostSummary } from "./PostCard";

export default function BlogList({ posts, locale, allLabel, minLabel, empty, filterLabel }: { posts: PostSummary[]; locale: Locale; allLabel: string; minLabel: string; empty: string; filterLabel: string }) {
  const [tag, setTag] = useState<string | null>(null);
  const tags = useMemo(() => [...new Set(posts.flatMap((p) => p.tags || []))].sort(), [posts]);
  const shown = tag ? posts.filter((p) => p.tags?.includes(tag)) : posts;

  if (!posts.length) {
    return (
      <BunnyNote text={empty} className="mt-10" />
    );
  }
  return (
    <>
      {tags.length > 0 && (
        <div className="mt-8 flex flex-wrap gap-2" role="toolbar" aria-label={filterLabel}>
          {[null, ...tags].map((t) => (
            <button
              key={t ?? "all"}
              type="button"
              aria-pressed={tag === t}
              onClick={() => setTag(t)}
              className={`chip !px-4 !py-1.5 ${tag === t ? "!border-ink !bg-ink !text-white" : "hover:!bg-blush"}`}
            >
              {t ? `#${t}` : allLabel}
            </button>
          ))}
        </div>
      )}
      <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((p) => (
          <li key={p.id}>
            <PostCard post={p} locale={locale} minLabel={minLabel} />
          </li>
        ))}
      </ul>
    </>
  );
}
