import type { Metadata } from "next";
import { fontVars } from "./fonts";
import { withBase } from "@/lib/paths";
import "./globals.css";

export const metadata: Metadata = {
  title: "404 · Rana Romdhane",
  description: "This page does not exist. Cette page n'existe pas.",
};

/** Static 404.html for GitHub Pages (unmatched routes outside /en and /fr). */
export default function GlobalNotFound() {
  return (
    <html lang="en" className={fontVars}>
      <body>
        <main className="section grid min-h-dvh place-items-center">
          <div className="container-r max-w-[620px] text-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={withBase("/stickers/bunny-research.webp")} alt="" width={160} height={160} className="mx-auto h-40 w-40 object-contain" />
            <p className="eyebrow mt-4 justify-center">404</p>
            <h1 className="mt-2 text-[clamp(32px,5vw,48px)]">
              This page hopped <em className="text-rose">away</em>.
            </h1>
            <p className="lede mx-auto mt-3">
              Bun looked everywhere with the magnifying glass. Cette page n&apos;existe pas (ou plus).
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <a href={withBase("/en/")} className="btn btn-primary">
                English home
              </a>
              <a href={withBase("/fr/")} className="btn btn-ghost">
                Accueil en français
              </a>
            </div>
          </div>
        </main>
      </body>
    </html>
  );
}
