import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDict, isLocale } from "@/i18n";
import { siteUrl } from "@/lib/paths";
import { listPosts } from "@/lib/posts";
import BlogList from "@/components/BlogList";
import { Footer } from "@/components/Sections";

export async function generateMetadata({ params }: PageProps<"/[locale]/blog">): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: "Blog",
    alternates: {
      canonical: siteUrl(`/${locale}/blog/`),
      languages: { en: siteUrl("/en/blog/"), fr: siteUrl("/fr/blog/") },
    },
  };
}

export default async function BlogIndex({ params }: PageProps<"/[locale]/blog">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDict(locale);
  const posts = await listPosts(100);
  return (
    <>
      <main className="section !pt-32">
        <div className="container-r">
          <p className="eyebrow">
            <span className="num">~</span> {t.blog.eyebrow}
          </p>
          <h1 className="h-section" dangerouslySetInnerHTML={{ __html: t.blog.title }} />
          <BlogList posts={posts} locale={locale} allLabel={t.blog.allTags} minLabel={t.blog.min} empty={t.blog.empty} filterLabel={t.blog.filter} />
        </div>
      </main>
      <Footer t={t.footer} locale={locale} />
    </>
  );
}
