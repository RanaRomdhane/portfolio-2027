import Link from "next/link";
import type { Locale } from "@/i18n";
import { withBase } from "@/lib/paths";

export type PostSummary = {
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
  published_at: string | null;
};

export const minutes = (text: string) => Math.max(1, Math.round(text.split(/\s+/).filter(Boolean).length / 220));

export const localized = (p: PostSummary, locale: Locale) => ({
  title: (locale === "fr" ? p.title_fr : p.title_en) || p.title_en || p.title_fr,
  excerpt: (locale === "fr" ? p.excerpt_fr : p.excerpt_en) || p.excerpt_en || p.excerpt_fr,
  body: (locale === "fr" ? p.body_fr : p.body_en) || p.body_en || p.body_fr,
});

export default function PostCard({ post: p, locale, minLabel }: { post: PostSummary; locale: Locale; minLabel: string }) {
  const { title, excerpt, body } = localized(p, locale);
  const date = p.published_at ? new Intl.DateTimeFormat(locale === "fr" ? "fr-FR" : "en-US", { dateStyle: "medium" }).format(new Date(p.published_at)) : "";
  return (
    <Link href={`/${locale}/blog/${p.slug}`} className="card lift group flex h-full flex-col overflow-hidden no-underline" data-cursor="read">
      <div className="relative aspect-[16/9] overflow-hidden bg-blush">
        {p.cover_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={p.cover_url} alt="" loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={withBase("/blog/default-cover.webp")} alt="" loading="lazy" className="h-full w-full object-cover" />
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-semibold text-muted">
          {date} · {minutes(body)} {minLabel}
        </p>
        <h3 className="mt-1 text-xl leading-snug">{title}</h3>
        {excerpt && <p className="mt-2 line-clamp-3 text-[15px] text-muted">{excerpt}</p>}
        {p.tags?.length > 0 && (
          <div className="mt-auto flex flex-wrap gap-1.5 pt-4">
            {p.tags.slice(0, 3).map((tag) => (
              <span key={tag} className="chip rose !text-xs">
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </Link>
  );
}
