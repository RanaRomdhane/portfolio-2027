"use client";

import type { Session } from "@supabase/supabase-js";
import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { apiHeaders, apiUrl } from "@/lib/paths";
import { supabaseBrowser } from "@/lib/supabase/client";

export type EditablePost = {
  id: string;
  slug: string;
  title_en: string;
  title_fr: string;
  excerpt_en: string;
  excerpt_fr: string;
  body_en: string;
  body_fr: string;
  cover_url: string | null;
  tags: string[];
  published: boolean;
  published_at: string | null;
  updated_at: string;
};

type Draft = Omit<EditablePost, "id" | "updated_at" | "published_at"> & { tagsText: string };

const empty: Draft = {
  slug: "",
  title_en: "",
  title_fr: "",
  excerpt_en: "",
  excerpt_fr: "",
  body_en: "",
  body_fr: "",
  cover_url: null,
  tags: [],
  tagsText: "",
  published: false,
};

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);

async function upload(file: File): Promise<string> {
  const sb = supabaseBrowser();
  const ext = (file.name.split(".").pop() || "png").toLowerCase().replace(/[^a-z0-9]/g, "");
  const path = `${new Date().getFullYear()}/${crypto.randomUUID()}.${ext}`;
  const { error } = await sb.storage.from("blog").upload(path, file, { cacheControl: "31536000", contentType: file.type });
  if (error) throw error;
  return sb.storage.from("blog").getPublicUrl(path).data.publicUrl;
}

/** Ask the revalidate Edge Function to rebuild the GitHub Pages site after a post change. */
async function triggerRebuild(token: string) {
  const url = apiUrl("revalidate");
  if (!url) return;
  await fetch(url, { method: "POST", headers: apiHeaders({ Authorization: `Bearer ${token}` }) }).catch(() => {});
}

