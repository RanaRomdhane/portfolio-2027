"use client";

import { useEffect, useState } from "react";

export type IntroSticker = { src: string; x: number; y: number; size: number; rot: number; fromX: number; fromY: number };

/**
 * First-visit splash: the "Rana Romdhane" logo pops in, the stickers fly in and land around it,
 * a few sparkles burst, then everything fades into the hero.
 * An inline script in the layout hides it instantly for returning visitors (no flash).
 * Without /brand/logo-name.webp yet, the name is hand-drawn instead.
 */
export default function Intro({ role, skip, logo, stickers }: { role: string; skip: string; logo: string | null; stickers: IntroSticker[] }) {
  const [phase, setPhase] = useState<"play" | "out" | "gone">("play");

  useEffect(() => {
    const seen = document.documentElement.classList.contains("intro-seen");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (seen || reduce) {
      setPhase("gone");
      try {
        localStorage.setItem("intro_seen", "1");
      } catch {}
      return;
    }
    document.body.style.overflow = "hidden";
    const t1 = setTimeout(() => setPhase("out"), 2900);
    const t2 = setTimeout(() => finish(), 3450);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      document.body.style.overflow = "";
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function finish() {
    setPhase("gone");
    document.body.style.overflow = "";
    try {
      localStorage.setItem("intro_seen", "1");
    } catch {}
    window.dispatchEvent(new Event("intro:done"));
  }

  if (phase === "gone") return null;

  return (
    <div
      className="intro fixed inset-0 z-[200] grid place-items-center overflow-hidden bg-bg transition-opacity duration-500"
      style={{ opacity: phase === "out" ? 0 : 1 }}
      aria-hidden
    >
      <div className="intro-glow pointer-events-none absolute h-[70vmin] w-[70vmin] rounded-full bg-blush blur-3xl" />
      <div className="relative w-[min(82vw,620px)]">
        {logo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={logo} alt="" className="intro-logo relative z-10 block w-full drop-shadow-[0_18px_30px_rgba(232,102,143,.25)]" />
        ) : (
          <svg viewBox="0 0 620 300" className="intro-logo relative z-10 w-full overflow-visible">
            <text x="50%" y="44%" textAnchor="middle" className="intro-word" style={{ fontFamily: "var(--font-caveat)", fontSize: 150, fontWeight: 700 }}>
              Rana
            </text>
            <text x="50%" y="88%" textAnchor="middle" className="intro-word intro-word-2" style={{ fontFamily: "var(--font-caveat)", fontSize: 118, fontWeight: 700 }}>
              Romdhane
            </text>
          </svg>
        )}

        {stickers.map((s, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={s.src}
            src={s.src}
            alt=""
            className="intro-sticker absolute z-20 drop-shadow-[0_10px_14px_rgba(59,35,64,.22)]"
            style={
              {
                left: `${s.x}%`,
                top: `${s.y}%`,
                width: s.size,
                height: s.size,
                marginLeft: -s.size / 2,
                marginTop: -s.size / 2,
                "--r": `${s.rot}deg`,
                "--fx": `${s.fromX}vw`,
                "--fy": `${s.fromY}vh`,
                animationDelay: `${0.55 + i * 0.09}s`,
              } as React.CSSProperties
            }
          />
        ))}

        {Array.from({ length: 12 }).map((_, i) => (
          <span
            key={i}
            className="intro-spark absolute z-30 text-xl"
            style={
              {
                left: `${(50 + Math.cos((i / 12) * Math.PI * 2) * 52).toFixed(2)}%`,
                top: `${(50 + Math.sin((i / 12) * Math.PI * 2) * 62).toFixed(2)}%`,
                animationDelay: `${1.45 + i * 0.03}s`,
              } as React.CSSProperties
            }
          >
            {i % 2 === 0 ? "✦" : "✧"}
          </span>
        ))}
      </div>
      <p className="intro-role absolute bottom-[18vh] font-[family-name:var(--font-display)] text-lg italic text-muted">{role}</p>
      <button onClick={finish} className="absolute bottom-8 right-8 rounded-full border border-line bg-white px-4 py-1.5 text-sm font-semibold text-muted">
        {skip}
      </button>
      <style>{`
        .intro-glow{opacity:0;animation:introGlow 1.2s ease-out .1s forwards}
        @keyframes introGlow{to{opacity:.7}}
        .intro-logo{opacity:0;transform:scale(.6) translateY(20px);filter:blur(8px);animation:introLogo .9s cubic-bezier(.34,1.56,.64,1) .15s forwards}
        @keyframes introLogo{to{opacity:1;transform:none;filter:none}}
        .intro-word{fill:transparent;stroke:var(--rose);stroke-width:3;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:1100;stroke-dashoffset:1100;
          animation:introDraw 1.2s cubic-bezier(.65,0,.35,1) .2s forwards, introFill .45s ease 1.2s forwards}
        .intro-word-2{animation-delay:.45s,1.35s}
        @keyframes introDraw{to{stroke-dashoffset:0}}
        @keyframes introFill{to{fill:var(--ink);stroke:var(--ink)}}
        .intro-sticker{opacity:0;transform:translate(var(--fx),var(--fy)) rotate(calc(var(--r) - 120deg)) scale(.4);
          animation:introFly .8s cubic-bezier(.34,1.4,.64,1) forwards}
        @keyframes introFly{60%{opacity:1}to{opacity:1;transform:rotate(var(--r)) scale(1)}}
        .intro-spark{color:var(--rose);opacity:0;animation:introSpark .9s ease-out forwards}
        .intro-spark:nth-child(3n){color:#b9a3f0}.intro-spark:nth-child(3n+1){color:#f5c451}
        @keyframes introSpark{0%{opacity:0;transform:scale(0)}30%{opacity:1;transform:scale(1.2)}100%{opacity:0;transform:scale(.6) translateY(-14px)}}
        .intro-role{opacity:0;animation:introFade .5s ease 1.7s forwards}
        @keyframes introFade{to{opacity:1}}
      `}</style>
    </div>
  );
}
