"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { Dict, Locale } from "@/i18n";
import Icon from "./Icon";
import { openGuide, setSound, useSound } from "@/lib/sound";
import { normalizePathname, withBase } from "@/lib/paths";

/** Tiny round Bun portrait used inside buttons. */
export function BunAvatar() {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={withBase("/stickers/bunny-waving.webp")} alt="" width={24} height={24} className="-ml-1 h-6 w-6 rounded-full bg-white object-cover object-top" />
  );
}

export default function Nav({ locale, t }: { locale: Locale; t: Dict["nav"] }) {
  const pathname = normalizePathname(usePathname() || `/${locale}`);
  const sound = useSound();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("");
  const home = pathname === `/${locale}`;

  const links = [
    { id: "about", label: t.about },
    { id: "experience", label: t.experience },
    { id: "research", label: t.research },
    { id: "work", label: t.work },
    { id: "blog", label: t.blog },
    { id: "contact", label: t.contact },
  ];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!home) {
      setActive(pathname.includes("/blog") ? "blog" : "");
      return;
    }
    const ids = ["about", "experience", "research", "work", "projects", "blog", "contact"];
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(e.target.id === "projects" ? "work" : e.target.id);
        }
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [home, pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [open]);

  const other: Locale = locale === "en" ? "fr" : "en";
  const switchHref = pathname.replace(/^\/(en|fr)(?=\/|$)/, `/${other}`);
  const rememberLocale = () => {
    document.cookie = `locale=${other}; path=/; max-age=31536000; samesite=lax`;
    try {
      localStorage.setItem("locale", other);
    } catch {
      /* private mode */
    }
  };

  return (
    <header className="fixed inset-x-0 top-3 z-50 px-3">
      <nav
        aria-label={t.label}
        className={`mx-auto flex h-14 max-w-[1160px] items-center gap-2 rounded-full border px-3 pl-4 transition-all duration-300 ${
          scrolled ? "border-line bg-white/80 shadow-[0_8px_30px_-12px_rgba(59,35,64,.25)] backdrop-blur-md" : "border-transparent bg-transparent"
        }`}
      >
        <Link href={`/${locale}`} className="mr-auto flex min-w-0 items-center gap-2 no-underline" aria-label="Rana Romdhane, home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={withBase("/brand/logo-mark.webp")} alt="" width={40} height={40} className="h-10 w-10 object-contain transition-transform duration-300 hover:-rotate-6" />
          <span className="hidden whitespace-nowrap font-[family-name:var(--font-display)] text-[15px] font-semibold tracking-tight min-[370px]:inline sm:text-lg">Rana Romdhane</span>
        </Link>

        <ul className="hidden items-center gap-1 lg:flex">
          {links.map((l) => (
            <li key={l.id}>
              <Link
                href={l.id === "blog" ? `/${locale}/blog` : `/${locale}#${l.id}`}
                aria-current={active === l.id ? "location" : undefined}
                className="relative rounded-full px-3 py-1.5 text-[15px] font-semibold text-ink/80 no-underline transition-colors hover:text-ink aria-[current=location]:text-ink"
              >
                {l.label}
                {active === l.id && <span className="absolute -bottom-0.5 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-rose" />}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSound(!sound)}
            aria-pressed={sound}
            aria-label={t.sound}
            title={t.sound}
            className="grid h-10 w-10 place-items-center rounded-full border border-line bg-white text-lg"
          >
            <Icon name={sound ? "volume" : "volumeOff"} />
          </button>
          <Link
            href={switchHref}
            onClick={rememberLocale}
            hrefLang={other}
            className="grid h-10 min-w-10 place-items-center rounded-full border border-line bg-white px-3 text-xs font-extrabold uppercase tracking-wider no-underline"
            aria-label={other === "fr" ? "Lire en français" : "Read in English"}
          >
            {other}
          </Link>
          <button type="button" onClick={() => openGuide("chat")} className="btn btn-primary hidden !min-h-10 !px-4 !text-sm sm:inline-flex">
            <BunAvatar /> {t.ask}
          </button>
          <button
            type="button"
            className="grid h-10 w-10 place-items-center rounded-full border border-line bg-white lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? t.close : t.menu}
            onClick={() => setOpen((o) => !o)}
          >
            <span className="relative block h-3 w-4">
              <span className={`absolute left-0 top-0 h-0.5 w-4 rounded bg-ink transition ${open ? "translate-y-[5px] rotate-45" : ""}`} />
              <span className={`absolute left-0 top-[5px] h-0.5 w-4 rounded bg-ink transition ${open ? "opacity-0" : ""}`} />
              <span className={`absolute left-0 top-[10px] h-0.5 w-4 rounded bg-ink transition ${open ? "-translate-y-[5px] -rotate-45" : ""}`} />
            </span>
          </button>
        </div>
      </nav>

      {open && (
        <div id="mobile-menu" className="card mx-auto mt-2 max-w-[1160px] p-3 lg:hidden">
          <ul className="grid gap-1">
            {links.map((l) => (
              <li key={l.id}>
                <Link
                  href={l.id === "blog" ? `/${locale}/blog` : `/${locale}#${l.id}`}
                  onClick={() => setOpen(false)}
                  className="block rounded-xl px-4 py-3 font-semibold no-underline hover:bg-blush/50"
                >
                  {l.label}
                </Link>
              </li>
            ))}
            <li>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  openGuide("chat");
                }}
                className="btn btn-primary mt-1 w-full"
              >
                <BunAvatar /> {t.ask}
              </button>
            </li>
          </ul>
        </div>
      )}
    </header>
  );
}
