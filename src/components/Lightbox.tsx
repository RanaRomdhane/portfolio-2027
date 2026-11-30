"use client";

import Icon from "./Icon";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

type Item = { src: string; caption: string };

/**
 * Wraps a trigger (the cover image). Clicking opens a native <dialog> gallery with
 * arrow keys, swipe, Home/End, click-outside to close and focus returned to the trigger.
 */
export default function Lightbox({ items, label, labels, children }: { items: Item[]; label: string; labels: { prev: string; next: string; close: string }; children: ReactNode }) {
  const dlg = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [i, setI] = useState(0);
  const touchX = useRef<number | null>(null);

  const go = useCallback((d: number) => setI((v) => (v + d + items.length) % items.length), [items.length]);

  useEffect(() => {
    const d = dlg.current;
    if (!d) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "Home") setI(0);
      if (e.key === "End") setI(items.length - 1);
    };
    const onClose = () => trigger.current?.focus();
    d.addEventListener("keydown", onKey);
    d.addEventListener("close", onClose);
    return () => {
      d.removeEventListener("keydown", onKey);
      d.removeEventListener("close", onClose);
    };
  }, [go, items.length]);

  if (!items.length) return <>{children}</>;

  return (
    <>
      <button
        ref={trigger}
        type="button"
        className="block w-full text-left"
        onClick={() => {
          setI(0);
          dlg.current?.showModal();
        }}
        aria-label={label}
        data-cursor="view"
      >
        {children}
      </button>
      <dialog
        ref={dlg}
        aria-label={label}
        className="m-auto w-[min(1100px,94vw)] rounded-3xl border border-line bg-white p-0 backdrop:bg-[#2d1a31]/80 backdrop:backdrop-blur-sm"
        onClick={(e) => e.target === dlg.current && dlg.current?.close()}
        onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touchX.current == null) return;
          const dx = e.changedTouches[0].clientX - touchX.current;
          if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
          touchX.current = null;
        }}
      >
        <figure className="m-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={items[i].src} alt={items[i].caption} className="block max-h-[76vh] w-full bg-[#fbf3f7] object-contain" />
          <figcaption className="flex items-center gap-3 px-5 py-4">
            <span className="font-semibold">{items[i].caption}</span>
            <span className="ml-auto text-sm text-muted tabular-nums">
              {i + 1} / {items.length}
            </span>
            {items.length > 1 && (
              <>
                <button type="button" onClick={() => go(-1)} className="grid h-11 w-11 place-items-center rounded-full border border-line" aria-label={labels.prev}>
                  <Icon name="arrowLeft" />
                </button>
                <button type="button" onClick={() => go(1)} className="grid h-11 w-11 place-items-center rounded-full border border-line" aria-label={labels.next}>
                  <Icon name="arrowRight" />
                </button>
              </>
            )}
            <form method="dialog">
              <button className="grid h-11 w-11 place-items-center rounded-full bg-ink text-white" aria-label={labels.close}>
                <Icon name="x" />
              </button>
            </form>
          </figcaption>
        </figure>
      </dialog>
    </>
  );
}
