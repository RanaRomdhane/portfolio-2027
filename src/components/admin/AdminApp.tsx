"use client";

import type { Session } from "@supabase/supabase-js";
import { useCallback, useEffect, useState } from "react";
import { supabaseBrowser, supabaseConfigured } from "@/lib/supabase/client";
import { withBase } from "@/lib/paths";
import Editor, { type EditablePost } from "./Editor";

export default function AdminApp({ adminEmail }: { adminEmail: string }) {
  const configured = supabaseConfigured();
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"password" | "link">("password");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [posts, setPosts] = useState<EditablePost[]>([]);
  const [editing, setEditing] = useState<EditablePost | "new" | null>(null);

  useEffect(() => {
    if (!configured) return setLoading(false);
    const sb = supabaseBrowser();
    sb.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });
    const { data } = sb.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, [configured]);

  const isAdmin = !!session && (session.user.email || "").toLowerCase() === adminEmail;

  const load = useCallback(async () => {
    const { data, error } = await supabaseBrowser().from("posts").select("*").order("updated_at", { ascending: false });
    if (error) setErr(error.message);
    else setPosts((data ?? []) as EditablePost[]);
  }, []);

  useEffect(() => {
    if (isAdmin) load();
  }, [isAdmin, load]);

  async function signIn(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    if (adminEmail && email.trim().toLowerCase() !== adminEmail) {
      setErr("This address can't edit the blog.");
      return;
    }
    setBusy(true);
    const sb = supabaseBrowser();
    if (mode === "password") {
      const { error } = await sb.auth.signInWithPassword({ email: email.trim(), password });
      if (error) setErr(error.message === "Invalid login credentials" ? "Wrong email or password." : error.message);
    } else {
      const { error } = await sb.auth.signInWithOtp({
        email: email.trim(),
        options: { emailRedirectTo: `${location.origin}${withBase("/admin/")}`, shouldCreateUser: false },
      });
      if (error) setErr(error.message.includes("rate limit") ? "Too many emails sent this hour. Use your password, or try again later." : error.message);
      else setSent(true);
    }
    setBusy(false);
  }

  const shell = (children: React.ReactNode) => (
    <main className="min-h-dvh px-4 py-10">
      <div className="mx-auto max-w-[1100px]">
        <header className="mb-8 flex flex-wrap items-center gap-3">
          <a href={withBase("/")} className="flex items-center gap-2 no-underline">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={withBase("/brand/logo-mark.webp")} alt="" width={40} height={40} className="h-10 w-10 object-contain" />
            <span className="font-[family-name:var(--font-display)] text-xl font-semibold">Blog admin</span>
          </a>
          {session && (
            <button className="btn btn-ghost ml-auto !min-h-10 !text-sm" onClick={() => supabaseBrowser().auth.signOut()}>
              Sign out
            </button>
          )}
        </header>
        {children}
      </div>
    </main>
  );

  if (!configured) {
    return shell(
      <div className="card p-6">
        <h1 className="text-2xl">Supabase isn&apos;t connected yet</h1>
        <p className="mt-2 text-muted">
          Add <code>NEXT_PUBLIC_SUPABASE_URL</code>, <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> and <code>ADMIN_EMAIL</code> as
          repository Variables for GitHub Actions (or in <code>.env.local</code>), then rebuild.
        </p>
      </div>,
    );
  }
  if (loading) return shell(<p className="text-muted">Loading…</p>);

  if (!session) {
    return shell(
      <form onSubmit={signIn} className="card mx-auto max-w-md p-6">
        <h1 className="text-3xl">Hi Rana</h1>
        <div className="mt-4 flex rounded-full border border-line p-1" role="tablist" aria-label="Sign-in method">
          {(["password", "link"] as const).map((m) => (
            <button
              key={m}
              type="button"
              role="tab"
              aria-selected={mode === m}
              onClick={() => {
                setMode(m);
                setErr("");
                setSent(false);
              }}
              className={`flex-1 rounded-full py-1.5 text-sm font-bold ${mode === m ? "bg-ink text-white" : "text-muted"}`}
            >
              {m === "password" ? "Password" : "Email link"}
            </button>
          ))}
        </div>
        <label className="mt-5 block text-sm font-bold">
          Email
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="username"
            className="mt-1.5 w-full rounded-2xl border border-line px-4 py-3 text-[16px] outline-none focus:border-rose"
          />
        </label>
        {mode === "password" ? (
          <label className="mt-4 block text-sm font-bold">
            Password
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              className="mt-1.5 w-full rounded-2xl border border-line px-4 py-3 text-[16px] outline-none focus:border-rose"
            />
          </label>
        ) : (
          <p className="mt-3 text-sm text-muted">We email you a one-time link. Open it in this same browser.</p>
        )}
        <button className="btn btn-primary mt-5 w-full" disabled={busy}>
          {busy ? "…" : mode === "password" ? "Sign in" : "Email me a sign-in link"}
        </button>
        {sent && <p className="mt-3 text-sm font-semibold text-emerald-700">Check your inbox and open the link in this browser.</p>}
        {err && <p className="mt-3 text-sm font-semibold text-rose-deep">{err}</p>}
      </form>,
    );
  }

  if (!isAdmin) {
    return shell(
      <div className="card p-6">
        <h1 className="text-2xl">This account can&apos;t edit the blog</h1>
        <p className="mt-2 text-muted">Signed in as {session.user.email}.</p>
      </div>,
    );
  }

  if (editing) {
    return shell(
      <Editor
        initial={editing === "new" ? null : editing}
        session={session}
        onDone={async () => {
          setEditing(null);
          await load();
        }}
      />,
    );
  }

  return shell(
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl">Your posts</h1>
          <p className="text-muted">
            {posts.length} post{posts.length === 1 ? "" : "s"} · {posts.filter((p) => p.published).length} published
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => setEditing("new")}>
          New post
        </button>
      </div>
      {err && <p className="mt-4 text-sm font-semibold text-rose-deep">{err}</p>}
      <ul className="mt-8 grid gap-3">
        {posts.map((p) => (
          <li key={p.id}>
            <button onClick={() => setEditing(p)} className="card lift flex w-full items-center gap-4 p-4 text-left">
              <span className="relative h-14 w-20 shrink-0 overflow-hidden rounded-xl bg-blush">
                {p.cover_url && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.cover_url} alt="" className="h-full w-full object-cover" />
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-bold">{p.title_en || p.title_fr || "(untitled)"}</span>
                <span className="block truncate text-sm text-muted">
                  /{p.slug} · updated {new Date(p.updated_at).toLocaleString()}
                </span>
              </span>
              <span className={`chip !text-xs ${p.published ? "mint" : "butter"}`}>{p.published ? "Published" : "Draft"}</span>
            </button>
          </li>
        ))}
        {!posts.length && <li className="card p-6 text-muted">No posts yet. Write your first one!</li>}
      </ul>
    </>,
  );
}
