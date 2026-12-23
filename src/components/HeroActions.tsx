"use client";

import type { Dict, Locale } from "@/i18n";
import Icon from "./Icon";
import { BunAvatar } from "./Nav";
import { openGuide, ping } from "@/lib/sound";
import { withBase } from "@/lib/paths";

export default function HeroActions({ locale, cv, t }: { locale: Locale; cv: string; t: Dict["hero"] }) {
  return (
    <div className="mt-8 flex flex-wrap gap-3">
      <a href={withBase(`/${locale}#work`)} className="btn btn-primary">
        {t.cta} <Icon name="arrowDown" />
      </a>
      <a href={cv} download className="btn btn-ghost" onClick={() => ping("cv", locale)}>
        <Icon name="download" /> {t.cv}
      </a>
      <button type="button" className="btn btn-soft" onClick={() => openGuide("chat")}>
        <BunAvatar /> {t.talk}
      </button>
    </div>
  );
}
