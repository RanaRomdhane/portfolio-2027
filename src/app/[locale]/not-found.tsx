import Link from "next/link";
import { withBase } from "@/lib/paths";

/** Friendly 404 inside the site layout (nav, Bun and the cursor stay available). */
export default function NotFound() {
  return (
    <main className="section grid min-h-[80dvh] place-items-center !pt-32">
      <div className="container-r max-w-[560px] text-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={withBase("/stickers/bunny-research.webp")} alt="" width={160} height={160} className="mx-auto h-40 w-40 object-contain" />
        <p className="eyebrow mt-4 justify-center">404</p>
        <h1 className="mt-2 text-[clamp(32px,5vw,48px)]">
          This page hopped <em className="text-rose">away</em>.
        </h1>
        <p className="lede mx-auto mt-3">Bun looked everywhere with the magnifying glass. Cette page n&apos;existe pas (ou plus).</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/en" className="btn btn-primary">
            Back home
          </Link>
          <Link href="/fr" className="btn btn-ghost">
            Retour à l&apos;accueil
          </Link>
        </div>
      </div>
    </main>
  );
}