export default function Editor({ initial, session, onDone }: { initial: EditablePost | null; session: Session; onDone: () => void }) {
  const draftKey = `draft_${initial?.id ?? "new"}`;
  const [d, setD] = useState<Draft>(() => (initial ? { ...initial, tagsText: (initial.tags || []).join(", ") } : empty));
  const [lang, setLang] = useState<"en" | "fr">("en");
  const [view, setView] = useState<"write" | "preview" | "split">("split");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [restore, setRestore] = useState<Draft | null>(null);
  const [slugTouched, setSlugTouched] = useState(!!initial);
  const bodyRef = useRef<HTMLTextAreaElement>(null);

  // Offer to restore an unsaved local draft.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(draftKey);
      if (raw) {
        const saved = JSON.parse(raw) as Draft & { at: number };
        if (!initial || saved.at > new Date(initial.updated_at).getTime()) setRestore(saved);
      }
    } catch {}
  }, [draftKey, initial]);

  // Auto-save locally while typing.
  useEffect(() => {
    const id = setTimeout(() => {
      try {
        localStorage.setItem(draftKey, JSON.stringify({ ...d, at: Date.now() }));
      } catch {}
    }, 600);
    return () => clearTimeout(id);
  }, [d, draftKey]);

  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((p) => ({ ...p, [k]: v }));

  function setTitle(v: string) {
    setD((p) => ({ ...p, [`title_${lang}`]: v, slug: !slugTouched && lang === "en" ? slugify(v) : p.slug }));
  }

  async function insertImages(files: FileList | File[]) {
    const list = [...files].filter((f) => f.type.startsWith("image/"));
    if (!list.length) return;
    setMsg("Uploading image…");
    try {
      for (const f of list) {
        const url = await upload(f);
        const ta = bodyRef.current;
        const key = `body_${lang}` as const;
        const md = `\n![${f.name.replace(/\.[^.]+$/, "")}](${url})\n`;
        setD((p) => {
          const cur = p[key];
          const pos = ta ? ta.selectionStart : cur.length;
          return { ...p, [key]: cur.slice(0, pos) + md + cur.slice(pos) };
        });
      }
      setMsg("Image added ✓");
    } catch (e) {
      setMsg(`Upload failed: ${e instanceof Error ? e.message : "error"}`);
    }
  }

  async function save(publish?: boolean) {
    setSaving(true);
    setMsg("");
    const published = publish ?? d.published;
    const slug = slugify(d.slug || d.title_en || d.title_fr);
    if (!slug) {
      setMsg("Add a title first.");
      setSaving(false);
      return;
    }
    const row = {
      slug,
      title_en: d.title_en,
      title_fr: d.title_fr,
      excerpt_en: d.excerpt_en,
      excerpt_fr: d.excerpt_fr,
      body_en: d.body_en,
      body_fr: d.body_fr,
      cover_url: d.cover_url,
      tags: d.tagsText
        .split(",")
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean),
      published,
      published_at: published ? initial?.published_at || new Date().toISOString() : initial?.published_at || null,
      updated_at: new Date().toISOString(),
    };
    const sb = supabaseBrowser();
    const { error } = initial ? await sb.from("posts").update(row).eq("id", initial.id) : await sb.from("posts").insert(row);
    if (error) {
      setMsg(error.message.includes("duplicate") ? "That slug is already used. Change it." : error.message);
      setSaving(false);
      return;
    }
    try {
      localStorage.removeItem(draftKey);
    } catch {}
    await triggerRebuild(session.access_token);
    setSaving(false);
    onDone();
  }

  async function remove() {
    if (!initial) return;
    const name = initial.title_en || initial.title_fr || initial.slug;
    if (!confirm(`Delete "${name}" permanently? This can't be undone.`)) return;
    const { error } = await supabaseBrowser().from("posts").delete().eq("id", initial.id);
    if (error) return setMsg(error.message);
    await triggerRebuild(session.access_token);
    onDone();
  }

  const input = "mt-1.5 w-full rounded-2xl border border-line bg-white px-4 py-2.5 text-[16px] outline-none focus:border-rose";
  const body = d[`body_${lang}`];

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <button className="btn btn-ghost !min-h-10 !text-sm" onClick={onDone}>
          ← Back
        </button>
        <h1 className="text-3xl">{initial ? "Edit post" : "New post"}</h1>
        <span className={`chip !text-xs ${d.published ? "mint" : "butter"}`}>{d.published ? "Published" : "Draft"}</span>
        <div className="ml-auto flex flex-wrap gap-2">
          {initial && (
            <button className="btn btn-ghost !min-h-10 !text-sm !text-rose-deep" onClick={remove}>
              Delete
            </button>
          )}
          <button className="btn btn-ghost !min-h-10 !text-sm" disabled={saving} onClick={() => save(false)}>
            Save draft
          </button>
          <button className="btn btn-primary !min-h-10 !text-sm" disabled={saving} onClick={() => save(true)}>
            {saving ? "Saving…" : d.published ? "Update" : "Publish"}
          </button>
        </div>
      </div>

      {restore && (
        <div className="card mt-4 flex flex-wrap items-center gap-3 bg-butter/40 p-4 text-sm">
          <span>You have unsaved changes from {new Date((restore as Draft & { at: number }).at).toLocaleString()}.</span>
          <button className="btn btn-primary !min-h-9 !text-sm" onClick={() => (setD(restore), setRestore(null))}>
            Restore
          </button>
          <button className="text-sm font-semibold underline" onClick={() => setRestore(null)}>
            Discard
          </button>
        </div>
      )}
      {msg && <p className="mt-3 text-sm font-semibold text-rose-deep">{msg}</p>}

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_300px]">
        <div className="card p-5">
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex rounded-full border border-line p-1" role="tablist" aria-label="Language">
              {(["en", "fr"] as const).map((l) => (
                <button
                  key={l}
                  role="tab"
                  aria-selected={lang === l}
                  onClick={() => setLang(l)}
                  className={`rounded-full px-4 py-1 text-sm font-bold ${lang === l ? "bg-ink text-white" : ""}`}
                >
                  {l === "en" ? "English" : "Français"}
                </button>
              ))}
            </div>
            <div className="ml-auto flex rounded-full border border-line p-1">
              {(["write", "split", "preview"] as const).map((v) => (
                <button key={v} onClick={() => setView(v)} className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${view === v ? "bg-blush" : ""}`}>
                  {v}
                </button>
              ))}
            </div>
          </div>
          <label className="mt-4 block text-sm font-bold">
            Title ({lang.toUpperCase()})
            <input className={`${input} font-[family-name:var(--font-display)] !text-xl`} value={d[`title_${lang}`]} onChange={(e) => setTitle(e.target.value)} />
          </label>
          <label className="mt-4 block text-sm font-bold">
            Short summary ({lang.toUpperCase()})
            <textarea rows={2} className={input} value={d[`excerpt_${lang}`]} onChange={(e) => set(`excerpt_${lang}`, e.target.value)} />
          </label>
          <div className={`mt-4 grid gap-4 ${view === "split" ? "lg:grid-cols-2" : ""}`}>
            {view !== "preview" && (
              <label className="block text-sm font-bold">
                Content · Markdown (drop or paste images here)
                <textarea
                  ref={bodyRef}
                  rows={22}
                  className={`${input} font-mono !text-[14px] leading-relaxed`}
                  value={body}
                  onChange={(e) => set(`body_${lang}`, e.target.value)}
                  onDrop={(e) => {
                    if (e.dataTransfer.files.length) {
                      e.preventDefault();
                      insertImages(e.dataTransfer.files);
                    }
                  }}
                  onPaste={(e) => {
                    if (e.clipboardData.files.length) {
                      e.preventDefault();
                      insertImages(e.clipboardData.files);
                    }
                  }}
                  placeholder={"## A heading\n\nWrite something lovely…\n\n- lists\n- **bold**, _italic_, [links](https://…)"}
                />
              </label>
            )}
            {view !== "write" && (
              <div>
                <p className="text-sm font-bold">Preview</p>
                <div className="prose-r mt-1.5 max-h-[560px] overflow-y-auto rounded-2xl border border-line bg-white p-4 !text-[16px]">
                  {body ? <ReactMarkdown remarkPlugins={[remarkGfm]}>{body}</ReactMarkdown> : <p className="text-muted">Nothing yet.</p>}
                </div>
              </div>
            )}
          </div>
        </div>

        <aside className="grid content-start gap-4">
          <div className="card p-5">
            <p className="text-sm font-bold">Cover image</p>
            <div className="mt-2 aspect-[16/9] overflow-hidden rounded-2xl bg-blush">
              {d.cover_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={d.cover_url} alt="" className="h-full w-full object-cover" />
              ) : (
                <span className="grid h-full place-items-center text-sm font-semibold text-muted">No cover</span>
              )}
            </div>
            <label className="btn btn-ghost mt-3 w-full !min-h-10 !text-sm">
              Upload cover
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  setMsg("Uploading cover…");
                  try {
                    set("cover_url", await upload(f));
                    setMsg("Cover uploaded ✓");
                  } catch (er) {
                    setMsg(`Upload failed: ${er instanceof Error ? er.message : "error"}`);
                  }
                }}
              />
            </label>
            {d.cover_url && (
              <button className="mt-2 w-full text-sm font-semibold text-muted underline" onClick={() => set("cover_url", null)}>
                Remove cover
              </button>
            )}
          </div>
          <div className="card p-5">
            <label className="block text-sm font-bold">
              URL slug
              <input
                className={input}
                value={d.slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  set("slug", slugify(e.target.value));
                }}
              />
            </label>
            <p className="mt-1 text-xs text-muted">/blog/{d.slug || "…"}</p>
            <label className="mt-4 block text-sm font-bold">
              Tags (comma separated)
              <input className={input} value={d.tagsText} onChange={(e) => set("tagsText", e.target.value)} placeholder="llm, research, life" />
            </label>
            <label className="mt-4 flex items-center gap-2 text-sm font-bold">
              <input type="checkbox" checked={d.published} onChange={(e) => set("published", e.target.checked)} className="h-5 w-5 accent-[var(--rose)]" />
              Published
            </label>
          </div>
          <div className="card p-5 text-xs text-muted">
            <p className="font-bold text-ink">Tips</p>
            <ul className="mt-2 list-disc space-y-1 pl-4">
              <li>Write the English and French versions in the two tabs. If one is empty, readers see the other.</li>
              <li>Drag an image into the text to upload it.</li>
              <li>Your typing is saved on this device automatically until you save.</li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
