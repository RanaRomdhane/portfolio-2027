"use client";

import { motion, useReducedMotion } from "motion/react";
import { useRef } from "react";

export type StickerDef = {
  id: string;
  src: string;
  alt: string;
  /** Position inside the parent, in % */
  x: number;
  y: number;
  rot: number;
  size: number;
};

/** Die-cut stickers scattered over a section. Grab them and move them around; they wobble when dropped. */
export default function Stickers({ items, className = "" }: { items: StickerDef[]; className?: string }) {
  const bounds = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  return (
    <div ref={bounds} className={`pointer-events-none absolute inset-0 ${className}`}>
      {items.map((s, i) => (
        <motion.div
          key={s.id}
          drag
          dragConstraints={bounds}
          dragElastic={0.2}
          dragMomentum
          whileHover={reduce ? undefined : { scale: 1.08, rotate: s.rot + 6 }}
          whileDrag={{ scale: 1.15, rotate: 0, zIndex: 30 }}
          initial={reduce ? false : { scale: 0, rotate: s.rot - 30 }}
          animate={{ scale: 1, rotate: s.rot }}
          transition={{ type: "spring", stiffness: 260, damping: 14, delay: reduce ? 0 : 0.3 + i * 0.08 }}
          className="pointer-events-auto absolute cursor-grab select-none drop-shadow-[0_8px_12px_rgba(59,35,64,.22)] [touch-action:none] active:cursor-grabbing"
          style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.size, height: s.size }}
          data-cursor="drag"
          role="img"
          aria-label={s.alt}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={s.src} alt="" draggable={false} className="pointer-events-none h-full w-full object-contain" />
        </motion.div>
      ))}
    </div>
  );
}
