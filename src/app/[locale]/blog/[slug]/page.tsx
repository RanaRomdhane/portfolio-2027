import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { getDict, isLocale, locales } from "@/i18n";
import { siteUrl } from "@/lib/paths";
import { getPost, listPosts } from "@/lib/posts";
import { localized, minutes } from "@/components/PostCard";
import { Footer } from "@/components/Sections";

/** Published posts are prerendered for both locales at build time (static export). */
export async function generateStaticParams() {
  const posts = await listPosts(500);
  return locales.flatMap((locale) => posts.map((post) => ({ locale, slug: post.slug })));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/blog/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  const post = await getPost(slug);
  if (!post || !isLocale(locale)) return { title: "Blog" };
  const { title, excerpt } = localized(post, locale);
  return {
    title,
    description: excerpt,
    alternates: {
      canonical: siteUrl(`/${locale}/blog/${slug}/`),
      languages: { en: siteUrl(`/en/blog/${slug}/`), fr: siteUrl(`/fr/blog/${slug}/`) },
    },
    openGraph: { title, description: excerpt, type: "article", images: post.cover_url ? [post.cover_url] : undefined },
  };
}

export default async function BlogPost({ params }: PageProps<"/[locale]/blog/[slug]">) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const post = await getPost(slug);
  if (!post) notFound();
  const t = getDict(locale);
  const { title, body } = localized(post, locale);
  const fallback = locale === "fr" ? !post.body_fr && !!post.body_en : !post.body_en && !!post.body_fr;
  const date = post.published_at
    ? new Intl.DateTimeFormat(locale === "fr" ? "fr-FR" : "en-US", { dateStyle: "long" }).format(new Date(post.published_at))
    : "";

  return (
    <>
      <main className="section !pt-32">
        <article className="container-r max-w-[760px]">
          <Link href={`/${locale}/blog`} className="link-u text-sm">
            ← {t.blog.back}
          </Link>
          <p className="mt-6 text-sm font-semibold text-muted">
            {date} · {minutes(body)} {t.blog.min}
          </p>
          <h1 className="mt-2 text-[clamp(34px,5vw,56px)]">{title}</h1>
          {post.tags?.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {post.tags.map((tag) => (
                <span key={tag} className="chip rose !text-xs">
                  #{tag}
                </span>
              ))}
            </div>
          )}
          {post.cover_url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={post.cover_url} alt="" className="mt-8 w-full rounded-3xl border border-line" />
          )}
          {fallback && (
            <p className="mt-6 rounded-2xl bg-butter/60 px-4 py-3 text-sm font-semibold">
              {locale === "fr" ? t.blog.onlyIn : "This post is only available in French."}
            </p>
          )}
          <div className="prose-r mt-8">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{body}</ReactMarkdown>
          </div>
        </article>
      </main>
      <Footer t={t.footer} locale={locale} />
    </>
  );
}
