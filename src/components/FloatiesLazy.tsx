"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

const Floaties3D = dynamic(() => import("./Floaties3D"), { ssr: false });

/**
 * Loads the 3D scene only when the section is near the viewport, on capable devices,
 * and only if the visitor hasn't asked for reduced motion. Otherwise nothing is loaded.
 */
export default function FloatiesLazy({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [load, setLoad] = useState(false);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
    const weak = (nav.deviceMemory ?? 8) < 4 || (navigator.hardwareConcurrency ?? 8) < 4 || nav.connection?.saveData;
    if (reduce || weak) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) setLoad(true);
        setActive(e.isIntersecting);
      },
      { rootMargin: "200px" },
    );
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className={`pointer-events-none ${className}`} aria-hidden>
      {load && <Floaties3D active={active} />}
    </div>
  );
}
