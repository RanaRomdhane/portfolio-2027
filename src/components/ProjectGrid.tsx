import Icon from "./Icon";

export type GridItem = {
  id: string;
  title: string;
  desc: string;
  tags: string[];
  image: string | null;
  url: string | null;
  stars: number | null;
  language: string | null;
  updated: string | null;
  privateLabel: string;
};

const tints = ["var(--blush)", "#ece5fd", "var(--mint)"];

export default function ProjectGrid({ items, updatedLabel, locale }: { items: GridItem[]; updatedLabel: string; locale: string }) {
  const fmt = new Intl.DateTimeFormat(locale === "fr" ? "fr-FR" : "en-US", { month: "short", year: "numeric" });
  return (
    <ul className="mt-10 grid gap-6 md:grid-cols-3">
      {items.map((p, i) => {
        const Inner = (
          <>
            <div className="relative aspect-[16/10] overflow-hidden" style={{ background: tints[i % tints.length] }}>
              {p.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.image} alt="" loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
              ) : (
                <span className="grid h-full place-items-center font-[family-name:var(--font-display)] text-5xl italic text-ink/40">
                  {p.title
                    .split(/\s+/)
                    .slice(0, 2)
                    .map((w) => w[0])
                    .join("")}
                </span>
              )}
              {p.stars ? <span className="chip absolute right-3 top-3 !text-xs">★ {p.stars}</span> : null}
            </div>
            <div className="flex flex-1 flex-col p-5">
              <div className="flex items-start gap-2">
                <h3 className="mr-auto text-xl">{p.title}</h3>
                <span className="mt-1 text-muted">{p.url ? <Icon name="external" size={16} /> : <Icon name="lock" size={16} />}</span>
              </div>
              <p className="mt-2 flex-1 text-[15px] leading-relaxed text-muted">{p.desc}</p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {p.tags.map((t) => (
                  <span key={t} className="chip !text-xs">
                    {t}
                  </span>
                ))}
              </div>
              <p className="mt-3 text-xs text-muted">
                {p.updated ? `${p.language ? `${p.language} · ` : ""}${updatedLabel} ${fmt.format(new Date(p.updated))}` : p.privateLabel}
              </p>
            </div>
          </>
        );
        return (
          <li key={p.id} className="reveal" style={{ ["--d" as string]: `${i * 100}ms` }}>
            {p.url ? (
              <a href={p.url} target="_blank" rel="noreferrer" className="card lift group flex h-full flex-col overflow-hidden no-underline" data-cursor="code">
                {Inner}
              </a>
            ) : (
              <div className="card group flex h-full flex-col overflow-hidden">{Inner}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
