import heroManifest from "@/generated/hero.json";
import type { Dict, Locale } from "@/i18n";
import { pick } from "@/i18n";
import { profile } from "@/content/profile";
import { assetOrNull } from "@/lib/assets";
import { withBase } from "@/lib/paths";
import CursorHero, { type SpriteManifest } from "./CursorHero";
import Stickers, { type StickerDef } from "./Stickers";
import HeroActions from "./HeroActions";

const STICKERS: Omit<StickerDef, "src">[] = [
  { id: "carrot", alt: "Carrot sticker", x: 4, y: 12, rot: -12, size: 74 },
  { id: "heart-nn", alt: "Heart sticker", x: 86, y: 8, rot: 10, size: 66 },
  { id: "star-wand", alt: "Star sticker", x: 90, y: 62, rot: 14, size: 60 },
  { id: "mug", alt: "Coffee sticker", x: 2, y: 74, rot: -8, size: 62 },
  { id: "lora-badge", alt: "LoRA rainbow sticker", x: 46, y: 88, rot: 6, size: 58 },
];

export default function Hero({ locale, t }: { locale: Locale; t: Dict["hero"] }) {
  const stickers: StickerDef[] = STICKERS.flatMap((s) => {
    const src = assetOrNull(`/stickers/${s.id}.webp`);
    return src ? [{ ...s, src }] : [];
  });
  return (
    <section id="top" className="relative overflow-hidden pb-16 pt-28 sm:pt-32">
      <div className="container-r relative grid items-center gap-12 lg:grid-cols-[1.05fr_1fr]">
        <div className="relative z-10">
          <p className="hand text-2xl">{t.hello}</p>
          <h1 className="mt-1 text-[clamp(52px,8vw,104px)] leading-[0.95] tracking-[-0.035em]">
            Rana <br />
            <em className="font-medium text-rose">Romdhane</em>
          </h1>
          <p className="mt-5 inline-flex items-center gap-2.5 rounded-full border border-line bg-white px-4 py-1.5 text-[15px] font-bold">
            <span aria-hidden className="h-2 w-2 rounded-full bg-rose" /> {t.role}
          </p>
          <p className="lede mt-5 text-[clamp(17px,1.5vw,20px)]">{t.pitch}</p>
          <HeroActions locale={locale} cv={withBase(pick(profile.cv, locale))} t={t} />
          <p className="mt-6 flex items-center gap-2.5 text-sm font-semibold text-muted">
            <span className="dot-live" aria-hidden /> {t.available}
          </p>
        </div>
        <div className="relative min-h-[380px] lg:min-h-[520px]">
          <Stickers items={stickers} className="z-20" />
          <div className="relative z-10 pt-6">
            <CursorHero manifest={heroManifest as SpriteManifest | null} hint={t.hint} hintTouch={t.hintTouch} alt={t.bunAlt} />
          </div>
        </div>
      </div>
    </section>
  );
}
