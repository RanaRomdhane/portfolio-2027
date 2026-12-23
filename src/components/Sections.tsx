import Image from "next/image";
import Link from "next/link";
import type { Dict, Locale } from "@/i18n";
import { pick } from "@/i18n";
import { certifications, education, experience, paper, profile, publications, skillPhases, stats } from "@/content/profile";
import { caseStudies, miniProjects } from "@/content/projects";
import { assetOrNull, hasAsset } from "@/lib/assets";
import { withBase } from "@/lib/paths";
import { getRepos } from "@/lib/github";
import { listPosts } from "@/lib/posts";
import PostCard from "./PostCard";
import ContactForm from "./ContactForm";
import CountUp from "./CountUp";
import BunnyNote from "./BunnyNote";
import EmotionMixer from "./EmotionMixer";

const EMOTION_IDS = ["happy", "sad", "fearful", "angry", "surprised", "disgusted"];
import Icon from "./Icon";
import FloatiesLazy from "./FloatiesLazy";
import Lightbox from "./Lightbox";
import ProjectGrid, { type GridItem } from "./ProjectGrid";

/** Image if it exists, otherwise a clean line icon. */
function Art({ src, icon, size, className = "" }: { src: string; icon: string; size: number; className?: string }) {
  const img = assetOrNull(src);
  return img ? (
    <Image src={img} alt="" width={size} height={size} className={`object-contain ${className}`} />
  ) : (
    <Icon name={icon} size={Math.round(size * 0.42)} className="text-ink/70" />
  );
}
import Shot from "./Shot";

function Head({ eyebrow, num, title, lede, center = false }: { eyebrow: string; num: string; title: string; lede?: string; center?: boolean }) {
  return (
    <div className={`reveal ${center ? "mx-auto text-center [&_h2]:mx-auto" : ""}`}>
      <p className="eyebrow">
        <span className="num">{num}</span> ~ {eyebrow}
      </p>
      <h2 className="h-section" dangerouslySetInnerHTML={{ __html: title }} />
      {lede && <p className={`lede mt-4 ${center ? "mx-auto" : ""}`}>{lede}</p>}
    </div>
  );
}

