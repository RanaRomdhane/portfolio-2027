import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import Script from "next/script";
import "../globals.css";
import { fontVars } from "../fonts";
import { getDict, isLocale, locales, pick } from "@/i18n";
import { tour } from "@/content/tour";
import cursorTips from "@/generated/cursor.json";
import { assetOrNull } from "@/lib/assets";
import { siteUrl } from "@/lib/paths";
import Cursor from "@/components/Cursor";
import Guide from "@/components/guide/Guide";
import Intro, { type IntroSticker } from "@/components/Intro";
import Nav from "@/components/Nav";
import RevealObserver from "@/components/RevealObserver";
import VisitPing from "@/components/VisitPing";

// Stickers that fly in around the logo on the opening screen (x/y = landing spot in % of the logo box).
const INTRO_STICKERS: IntroSticker[] = [
  { src: "/stickers/bunny-waving.webp", x: 96, y: 8, size: 120, rot: 8, fromX: 40, fromY: -40 },
  { src: "/stickers/carrot.webp", x: 2, y: 18, size: 78, rot: -16, fromX: -40, fromY: -30 },
  { src: "/stickers/heart-nn.webp", x: 6, y: 92, size: 70, rot: 10, fromX: -40, fromY: 40 },
  { src: "/stickers/star-wand.webp", x: 92, y: 96, size: 68, rot: 14, fromX: 40, fromY: 40 },
  { src: "/stickers/lora-badge.webp", x: 50, y: -10, size: 62, rot: -6, fromX: 0, fromY: -50 },
];

// Hover labels shown next to the cursor (keys match the data-cursor attributes used on the page).
const CURSOR_LABELS = ["hi", "read", "code", "view", "drag", "verify"];

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export const viewport: Viewport = { themeColor: "#fff7fa" };

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  const fr = locale === "fr";
  const title = fr ? "Rana Romdhane · Ingénieure IA / ML" : "Rana Romdhane · AI/ML Engineer";
  const description = fr
    ? "Portfolio de Rana Romdhane, ingénieure IA/ML : recherche en modèles vision-langage, assistants RAG, plateformes ML de bout en bout."
    : "Portfolio of Rana Romdhane, AI/ML engineer: vision-language model research, RAG assistants and end-to-end ML platforms.";
  const hasOg = !!assetOrNull("/og.jpg");
  return {
    metadataBase: new URL(siteUrl("/")),
    title: { default: title, template: "%s · Rana Romdhane" },
    description,
    alternates: {
      canonical: siteUrl(`/${locale}/`),
      languages: { en: siteUrl("/en/"), fr: siteUrl("/fr/") },
    },
    openGraph: {
      title,
      description,
      type: "website",
      locale: fr ? "fr_FR" : "en_US",
      siteName: "Rana Romdhane",
      url: siteUrl(`/${locale}/`),
      // Relative on purpose: metadataBase already carries the deployment base path.
      images: hasOg ? ["/og.jpg"] : undefined,
    },
    twitter: { card: "summary_large_image", title, description, images: hasOg ? ["/og.jpg"] : undefined },
  };
}

export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDict(locale);
  const stops = tour.map((s, i) => ({
    section: s.section,
    text: pick(s.text, locale),
    audio: assetOrNull(`/audio/tour/${locale}/${String(i + 1).padStart(2, "0")}.mp3`),
  }));

  return (
    <html lang={locale} className={fontVars} suppressHydrationWarning>
      <head>
        {/* Hide the intro instantly for returning visitors (before first paint). */}
        <Script id="intro-seen" strategy="beforeInteractive">
          {`try{if(localStorage.getItem('intro_seen'))document.documentElement.classList.add('intro-seen')}catch(e){}`}
        </Script>
        <style>{`html.intro-seen .intro{display:none}`}</style>
      </head>
      <body>
        <a href="#main" className="skip-link">
          {t.skip}
        </a>
        <Intro
          role={t.hero.role}
          skip={locale === "fr" ? "Passer" : "Skip"}
          logo={assetOrNull("/brand/logo-name.webp")}
          stickers={INTRO_STICKERS.flatMap((s) => {
            const src = assetOrNull(s.src);
            return src ? [{ ...s, src }] : [];
          })}
        />
        <Nav locale={locale} t={t.nav} />
        <div id="main">{children}</div>
        <Guide
          locale={locale}
          t={t.guide}
          stops={stops}
          idleVideo={assetOrNull("/guide/idle.mp4")}
          talkVideo={assetOrNull("/guide/talking.mp4")}
        />
        <Cursor
          assets={{
            pointer: assetOrNull("/cursor/pointer.webp"),
            hover: assetOrNull("/cursor/hover.webp"),
            sparkle: assetOrNull("/cursor/sparkle.webp"),
            labels: Object.fromEntries(CURSOR_LABELS.map((k) => [k, assetOrNull(`/cursor/label-${k}.webp`)])),
            tips: cursorTips,
          }}
        />
        <RevealObserver />
        <VisitPing />
      </body>
    </html>
  );
}
