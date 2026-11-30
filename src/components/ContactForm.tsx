"use client";

import { useState } from "react";
import type { Dict } from "@/i18n";
import Icon from "./Icon";

export default function ContactForm({ t }: { t: Dict["contact"] }) {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    setState("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = (await res.json().catch(() => ({}))) as { ok?: boolean };
      if (res.ok && json.ok) {
        setState("sent");
        form.reset();
      } else setState("error");
    } catch {
      setState("error");
    }
  }

  const field = "mt-1.5 block w-full min-w-0 rounded-2xl border border-line bg-white px-4 py-3 text-[16px] outline-none transition focus:border-rose focus:ring-4 focus:ring-blush";

  return (
    <form onSubmit={onSubmit} className="grid min-w-0 gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-bold">
          {t.name}
          <input name="name" required maxLength={80} autoComplete="name" className={field} />
        </label>
        <label className="text-sm font-bold">
          {t.email}
          <input name="email" type="email" required maxLength={120} autoComplete="email" className={field} />
        </label>
      </div>
      <label className="text-sm font-bold">
        {t.message}
        <textarea name="message" required minLength={2} maxLength={2000} rows={5} className={`${field} resize-y`} />
      </label>
      {/* honeypot */}
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px] h-0 w-0 opacity-0" />
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" className="btn btn-primary" disabled={state === "sending"}>
          {state === "sending" ? t.sending : t.send} <Icon name="arrowRight" />
        </button>
        <p aria-live="polite" className={`text-sm font-semibold ${state === "error" ? "text-rose-deep" : "text-emerald-700"}`}>
          {state === "sent" ? t.sent : state === "error" ? t.error : ""}
        </p>
      </div>
    </form>
  );
}
