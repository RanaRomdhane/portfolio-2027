"use client";

import { useEffect, useRef } from "react";

export type CursorAssets = {
  /** Main cursor image (tip at the top-left corner). */
  pointer: string | null;
  /** Shown over links and buttons. */
  hover: string | null;
  /** Sparkle image for the trail. */
  sparkle: string | null;
  /** Label stickers for [data-cursor] values: hi, read, code, view, drag, verify. */
  labels: Record<string, string | null>;
  /** Click point of pointer / hover images, as a fraction of the image (from npm run cursor:prep). */
  tips?: { pointer?: { x: number; y: number }; hover?: { x: number; y: number } };
};

const SIZE = 40; // rendered cursor image size

/**
 * Custom cursor. With images: a cute pointer that swaps on hover, a label sticker that pops in
 * next to it over [data-cursor] elements, and a trail of sparkle images.
 * Without images: a rose dot, a lagging ring with a text label, and drawn sparkles.
 * Turned off on touch devices; the trail is off for reduced motion.
 */
export default function Cursor({ assets }: { assets: CursorAssets }) {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const pic = useRef<HTMLImageElement>(null);
  const sticker = useRef<HTMLImageElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const useImage = !!assets.pointer;

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine) return;
    document.documentElement.classList.add("has-cursor");

    // preload images so swaps never flash
    const sparkleImg = assets.sparkle ? Object.assign(new Image(), { src: assets.sparkle }) : null;
    [assets.hover, ...Object.values(assets.labels)].forEach((src) => src && (new Image().src = src));

    const c = canvas.current;
    const ctx = c?.getContext("2d") ?? null;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      if (!c || !ctx) return;
      c.width = innerWidth * dpr;
      c.height = innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    addEventListener("resize", resize);

    let mx = innerWidth / 2;
    let my = innerHeight / 2;
    let rx = mx;
    let ry = my;
    let hover = false;
    let down = false;
    let visible = false;
    let currentLabel = "";
    let last = { x: mx, y: my };
    const colors = ["#e8668f", "#cdbdf5", "#ffd36e", "#9fdcc4", "#f8a5c2"];
    type P = { x: number; y: number; vx: number; vy: number; life: number; size: number; color: string; rot: number; star: boolean };
    const parts: P[] = [];

    const setVisible = (v: boolean) => {
      visible = v;
      const o = v ? "1" : "0";
      if (dot.current) dot.current.style.opacity = o;
      if (ring.current) ring.current.style.opacity = o;
      if (pic.current) pic.current.style.opacity = o;
      if (!v && sticker.current) sticker.current.dataset.show = "";
    };

    const onMove = (e: PointerEvent) => {
      mx = e.clientX;
      my = e.clientY;
      if (!visible) {
        rx = mx;
        ry = my;
        setVisible(true);
      }
      const dist = Math.hypot(mx - last.x, my - last.y);
      if (!reduce && ctx && dist > 14 && parts.length < 60) {
        last = { x: mx, y: my };
        parts.push({
          x: mx,
          y: my,
          vx: (Math.random() - 0.5) * 0.8,
          vy: Math.random() * 0.6 + 0.2,
          life: 1,
          size: Math.random() * 3 + 2.5,
          color: colors[(Math.random() * colors.length) | 0],
          rot: Math.random() * Math.PI,
          star: Math.random() > 0.5,
        });
      }
      const t = (e.target as Element | null)?.closest?.("a, button, [role=button], [role=radio], [data-cursor], summary, label");
      const text = t?.closest("[data-cursor]")?.getAttribute("data-cursor") || "";
      hover = !!t;
      if (text !== currentLabel) {
        currentLabel = text;
        const key = text.replace(/[^a-z]/gi, "").toLowerCase();
        const src = assets.labels[key];
        if (useImage && sticker.current) {
          if (src) {
            sticker.current.src = src;
            sticker.current.dataset.show = "1";
          } else sticker.current.dataset.show = "";
        }
        if (label.current) label.current.textContent = src && useImage ? "" : text;
        if (ring.current) ring.current.dataset.label = text && !(src && useImage) ? "1" : "";
      }
      if (pic.current && assets.hover) {
        const want = hover ? assets.hover : assets.pointer!;
        if (!pic.current.src.endsWith(want)) pic.current.src = want;
      }
    };
    const onLeave = () => setVisible(false);
    const onDown = () => (down = true);
    const onUp = () => (down = false);
    addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    addEventListener("pointerdown", onDown);
    addEventListener("pointerup", onUp);

    const drawStar = (x: number, y: number, r: number) => {
      if (!ctx) return;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        const rr = i % 2 === 0 ? r : r * 0.4;
        ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
      }
      ctx.closePath();
      ctx.fill();
    };

    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      rx += (mx - rx) * 0.18;
      ry += (my - ry) * 0.18;

      if (useImage) {
        if (pic.current) {
          const s = down ? 0.88 : hover ? 1.12 : 1;
          const tip = (hover && assets.hover ? assets.tips?.hover : assets.tips?.pointer) ?? { x: 0.1, y: 0.08 };
          // keep the image's click point exactly under the real mouse position
          pic.current.style.transformOrigin = `${tip.x * 100}% ${tip.y * 100}%`;
          pic.current.style.transform = `translate3d(${mx - tip.x * SIZE}px, ${my - tip.y * SIZE}px, 0) scale(${s})`;
        }
        if (sticker.current) sticker.current.style.transform = `translate3d(${rx + 18}px, ${ry + 16}px, 0)`;
      } else if (ring.current && dot.current) {
        const hasLabel = ring.current.dataset.label === "1";
        const scale = hasLabel ? 2.3 : hover ? 1.6 : 1;
        dot.current.style.transform = `translate3d(${mx}px, ${my}px, 0) translate(-50%, -50%) scale(${down ? 0.6 : hover ? 0.4 : 1})`;
        ring.current.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%) scale(${down ? scale * 0.85 : scale})`;
      }

      if (!ctx) return;
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.x += p.vx;
        p.y += p.vy;
        p.rot += 0.04;
        p.life -= 0.025;
        if (p.life <= 0) {
          parts.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = p.life;
        if (sparkleImg?.complete && sparkleImg.naturalWidth) {
          const sz = p.size * 4;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.drawImage(sparkleImg, -sz / 2, -sz / 2, sz, sz);
          ctx.restore();
        } else {
          ctx.fillStyle = p.color;
          if (p.star) drawStar(p.x, p.y, p.size * 1.4);
          else {
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * 0.6, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      ctx.globalAlpha = 1;
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("resize", resize);
      removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      removeEventListener("pointerdown", onDown);
      removeEventListener("pointerup", onUp);
      document.documentElement.classList.remove("has-cursor");
    };
  }, [assets, useImage]);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[9999]">
      <canvas ref={canvas} className="absolute inset-0 h-full w-full" />
      {useImage ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            ref={sticker}
            alt=""
            src={undefined}
            className="absolute left-0 top-0 h-auto w-[72px] origin-top-left scale-50 opacity-0 drop-shadow-[0_6px_10px_rgba(59,35,64,.2)] transition-[opacity,scale] duration-200 ease-out data-[show='1']:scale-100 data-[show='1']:opacity-100"
            style={{ willChange: "transform" }}
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            ref={pic}
            src={assets.pointer!}
            alt=""
            width={SIZE}
            height={SIZE}
            className="absolute left-0 top-0 opacity-0 drop-shadow-[0_3px_4px_rgba(59,35,64,.25)] transition-opacity duration-200"
            style={{ width: SIZE, height: SIZE, willChange: "transform" }}
          />
        </>
      ) : (
        <>
          <div
            ref={ring}
            className="absolute left-0 top-0 grid h-9 w-9 place-items-center rounded-full border-2 border-rose/70 opacity-0 transition-[opacity,background-color] duration-200 data-[label='1']:bg-rose/90"
            style={{ willChange: "transform" }}
          >
            <span ref={label} className="font-[family-name:var(--font-hand)] text-[11px] leading-none text-white" />
          </div>
          <div ref={dot} className="absolute left-0 top-0 h-2.5 w-2.5 rounded-full bg-rose opacity-0 transition-opacity duration-200" style={{ willChange: "transform" }} />
        </>
      )}
    </div>
  );
}