/* ---------------- workflow ---------------- */
export function Workflow({ t }: { t: Dict["workflow"] }) {
  const colors = ["var(--blush)", "var(--lilac)", "var(--mint)", "var(--butter)"];
  const art = [
    { src: "/icons/step-data.webp", icon: "database" },
    { src: "/icons/step-model.webp", icon: "network" },
    { src: "/icons/step-evaluate.webp", icon: "search" },
    { src: "/icons/step-ship.webp", icon: "rocket" },
  ];
  return (
    <section id="workflow" className="section !pt-8">
      <div className="container-r">
        <Head eyebrow={t.eyebrow} num="01" title={t.title} />
        <ol className="wf play-on-view relative mt-12 grid gap-10 md:grid-cols-4 md:gap-6">
          {/* desktop: a wavy dashed line drawn left → right through the four icons */}
          <svg className="wf-line wf-line-h pointer-events-none absolute left-[12.5%] top-[44px] hidden h-10 w-[75%] -translate-y-1/2 md:block" viewBox="0 0 300 40" preserveAspectRatio="none" aria-hidden>
            <path d="M0 20 C 25 2, 50 2, 75 20 S 125 38, 150 20 S 200 2, 225 20 S 275 38, 300 20" fill="none" stroke="var(--rose)" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="2 9" vectorEffect="non-scaling-stroke" />
          </svg>
          {/* mobile: the same idea, drawn top → bottom along the icons */}
          <svg className="wf-line wf-line-v pointer-events-none absolute left-[36px] top-[36px] h-[calc(100%-110px)] w-6 -translate-x-1/2 md:hidden" viewBox="0 0 24 300" preserveAspectRatio="none" aria-hidden>
            <path d="M12 0 C 2 40, 22 60, 12 100 S 2 160, 12 200 S 22 260, 12 300" fill="none" stroke="var(--rose)" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="2 9" vectorEffect="non-scaling-stroke" />
          </svg>
          <span className="wf-dot wf-dot-h pointer-events-none absolute top-[44px] hidden md:block" aria-hidden />
          <span className="wf-dot wf-dot-v pointer-events-none absolute left-[36px] md:hidden" aria-hidden />
          {t.steps.map((s, i) => (
            <li key={s.t} className="wf-step relative grid grid-cols-[72px_1fr] items-start gap-4 md:block" style={{ ["--i" as string]: i }}>
              <div
                className="wf-icon relative z-10 grid h-[72px] w-[72px] place-items-center overflow-hidden rounded-full border-4 border-white shadow-[var(--shadow-hard)] md:mx-auto md:h-[88px] md:w-[88px]"
                style={{ background: colors[i] }}
              >
                <Art src={art[i].src} icon={art[i].icon} size={80} />
              </div>
              <div className="wf-text md:mt-4 md:text-center">
                <p className="font-[family-name:var(--font-display)] text-sm italic text-muted">
                  {t.step} {i + 1}
                </p>
                <h3 className="text-2xl">{s.t}</h3>
                <p className="mt-2 max-w-[32ch] text-[15px] text-muted md:mx-auto md:max-w-[28ch]">{s.d}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ---------------- about + stats ---------------- */
export function About({ t, locale }: { t: Dict["about"]; locale: Locale }) {
  const art = [
    { src: "/stickers/bunny-research.webp", icon: "search" },
    { src: "/stickers/bunny-gpu.webp", icon: "code" },
    { src: "/stickers/medal.webp", icon: "award" },
  ];
  const bg = ["var(--blush)", "#ece5fd", "var(--mint)"];
  return (
    <section id="about" className="section">
      <div className="container-r">
        <Head eyebrow={t.eyebrow} num="02" title={t.title} />
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {t.cards.map((c, i) => (
            <article key={c.t} className="card lift reveal relative p-6" style={{ ["--d" as string]: `${i * 100}ms`, rotate: `${[-0.6, 0.4, -0.3][i]}deg` }}>
              <span className={`tape ${["", "butter", "mint"][i]}`} />
              <span className="grid h-20 w-20 place-items-center rounded-3xl" style={{ background: bg[i] }}>
                <Art src={art[i].src} icon={art[i].icon} size={72} />
              </span>
              <h3 className="mt-4 text-2xl">{c.t}</h3>
              <p className="mt-2 text-[15px] text-muted">{c.d}</p>
            </article>
          ))}
        </div>
        <h3 className="hand reveal mt-16 text-3xl">{t.statsTitle}</h3>
        <ul className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-5">
          {stats.map((s, i) => (
            <li key={i} className="reveal rounded-3xl border border-line p-5" style={{ background: s.color, ["--d" as string]: `${i * 80}ms` }}>
              <p className="font-[family-name:var(--font-display)] text-[clamp(28px,3vw,38px)] font-semibold leading-none">
                <CountUp value={s.value} decimals={s.decimals} prefix={s.prefix} suffix={s.suffix} locale={locale} />
              </p>
              <p className="mt-2 text-[13px] font-semibold leading-snug text-ink/70">{pick(s.label, locale)}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------------- experience ledger ---------------- */
export function Experience({ t, locale }: { t: Dict["experience"]; locale: Locale }) {
  return (
    <section id="experience" className="section">
      <div className="container-r">
        <Head eyebrow={t.eyebrow} num="03" title={t.title} />
        <div className="card mt-10 overflow-hidden !rounded-[28px]">
          {experience.map((e, i) => {
            const logo = assetOrNull(e.logo);
            return (
              <article key={e.id} className={`reveal grid gap-4 p-6 sm:p-8 md:grid-cols-[170px_1fr] ${i ? "border-t border-dashed border-line" : ""}`}>
                <div className="flex items-start gap-3 md:flex-col">
                  <span className="font-[family-name:var(--font-display)] text-5xl italic leading-none text-rose/80">0{i + 1}</span>
                  <div>
                    <p className="text-sm font-bold">{pick(e.period, locale)}</p>
                    <p className="text-xs font-bold uppercase tracking-wider text-rose-deep">{pick(e.label, locale)}</p>
                  </div>
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    {logo && (
                      <span className="relative h-10 w-10 overflow-hidden rounded-xl border border-line bg-white">
                        <Image src={logo} alt={`${e.company} logo`} fill sizes="40px" className="object-contain p-1" />
                      </span>
                    )}
                    <div>
                      <h3 className="text-2xl">{pick(e.role, locale)}</h3>
                      <p className="font-semibold text-[#6a3a91]">
                        {e.company} · <span className="font-normal text-muted">{pick(e.place, locale)}</span>
                      </p>
                    </div>
                  </div>
                  {/* mini pipeline */}
                  <div className="mt-4 flex flex-wrap items-center gap-1.5" aria-hidden>
                    {e.pipeline.map((p, j) => (
                      <span key={p} className="flex items-center gap-1.5">
                        <span className={`chip ${["rose", "lilac", "mint", "butter", "rose"][j % 5]}`}>{p}</span>
                        {j < e.pipeline.length - 1 && <span className="text-rose" aria-hidden>→</span>}
                      </span>
                    ))}
                  </div>
                  <div className="mt-4 border-l-4 border-blush pl-4">
                    <p className="text-xs font-bold uppercase tracking-wider text-muted">{t.learned}</p>
                    <ul className="mt-2 grid list-disc gap-1.5 pl-4 text-[15px] marker:text-rose">
                      {e.bullets.map((b, j) => (
                        <li key={j}>{pick(b, locale)}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ---------------- research ---------------- */
export function Research({ t, locale }: { t: Dict["research"]; locale: Locale }) {
  const max = 100;
  return (
    <section id="research" className="section">
      <div className="container-r">
        <Head eyebrow={t.eyebrow} num="04" title={t.title} />
        <div className="mt-10 grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
          {/* paper card */}
          <article className="reveal group relative [perspective:1200px]">
            <a
              href={paper.pdf}
              target="_blank"
              rel="noreferrer"
              className="card relative block overflow-hidden p-0 no-underline transition-transform duration-500 [transform-style:preserve-3d] group-hover:[transform:rotateY(-6deg)_rotateX(3deg)]"
              data-cursor="read"
            >
              <Shot src={paper.image} alt="First page of the paper" hint="Screenshot of the paper's first page" className="aspect-[3/2] w-full bg-white" fit="cover" />
              <span
                className="absolute bottom-0 right-0 h-16 w-16 origin-bottom-right bg-gradient-to-tl from-blush to-white shadow-[-4px_-4px_10px_rgba(59,35,64,.12)] transition-all duration-500 group-hover:h-24 group-hover:w-24"
                style={{ clipPath: "polygon(100% 0, 0 100%, 100% 100%)" }}
                aria-hidden
              />
            </a>
            <span className="chip rose absolute -top-3 left-4 rotate-[-4deg] shadow">{t.first}</span>
          </article>

          <div className="grid content-start gap-6">
            <div className="reveal">
              <h3 className="text-[clamp(22px,2.2vw,28px)] italic">“{paper.title}”</h3>
              <p className="mt-2 text-sm font-bold text-rose-deep">{paper.venue}</p>
              <p className="mt-3 text-muted">{pick(paper.summary, locale)}</p>
              <div className="mt-5 flex flex-wrap gap-3">
                <a href={paper.pdf} target="_blank" rel="noreferrer" className="btn btn-primary">
                  <Icon name="file" /> {t.read}
                </a>
                <a href={paper.code} target="_blank" rel="noreferrer" className="btn btn-ghost">
                  <Icon name="code" /> {t.code}
                </a>
                {profile.researchgate && (
                  <a href={profile.researchgate} target="_blank" rel="noreferrer" className="btn btn-soft">
                    <Icon name="researchgate" size={16} /> {t.rg}
                  </a>
                )}
              </div>
            </div>

            <figure className="card reveal p-5 sm:p-6">
              <figcaption className="text-sm font-bold">{t.chart}</figcaption>
              <ul className="mt-4 grid gap-3">
                {paper.results.map((r, i) => (
                  <li key={r.model} className="grid grid-cols-[110px_1fr_auto] items-center gap-3 text-sm">
                    <span className="font-semibold">{r.model}</span>
                    <span className="h-4 overflow-hidden rounded-full bg-[#f7eef2]">
                      <span
                        className="bar block h-full rounded-full"
                        style={{
                          width: `${(r.acc / max) * 100}%`,
                          background: i === paper.results.length - 1 ? "var(--rose)" : ["#cdbdf5", "#b5d9f5", "#9fdcc4"][i],
                          ["--d" as string]: `${i * 120}ms`,
                        }}
                      />
                    </span>
                    <span className="w-14 text-right font-bold tabular-nums">{r.acc.toFixed(2)}%</span>
                  </li>
                ))}
              </ul>
            </figure>

            <div className="reveal">
              <EmotionMixer locale={locale} pickLabels={[t.pick1, t.pick2]} title={t.mixer} hint={t.mixerHint} out={t.mixerOut} faces={Object.fromEntries(EMOTION_IDS.map((id) => [id, assetOrNull(`/emotions/${id}.webp`)]))} />
            </div>
          </div>
        </div>
      </div>
      <style>{`.reveal .bar{transform-origin:left;transform:scaleX(0);transition:transform 1s var(--ease-out) var(--d)}.reveal.is-seen .bar{transform:scaleX(1)}`}</style>
    </section>
  );
}

/* ---------------- featured case studies ---------------- */
export function CaseStudies({ t, locale }: { t: Dict["work"]; locale: Locale }) {
  return (
    <section id="work" className="section">
      <div className="container-r">
        <Head eyebrow={t.eyebrow} num="05" title={t.title} />
        <div className="mt-10 grid gap-10">
          {caseStudies.map((c, idx) => {
            const items = c.gallery.flatMap((g) => {
              const src = assetOrNull(g.src);
              return src ? [{ src, caption: pick(g.caption, locale) }] : [];
            });
            const flip = idx % 2 === 1;
            return (
              <article key={c.id} className={`card reveal grid gap-8 overflow-hidden p-5 sm:p-8 lg:grid-cols-2 ${flip ? "lg:[&>*:first-child]:order-2" : ""}`}>
                <div>
                  <Lightbox items={items} label={`${t.gallery}: ${c.title}`} labels={{ prev: t.prev, next: t.next, close: t.close }}>
                    <div className="relative overflow-hidden rounded-2xl border border-line" style={{ background: c.accent }}>
                      <Shot src={c.gallery[0].src} alt={`${c.title}: ${pick(c.gallery[0].caption, locale)}`} hint={`${c.title}: ${pick(c.gallery[0].caption, locale)}`} className={`aspect-[16/10] w-full ${c.gallery[0].fit ? "bg-white" : ""}`} fit={c.gallery[0].fit ?? "cover"} />
                      {items.length > 1 && <span className="chip absolute bottom-3 right-3 !text-xs"><Icon name="images" size={14} /> {items.length}</span>}
                    </div>
                  </Lightbox>
                  <div className="mt-3 grid grid-cols-3 gap-3">
                    {c.gallery.slice(1).filter((g) => hasAsset(g.src)).slice(0, 3).map((g) => (
                      <Shot key={g.src} src={g.src} alt={pick(g.caption, locale)} hint={pick(g.caption, locale)} className={`aspect-[16/10] rounded-xl border border-line !p-1 !text-[10px] ${g.fit ? "bg-white" : ""}`} sizes="200px" fit={g.fit ?? "cover"} />
                    ))}
                  </div>
                </div>
                <div className="flex flex-col">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-[family-name:var(--font-display)] text-lg italic text-muted">0{idx + 1}</span>
                    {c.private && <span className="chip butter !text-xs"><Icon name="lock" size={14} /> {t.private}</span>}
                  </div>
                  <h3 className="mt-1 text-[clamp(28px,3vw,38px)]">{c.title}</h3>
                  <p className="mt-1 font-semibold text-[#6a3a91]">{pick(c.tagline, locale)}</p>
                  <p className="mt-3 text-[15px] text-muted">{pick(c.problem, locale)}</p>
                  <ul className="mt-3 grid list-disc gap-1.5 pl-5 text-[15px] marker:text-rose">
                    {c.built.map((b, i) => (
                      <li key={i}>{pick(b, locale)}</li>
                    ))}
                  </ul>
                  <dl className="mt-5 grid grid-cols-3 gap-3 border-y border-line py-4">
                    {c.metrics.map((m) => (
                      <div key={m.value} className="min-w-0">
                        <dt className="sr-only">{pick(m.label, locale)}</dt>
                        <dd className="m-0 font-[family-name:var(--font-display)] text-[clamp(17px,5.2vw,24px)] font-semibold leading-tight [overflow-wrap:anywhere]">{m.value}</dd>
                        <p className="text-xs font-semibold text-muted">{pick(m.label, locale)}</p>
                      </div>
                    ))}
                  </dl>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {c.stack.map((s) => (
                      <span key={s} className="chip !text-xs">
                        {s}
                      </span>
                    ))}
                  </div>
                  {(c.repo || c.demo) && (
                    <div className="mt-auto flex flex-wrap gap-3 pt-6">
                      {c.repo && (
                        <a href={`https://github.com/${c.repo}`} target="_blank" rel="noreferrer" className="btn btn-primary">
                          <Icon name="github" size={16} /> {t.code}
                        </a>
                      )}
                      {c.demo && (
                        <a href={c.demo} target="_blank" rel="noreferrer" className="btn btn-ghost">
                          <Icon name="external" /> {t.demo}
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ---------------- more projects (live GitHub data) ---------------- */
export async function MoreProjects({ t, locale }: { t: Dict["projects"]; locale: Locale }) {
  const repos = await getRepos();
  const items: GridItem[] = miniProjects.map((p) => {
    const r = p.repo ? repos[p.repo.toLowerCase()] : undefined;
    return {
      id: p.id,
      title: p.title,
      desc: pick(p.desc, locale),
      tags: p.tags,
      image: assetOrNull(p.image),
      url: p.url ?? (p.repo ? `https://github.com/${p.repo}` : null),
      stars: r?.stars ?? null,
      language: r?.language ?? null,
      updated: r?.updated ?? null,
      privateLabel: t.private,
    };
  });
  return (
    <section id="projects" className="section !pt-4">
      <div className="container-r">
        <Head eyebrow={t.eyebrow} num="06" title={t.title} />
        <ProjectGrid items={items} updatedLabel={t.updated} locale={locale} />
        <p className="mt-8 text-center">
          <a href={profile.github} target="_blank" rel="noreferrer" className="link-u">
            {t.seeGithub} <Icon name="external" size={14} className="inline" />
          </a>
        </p>
      </div>
    </section>
  );
}

/* ---------------- skills ---------------- */
export function Skills({ t, locale }: { t: Dict["skills"]; locale: Locale }) {
  return (
    <section id="skills" className="section relative overflow-hidden">
      <FloatiesLazy className="absolute inset-0 -z-0 opacity-90" />
      <div className="container-r relative">
        <Head eyebrow={t.eyebrow} num="07" title={t.title} />
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {skillPhases.map((p, i) => (
            <article key={p.n} className="card lift reveal relative overflow-hidden p-5 backdrop-blur-sm" style={{ ["--d" as string]: `${i * 90}ms`, background: "rgb(255 255 255 / .85)" }}>
              <span className="absolute inset-x-0 top-0 h-2" style={{ background: p.color }} />
              <p className="font-[family-name:var(--font-display)] text-sm italic text-muted">{p.n} /</p>
              <h3 className="text-xl">{pick(p.title, locale)}</h3>
              <ul className="mt-4 flex flex-wrap gap-1.5">
                {p.items.map((s) => (
                  <li key={s} className="chip !text-xs" style={{ background: p.color, borderColor: "transparent" }}>
                    {s}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- education ---------------- */
export function Education({ t, locale }: { t: Dict["education"]; locale: Locale }) {
  return (
    <section id="education" className="section">
      <div className="container-r">
        <Head eyebrow={t.eyebrow} num="08" title={t.title} />
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {education.map((e, i) => {
            const logo = assetOrNull(e.logo);
            return (
              <article key={e.id} className="card lift reveal flex items-center gap-5 p-6" style={{ ["--d" as string]: `${i * 100}ms` }}>
                <span className="sticker relative h-20 w-20 shrink-0 overflow-hidden" style={{ rotate: `${i ? 6 : -6}deg` }}>
                  {logo ? <Image src={logo} alt={`${pick(e.school, locale)} logo`} fill sizes="80px" className="object-contain p-2" /> : <Icon name="cap" size={32} />}
                </span>
                <div>
                  <p className="text-sm font-bold text-rose-deep">{pick(e.period, locale)}</p>
                  <h3 className="text-xl">{pick(e.degree, locale)}</h3>
                  <p className="text-[15px] text-muted">{pick(e.school, locale)}</p>
                </div>
              </article>
            );
          })}
        </div>
        <div className="mt-10 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <div className="reveal">
            <h3 className="hand text-3xl">{t.certs}</h3>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {certifications.map((c) => {
                const logo = assetOrNull(c.logo);
                return (
                  <li key={c.title}>
                    <a href={c.url} target="_blank" rel="noreferrer" className="card lift flex h-full items-center gap-3 p-4 no-underline" data-cursor="verify">
                      <span className="relative grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-xl border border-line bg-white">
                        {logo ? <Image src={logo} alt="" fill sizes="44px" className="object-contain p-1" /> : <Icon name="award" />}
                      </span>
                      <span>
                        <span className="block text-[15px] font-bold leading-snug">{c.title}</span>
                        <span className="text-xs text-muted">
                          {c.issuer} · {c.date}
                        </span>
                      </span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
          <div className="reveal">
            <h3 className="hand text-3xl">{t.writing}</h3>
            <ul className="mt-4 grid gap-3">
              {publications.map((p) => {
                const sticker = assetOrNull(p.sticker);
                return (
                  <li key={p.title}>
                    <a href={p.url} target="_blank" rel="noreferrer" className="card lift flex items-center gap-4 p-5 no-underline" data-cursor="read">
                      {sticker ? (
                        <Image src={sticker} alt="" width={84} height={84} className="h-[84px] w-[84px] shrink-0 -rotate-6 object-contain" />
                      ) : (
                        <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-lilac/50">
                          <Icon name="file" size={24} />
                        </span>
                      )}
                      <span>
                        <span className="block font-[family-name:var(--font-display)] text-lg italic leading-snug">“{p.title}”</span>
                        <span className="mt-1 block text-xs text-muted">{pick(p.venue, locale)}</span>
                      </span>
                    </a>
                  </li>
                );
              })}
              <li className="card p-5">
                <ul className="grid gap-3">
                  {profile.languages.map((l) => {
                    const flag = assetOrNull(l.flag);
                    return (
                      <li key={l.code} className="flex items-center gap-3">
                        {flag ? (
                          <Image src={flag} alt="" width={40} height={40} className="h-10 w-10 shrink-0 object-contain" />
                        ) : (
                          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-blush text-xs font-extrabold tracking-wider">{l.code}</span>
                        )}
                        <span className="text-[15px] font-bold">{pick(l.name, locale)}</span>
                        <span className="ml-auto text-sm text-muted">{pick(l.level, locale)}</span>
                      </li>
                    );
                  })}
                </ul>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------- blog preview ---------------- */
export async function BlogPreview({ t, locale }: { t: Dict["blog"]; locale: Locale }) {
  const posts = (await listPosts(3)).slice(0, 3);
  return (
    <section id="blog" className="section">
      <div className="container-r">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <Head eyebrow={t.eyebrow} num="09" title={t.title} />
          <Link href={`/${locale}/blog`} className="btn btn-ghost reveal">
            {t.all} →
          </Link>
        </div>
        {posts.length ? (
          <ul className="mt-10 grid gap-6 md:grid-cols-3">
            {posts.map((p, i) => (
              <li key={p.id} className="reveal" style={{ ["--d" as string]: `${i * 100}ms` }}>
                <PostCard post={p} locale={locale} minLabel={t.min} />
              </li>
            ))}
          </ul>
        ) : (
          <BunnyNote text={t.empty} className="reveal mt-10" />
        )}
      </div>
    </section>
  );
}

/* ---------------- contact ---------------- */
export function Contact({ t, locale }: { t: Dict["contact"]; locale: Locale }) {
  const card = assetOrNull("/stickers/bunny-waving.webp");
  return (
    <section id="contact" className="section">
      <div className="container-r">
        <div className="reveal grid gap-8 rounded-[32px] border border-line bg-[#fbe6ee] p-5 sm:p-10 lg:grid-cols-[1.3fr_1fr] [&>*]:min-w-0">
          <div>
            <Head eyebrow={t.eyebrow} num="10" title={t.title} lede={t.lede} />
            <div className="mt-8">
              <ContactForm t={t} />
            </div>

          </div>
          <aside className="relative">
            <div className="card relative p-4 text-center sm:p-6 lg:rotate-[1.5deg]">
              <span className="tape" />
              <div className="mx-auto grid h-36 w-36 place-items-center">
                {card ? <Image src={card} alt="Bun waving" width={144} height={144} className="object-contain" /> : <Icon name="mail" size={48} />}
              </div>
              <p className="mt-2 font-[family-name:var(--font-display)] text-2xl font-semibold">Rana Romdhane</p>
              <p className="text-sm text-muted">AI/ML Engineer · {pick(profile.location, locale)}</p>
              <ul className="mt-5 grid min-w-0 gap-2 text-left [&>li]:min-w-0">
                <li>
                  <a href={`mailto:${profile.email}`} className="flex min-w-0 items-center gap-2.5 rounded-2xl border border-line bg-white px-3 py-3 sm:gap-3 sm:px-4 font-semibold no-underline hover:bg-blush/40 [&>svg]:shrink-0">
                    <Icon name="mail" /> <span className="min-w-0 text-[14px] sm:text-[15px]">{profile.email.split("@")[0]}@<wbr />{profile.email.split("@")[1]}</span>
                  </a>
                </li>
                <li>
                  <a href={profile.linkedin} target="_blank" rel="noreferrer" className="flex min-w-0 items-center gap-2.5 rounded-2xl border border-line bg-white px-3 py-3 sm:gap-3 sm:px-4 font-semibold no-underline hover:bg-blush/40 [&>svg]:shrink-0">
                    <Icon name="linkedin" /> LinkedIn
                  </a>
                </li>
                <li>
                  <a href={profile.github} target="_blank" rel="noreferrer" className="flex min-w-0 items-center gap-2.5 rounded-2xl border border-line bg-white px-3 py-3 sm:gap-3 sm:px-4 font-semibold no-underline hover:bg-blush/40 [&>svg]:shrink-0">
                    <Icon name="github" /> GitHub
                  </a>
                </li>
              </ul>
              <p className="hand mt-4 text-2xl">~ Rana</p>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}

export function Footer({ t, locale }: { t: Dict["footer"]; locale: Locale }) {
  return (
    <footer className="border-t border-line py-8">
      <div className="container-r flex flex-wrap items-center justify-between gap-3 text-sm text-muted">
        <p>
          © {new Date().getFullYear()} Rana Romdhane · {t.made}
        </p>
        <a href={withBase(`/${locale}#top`)} className="link-u inline-flex min-h-11 items-center">
          {t.top} ↑
        </a>
      </div>
    </footer>
  );
}
