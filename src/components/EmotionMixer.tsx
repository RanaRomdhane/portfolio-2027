"use client";

import { useState } from "react";
import type { Locale } from "@/i18n";

export const EMOTIONS = [
  { id: "happy", en: "Happy", fr: "Joie", color: "#ffe8a3" },
  { id: "sad", en: "Sad", fr: "Tristesse", color: "#cfe6fb" },
  { id: "fearful", en: "Fearful", fr: "Peur", color: "#cdbdf5" },
  { id: "angry", en: "Angry", fr: "Colère", color: "#f8c6c6" },
  { id: "surprised", en: "Surprised", fr: "Surprise", color: "#cdefe2" },
  { id: "disgusted", en: "Disgusted", fr: "Dégoût", color: "#dfeccb" },
] as const;

const ADV: Record<string, { en: string; fr: string }> = {
  happy: { en: "Happily", fr: "Joyeusement" },
  sad: { en: "Sadly", fr: "Tristement" },
  fearful: { en: "Fearfully", fr: "Craintivement" },
  angry: { en: "Angrily", fr: "Avec colère," },
  surprised: { en: "Surprisingly", fr: "Étonnamment" },
  disgusted: { en: "Disgustedly", fr: "Avec dégoût," },
};
const ADJ: Record<string, { en: string; fr: string }> = {
  happy: { en: "happy", fr: "joyeux" },
  sad: { en: "sad", fr: "triste" },
  fearful: { en: "fearful", fr: "apeuré" },
  angry: { en: "angry", fr: "en colère" },
  surprised: { en: "surprised", fr: "surpris" },
  disgusted: { en: "disgusted", fr: "dégoûté" },
};

/** Bun's face for an emotion, or a soft colour disc with the initial until the image exists. */
function Face({ id, src, size, color, label }: { id: string; src: string | null; size: number; color: string; label: string }) {
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt="" width={size} height={size} className="h-full w-full origin-[50%_52%] scale-[1.4] object-contain" data-emotion={id} />;
  }
  return (
    <span className="grid h-full w-full place-items-center rounded-full font-[family-name:var(--font-display)] font-semibold italic text-ink/60" style={{ background: color, fontSize: size * 0.42 }}>
      {label[0]}
    </span>
  );
}

/** A tiny toy that explains compound expressions: two basic emotions blend into one label. */
export default function EmotionMixer({ locale, title, hint, out, faces, pickLabels }: { locale: Locale; title: string; hint: string; out: string; faces: Record<string, string | null>; pickLabels: [string, string] }) {
  const [a, setA] = useState(0);
  const [b, setB] = useState(4);
  const A = EMOTIONS[a];
  const B = EMOTIONS[b];
  const label = a === b ? A[locale] : `${ADV[A.id][locale]} ${ADJ[B.id][locale]}`;

  return (
    <div className="card relative p-5 sm:p-6">
      <span className="tape butter" />
      <h3 className="text-xl">{title}</h3>
      <p className="mt-1 text-sm text-muted">{hint}</p>
      <div className="mt-4 grid gap-4 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
        {[
          { v: a, set: setA, label: pickLabels[0] },
          { v: b, set: setB, label: pickLabels[1] },
        ].map((s, idx) => (
          <div key={idx} className={idx === 1 ? "sm:col-start-3" : ""}>
            <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label={s.label}>
              {EMOTIONS.map((e, i) => (
                <button
                  key={e.id}
                  type="button"
                  role="radio"
                  aria-checked={s.v === i}
                  aria-label={e[locale]}
                  onClick={() => s.set(i)}
                  title={e[locale]}
                  className={`h-11 w-11 overflow-hidden rounded-full border-2 p-0.5 transition ${s.v === i ? "scale-110 border-ink" : "border-transparent opacity-60 hover:opacity-100"}`}
                  style={{ background: e.color }}
                >
                  <Face id={e.id} src={faces[e.id]} size={40} color={e.color} label={e[locale]} />
                </button>
              ))}
            </div>
          </div>
        ))}
        <span className="hidden text-2xl text-rose sm:col-start-2 sm:row-start-1 sm:block" aria-hidden>
          +
        </span>
      </div>
      <div
        className="mt-5 flex items-center gap-4 rounded-2xl p-4 transition-colors duration-500"
        style={{ background: `linear-gradient(120deg, ${A.color}, ${B.color})` }}
        aria-live="polite"
      >
        <span className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full bg-white/60">
          <span className="absolute inset-0" style={{ clipPath: "inset(0 50% 0 0)" }}>
            <Face id={A.id} src={faces[A.id]} size={64} color={A.color} label={A[locale]} />
          </span>
          <span className="absolute inset-0" style={{ clipPath: "inset(0 0 0 50%)" }}>
            <Face id={B.id} src={faces[B.id]} size={64} color={B.color} label={B[locale]} />
          </span>
          <span className="absolute inset-y-1 left-1/2 w-px bg-white/80" aria-hidden />
        </span>
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-ink/60">{out}</p>
          <p className="font-[family-name:var(--font-display)] text-2xl font-semibold first-letter:uppercase">{label}</p>
        </div>
      </div>
    </div>
  );
}
