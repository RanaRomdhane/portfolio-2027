"use client";

import { useEffect, useRef, useState } from "react";
import { withBase } from "@/lib/paths";
import BunnySvg from "./BunnySvg";

export type SpriteManifest = {
  src: string;
  frameWidth: number;
  frameHeight: number;
  /** Frames used for tracking: 0 = looking far left, track-1 = far right. */
  track: number;
  /** Index of the frame looking straight at the camera. */
  idle: number;
  /** Extra frames after the tracking range, played as an idle blink. */
  blink: number[];
  /** Frames keep their video background: shown inside a polaroid card of this colour. */
  opaque?: boolean;
  bg?: string;
};

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/**
 * The cursor-tracking hero. The bunny lives in one horizontal WebP sprite strip.
 * Cursor X picks a target frame (eased with a 1.6 power curve), a critically damped spring
 * chases it, and the two nearest frames are cross-faded so the motion never steps.
 * Without a sprite yet, a vector bunny follows the cursor with its eyes and head.
 */
export default function CursorHero({ manifest, hint, hintTouch, alt }: { manifest: SpriteManifest | null; hint: string; hintTouch: string; alt: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const [touch, setTouch] = useState(false);
  const [look, setLook] = useState({ x: 0, y: 0 });
  const [blink, setBlink] = useState(false);

  useEffect(() => {
    setTouch(!window.matchMedia("(hover: hover) and (pointer: fine)").matches);
  }, []);

  // ---------- vector fallback ----------
  useEffect(() => {
    if (manifest) return;
    let raf = 0;
    let tx = 0,
      ty = 0,
      x = 0,
      y = 0;
    const onMove = (e: PointerEvent) => {
      const r = wrap.current?.getBoundingClientRect();
      if (!r) return;
      tx = clamp((e.clientX - (r.left + r.width / 2)) / (innerWidth / 2), -1, 1);
      ty = clamp((e.clientY - (r.top + r.height / 3)) / (innerHeight / 2), -1, 1);
    };
    const loop = () => {
      x += (tx - x) * 0.12;
      y += (ty - y) * 0.12;
      setLook({ x, y });
      raf = requestAnimationFrame(loop);
    };
    addEventListener("pointermove", onMove, { passive: true });
    raf = requestAnimationFrame(loop);
    const blinker = setInterval(() => {
      setBlink(true);
      setTimeout(() => setBlink(false), 140);
    }, 3800);
    return () => {
      cancelAnimationFrame(raf);
      clearInterval(blinker);
      removeEventListener("pointermove", onMove);
    };
  }, [manifest]);

  // ---------- sprite renderer ----------
  useEffect(() => {
    if (!manifest) return;
    const img = new Image();
    img.decoding = "async";
    img.src = withBase(manifest.src);
    const c = canvas.current!;
    const ctx = c.getContext("2d")!;
    const { frameWidth: fw, frameHeight: fh, track, idle, blink: blinkFrames } = manifest;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let pos = idle;
    let vel = 0;
    let target = idle;
    let inside = false;
    let raf = 0;
    let last = performance.now();
    let blinkUntil = 0;
    let blinkIdx = 0;
    let nextBlink = performance.now() + 3500;
    let tapTimer: ReturnType<typeof setTimeout> | undefined;
    let visible = true;
    let cancelled = false;

    const sizeCanvas = () => {
      const r = c.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      c.width = Math.round(r.width * dpr);
      c.height = Math.round(r.height * dpr);
    };

    const toTarget = (nx: number) => {
      const n = clamp(nx / 0.82, -1, 1);
      const eased = Math.sign(n) * Math.pow(Math.abs(n), 1.6);
      return eased < 0 ? idle + eased * idle : idle + eased * (track - 1 - idle);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      inside = true;
      target = toTarget((e.clientX / innerWidth) * 2 - 1);
    };
    const onLeave = () => {
      inside = false;
      target = idle;
    };
    const onTap = (e: PointerEvent) => {
      if (e.pointerType === "mouse") return;
      const r = c.getBoundingClientRect();
      inside = true;
      target = e.clientX < r.left + r.width / 2 ? 0 : track - 1;
      clearTimeout(tapTimer);
      tapTimer = setTimeout(() => {
        inside = false;
        target = idle;
      }, 1400);
    };

    const draw = (now: number) => {
      const r = c.getBoundingClientRect();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, c.width, c.height);
      // fit the frame inside the canvas (contain)
      const scale = Math.min(c.width / fw, c.height / fh);
      const dw = fw * scale;
      const dh = fh * scale;
      const dx = (c.width - dw) / 2;
      const dy = c.height - dh;
      void r;
      if (now < blinkUntil && blinkFrames.length) {
        ctx.globalAlpha = 1;
        ctx.drawImage(img, blinkFrames[blinkIdx] * fw, 0, fw, fh, dx, dy, dw, dh);
        return;
      }
      const p = clamp(pos, 0, track - 1);
      const a = Math.floor(p);
      const b = Math.min(a + 1, track - 1);
      const f = p - a;
      ctx.globalAlpha = 1;
      ctx.drawImage(img, a * fw, 0, fw, fh, dx, dy, dw, dh);
      if (f > 0.01 && b !== a) {
        ctx.globalAlpha = f;
        ctx.drawImage(img, b * fw, 0, fw, fh, dx, dy, dw, dh);
      }
      ctx.globalAlpha = 1;
    };

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (visible) {
        if (reduce) {
          pos = target;
        } else {
          const k = inside ? 170 : 55;
          const cdamp = 2 * Math.sqrt(k);
          const acc = -k * (pos - target) - cdamp * vel;
          vel += acc * dt;
          pos += vel * dt;
        }
        // idle blink when settled near the camera-facing frame
        if (blinkFrames.length && now > nextBlink && Math.abs(pos - idle) < 0.6 && Math.abs(vel) < 0.5) {
          blinkUntil = now + 130;
          blinkIdx = (blinkIdx + 1) % blinkFrames.length;
          nextBlink = now + 3000 + Math.random() * 3000;
        }
        draw(now);
      }
      if (!cancelled) raf = requestAnimationFrame(loop);
    };

    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(c);

    img.onload = () => {
      if (cancelled) return;
      sizeCanvas();
      setReady(true);
      last = performance.now();
      raf = requestAnimationFrame(loop);
    };
    addEventListener("resize", sizeCanvas);
    addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    c.addEventListener("pointerdown", onTap);

    return () => {
      cancelled = true;
      img.onload = null;
      cancelAnimationFrame(raf);
      clearTimeout(tapTimer);
      io.disconnect();
      removeEventListener("resize", sizeCanvas);
      removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      c.removeEventListener("pointerdown", onTap);
    };
  }, [manifest]);

  const aspect = manifest ? `${manifest.frameWidth} / ${manifest.frameHeight}` : "200 / 230";

  return (
    <div ref={wrap} className="relative mx-auto w-full max-w-[440px]">
      {manifest?.opaque ? (
        <figure className="relative m-0 rotate-[1.5deg] rounded-[22px] border border-line bg-white p-3 pb-12 shadow-[var(--shadow-hard),0_30px_60px_-30px_rgba(59,35,64,.35)] transition-transform duration-500 hover:rotate-0">
          <span className="tape" />
          <span className="tape butter !left-auto !right-[-18px] !top-6 rotate-[38deg]" />
          <div className="overflow-hidden rounded-[14px]" style={{ background: manifest.bg }}>
            <canvas
              ref={canvas}
              className={`block w-full transition-opacity duration-500 ${ready ? "opacity-100" : "opacity-0"}`}
              style={{ aspectRatio: aspect }}
              role="img"
              aria-label={alt}
              data-cursor="hi!"
            />
          </div>
          <figcaption className="hand absolute inset-x-0 bottom-3 text-center text-xl">
            {touch ? hintTouch : hint}
          </figcaption>
        </figure>
      ) : (
        <>
          <div className="absolute inset-x-6 bottom-0 top-10 -z-10 rounded-[48%_52%_46%_54%/55%_45%_55%_45%] bg-blush/70 blur-[2px]" />
          <div className="absolute inset-x-14 bottom-2 -z-10 h-6 rounded-full bg-ink/10 blur-md" />
          {manifest ? (
            <canvas
              ref={canvas}
              className={`block w-full transition-opacity duration-500 ${ready ? "opacity-100" : "opacity-0"}`}
              style={{ aspectRatio: aspect }}
              role="img"
              aria-label={alt}
              data-cursor="hi!"
            />
          ) : (
            <div style={{ aspectRatio: aspect }} className="px-8 pt-4">
              <BunnySvg look={look} tilt={look.x * 6} blink={blink} className="h-full w-full drop-shadow-[0_14px_20px_rgba(232,102,143,.25)]" />
            </div>
          )}
          <p className="hand pointer-events-none absolute -bottom-9 left-1/2 w-max -translate-x-1/2 rotate-[-2deg] text-lg">
            ↑ {touch ? hintTouch : hint}
          </p>
        </>
      )}
    </div>
  );
}
