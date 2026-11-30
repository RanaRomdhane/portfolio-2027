import { getDict, isLocale } from "@/i18n";
import { notFound } from "next/navigation";
import Hero from "@/components/Hero";
import { About, BlogPreview, CaseStudies, Contact, Education, Experience, Footer, MoreProjects, Research, Skills, Workflow } from "@/components/Sections";

// Re-render at most every 10 minutes (blog preview + GitHub stats). Saving a post revalidates instantly.
export const revalidate = 600;

export default async function Home({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDict(locale);
  return (
    <>
      <main>
        <Hero locale={locale} t={t.hero} />
        <Workflow t={t.workflow} />
        <About t={t.about} locale={locale} />
        <Experience t={t.experience} locale={locale} />
        <Research t={t.research} locale={locale} />
        <CaseStudies t={t.work} locale={locale} />
        <MoreProjects t={t.projects} locale={locale} />
        <Skills t={t.skills} locale={locale} />
        <Education t={t.education} locale={locale} />
        <BlogPreview t={t.blog} locale={locale} />
        <Contact t={t.contact} locale={locale} />
      </main>
      <Footer t={t.footer} locale={locale} />
    </>
  );
}
