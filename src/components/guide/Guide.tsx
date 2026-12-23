"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Dict, Locale } from "@/i18n";
import { apiHeaders, apiUrl, normalizePathname } from "@/lib/paths";
import { ping, useSound } from "@/lib/sound";
import BunnySvg from "../BunnySvg";
import Icon from "../Icon";
import { onSpeakingChange, speak, stopSpeaking } from "./voice";

type Msg = { role: "user" | "assistant"; content: string };
type Stop = { section: string; text: string; audio: string | null };

const URL_RE = /https?:\/\/[^\s)]+/g;

export default function Guide({
  locale,
  t,
  stops,
  idleVideo,
  talkVideo,
}: {
  locale: Locale;
  t: Dict["guide"];
  stops: Stop[];
  idleVideo: string | null;
  talkVideo: string | null;
}) {
  const chatUrl = apiUrl("chat");
  const sttUrl = apiUrl("stt");
  const chatOn = !!chatUrl;
  const sound = useSound();
  const router = useRouter();
  const pathname = normalizePathname(usePathname());
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<"tour" | "chat">(chatOn ? "chat" : "tour");
  const [bubble, setBubble] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [step, setStep] = useState(-1);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [rec, setRec] = useState<"idle" | "rec" | "stt">("idle");
  const [err, setErr] = useState("");
  const recorder = useRef<MediaRecorder | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => onSpeakingChange(setSpeaking), []);
  useEffect(() => {
    if (!sound) stopSpeaking();
  }, [sound]);

  // Greeting bubble once per session, after the intro.
  useEffect(() => {
    let seen = false;
    try {
      seen = !!sessionStorage.getItem("bun_greeted");
    } catch {}
    if (seen) return;
    const show = () =>
      setTimeout(() => {
        setBubble(true);
        try {
          sessionStorage.setItem("bun_greeted", "1");
        } catch {}
      }, 1800);
    let timer: ReturnType<typeof setTimeout> | undefined;
    if (document.documentElement.classList.contains("intro-seen") || !document.querySelector(".intro")) timer = show();
    const onIntro = () => (timer = show());
    addEventListener("intro:done", onIntro);
    return () => {
      clearTimeout(timer);
      removeEventListener("intro:done", onIntro);
    };
  }, []);

  // Open from anywhere (nav, hero button).
  useEffect(() => {
    const onOpen = (e: Event) => {
      const tabWanted = (e as CustomEvent<{ tab: "chat" | "tour" }>).detail?.tab ?? "chat";
      setBubble(false);
      setOpen(true);
      if (tabWanted === "tour" || !chatOn) startTour();
      else {
        setTab("chat");
        setTimeout(() => inputRef.current?.focus(), 50);
      }
    };
    addEventListener("guide:open", onOpen);
    return () => removeEventListener("guide:open", onOpen);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [msgs]);

  // ---------- tour ----------
  const goStep = useCallback(
    (i: number) => {
      document.querySelectorAll("[data-tour-active]").forEach((el) => el.removeAttribute("data-tour-active"));
      if (i < 0 || i >= stops.length) {
        setStep(-1);
        stopSpeaking();
        return;
      }
      setStep(i);
      const s = stops[i];
      const el = document.getElementById(s.section);
      if (!el && pathname !== `/${locale}`) {
        router.push(`/${locale}#${s.section}`);
      } else if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
        if (s.section !== "top") el.setAttribute("data-tour-active", "true");
      }
      if (sound) speak(s.text, locale, s.audio);
      if (i === stops.length - 1) ping("tour_done");
    },
    [stops, sound, locale, pathname, router],
  );

  function startTour() {
    setTab("tour");
    ping("tour_start");
    goStep(0);
  }

  // ---------- chat ----------
  async function send(text: string) {
    const q = text.trim();
    if (!q || busy) return;
    setErr("");
    if (!msgs.length) ping("chat", q.slice(0, 160));
    const next: Msg[] = [...msgs, { role: "user", content: q }];
    setMsgs([...next, { role: "assistant", content: "" }]);
    setInput("");
    setBusy(true);
    stopSpeaking();
    let reply = "";
    try {
      if (!chatUrl) throw new Error("offline");
      const res = await fetch(chatUrl, {
        method: "POST",
        headers: apiHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({ messages: next }),
      });
      if (!res.ok || !res.body) {
        const j = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(j.error || "error");
      }
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        reply += dec.decode(value, { stream: true });
        setMsgs([...next, { role: "assistant", content: reply }]);
      }
      if (sound && reply.trim()) speak(reply, locale);
    } catch (e) {
      setMsgs(next);
      setErr(t.errAnswer);
    } finally {
      setBusy(false);
    }
  }

  async function toggleMic() {
    if (rec === "rec") {
      recorder.current?.stop();
      return;
    }
    if (rec !== "idle") return;
    setErr("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      const chunks: Blob[] = [];
      mr.ondataavailable = (e) => e.data.size && chunks.push(e.data);
      mr.onstop = async () => {
        stream.getTracks().forEach((tr) => tr.stop());
        setRec("stt");
        try {
          if (!sttUrl) throw new Error("offline");
          const fd = new FormData();
          fd.append("audio", new Blob(chunks, { type: mr.mimeType || "audio/webm" }), "voice.webm");
          const res = await fetch(sttUrl, { method: "POST", headers: apiHeaders(), body: fd });
          const j = (await res.json()) as { text?: string; error?: string };
          if (j.text) await send(j.text);
          else setErr(t.errHear);
        } catch {
          setErr(t.errHear);
        } finally {
          setRec("idle");
        }
      };
      recorder.current = mr;
      mr.start();
      setRec("rec");
      setTimeout(() => mr.state === "recording" && mr.stop(), 30_000);
    } catch {
      setErr(t.errMic);
    }
  }

  const avatar = (size: string) => (
    <span className={`relative block overflow-hidden rounded-full bg-blush ${size}`}>
      {idleVideo || talkVideo ? (
        <>
          {idleVideo && (
            <video src={idleVideo} autoPlay loop muted playsInline className={`absolute inset-0 h-full w-full object-cover transition-opacity ${speaking && talkVideo ? "opacity-0" : "opacity-100"}`} />
          )}
          {talkVideo && (
            <video src={talkVideo} autoPlay loop muted playsInline className={`absolute inset-0 h-full w-full object-cover transition-opacity ${speaking || !idleVideo ? "opacity-100" : "opacity-0"}`} />
          )}
        </>
      ) : (
        <BunnySvg bust talking={speaking} className="h-full w-full translate-y-1" />
      )}
    </span>
  );

  return (
    <div className="fixed bottom-4 right-4 z-[60] flex flex-col items-end gap-3 sm:bottom-6 sm:right-6">
      {/* greeting bubble */}
      {bubble && !open && (
        <div className="card relative w-[min(300px,calc(100vw-32px))] p-4 text-[15px] leading-snug" role="dialog" aria-label={t.name}>
          <p>{t.greet}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              className="btn btn-primary !min-h-9 !px-4 !text-sm"
              onClick={() => {
                setBubble(false);
                setOpen(true);
                startTour();
              }}
            >
              {t.tour}
            </button>
            {chatOn && (
              <button
                className="btn btn-ghost !min-h-9 !px-4 !text-sm"
                onClick={() => {
                  setBubble(false);
                  setOpen(true);
                  setTab("chat");
                }}
              >
                {t.ask}
              </button>
            )}
            <button className="px-2 text-sm font-semibold text-muted underline" onClick={() => setBubble(false)}>
              {t.later}
            </button>
          </div>
          <span className="absolute -bottom-2 right-8 h-4 w-4 rotate-45 border-b border-r border-line bg-white" />
        </div>
      )}

      {/* panel */}
      {open && (
        <section
          aria-label={`${t.name}, Rana's assistant`}
          className="card flex h-[min(560px,calc(100dvh-120px))] w-[min(390px,calc(100vw-24px))] flex-col overflow-hidden !shadow-[0_24px_60px_-20px_rgba(59,35,64,.45)]"
        >
          <header className="flex items-center gap-3 border-b border-line bg-blush/40 px-4 py-3">
            {avatar("h-11 w-11")}
            <div className="mr-auto leading-tight">
              <p className="font-[family-name:var(--font-display)] text-lg font-semibold">{t.name}</p>
              <p className="text-xs text-muted">{speaking ? t.speaking : t.twin}</p>
            </div>
            {speaking && (
              <button onClick={stopSpeaking} className="chip !text-xs" aria-label={t.stop}>
                <Icon name="stop" size={12} /> {t.stop}
              </button>
            )}
            <button onClick={() => { setOpen(false); goStep(-1); }} className="grid h-9 w-9 place-items-center rounded-full hover:bg-white" aria-label={t.close}>
              <Icon name="x" />
            </button>
          </header>
          {chatOn && (
            <div className="flex gap-1 border-b border-line p-1.5" role="tablist">
              {(["tour", "chat"] as const).map((k) => (
                <button
                  key={k}
                  role="tab"
                  aria-selected={tab === k}
                  onClick={() => (k === "tour" ? (step < 0 ? startTour() : setTab("tour")) : setTab("chat"))}
                  className={`flex-1 rounded-full py-1.5 text-sm font-bold transition ${tab === k ? "bg-ink text-white" : "text-muted hover:bg-blush/50"}`}
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Icon name={k === "tour" ? "map" : "chat"} size={15} /> {k === "tour" ? t.tour : t.ask}
                  </span>
                </button>
              ))}
            </div>
          )}

          {tab === "tour" ? (
            <div className="flex flex-1 flex-col p-5">
              <div className="mb-3 flex gap-1.5" aria-hidden>
                {stops.map((_, i) => (
                  <span key={i} className={`h-1.5 flex-1 rounded-full ${i <= step ? "bg-rose" : "bg-line"}`} />
                ))}
              </div>
              <p className="flex-1 text-[16px] leading-relaxed" aria-live="polite">
                {step >= 0 ? stops[step].text : t.greet}
              </p>
              <div className="mt-4 flex items-center gap-2">
                <button className="btn btn-ghost !min-h-10 !px-4 !text-sm" disabled={step <= 0} onClick={() => goStep(step - 1)}>
                  <Icon name="arrowLeft" size={15} /> {t.prev}
                </button>
                <span className="mx-auto text-sm text-muted tabular-nums">
                  {Math.max(step + 1, 0)} / {stops.length}
                </span>
                {step < stops.length - 1 ? (
                  <button className="btn btn-primary !min-h-10 !px-4 !text-sm" onClick={() => goStep(step + 1)}>
                    {t.next} <Icon name="arrowRight" size={15} />
                  </button>
                ) : (
                  <button
                    className="btn btn-primary !min-h-10 !px-4 !text-sm"
                    onClick={() => {
                      goStep(-1);
                      if (chatOn) setTab("chat");
                      else setOpen(false);
                    }}
                  >
                    {t.done}
                  </button>
                )}
              </div>
            </div>
          ) : (
            <>
              <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto p-4" aria-live="polite">
                {!msgs.length && (
                  <div>
                    <p className="text-[15px] text-muted">{t.greet}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {t.suggestions.map((s) => (
                        <button key={s} onClick={() => send(s)} className="chip !whitespace-normal !text-left hover:!bg-blush">
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                {msgs.map((m, i) => {
                  const links = m.role === "assistant" ? m.content.match(URL_RE) ?? [] : [];
                  const text = m.role === "assistant" ? m.content.replace(URL_RE, "").trim() : m.content;
                  return (
                    <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                      <div
                        className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-[15px] leading-relaxed ${
                          m.role === "user" ? "rounded-br-md bg-ink text-white" : "rounded-bl-md bg-blush/50"
                        }`}
                      >
                        {text || (busy && i === msgs.length - 1 ? <span className="animate-pulse">{t.thinking}</span> : null)}
                        {links.length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {links.map((l) => (
                              <a key={l} href={l} target="_blank" rel="noreferrer" className="chip !bg-white !text-xs no-underline">
                                <Icon name="external" size={12} /> {new URL(l).hostname.replace("www.", "")}
                              </a>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
                {err && <p className="text-sm font-semibold text-rose-deep">{err}</p>}
              </div>
              <form
                className="flex items-end gap-2 border-t border-line p-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  send(input);
                }}
              >
                <label className="sr-only" htmlFor="bun-input">
                  {t.placeholder}
                </label>
                <textarea
                  id="bun-input"
                  ref={inputRef}
                  rows={1}
                  value={input}
                  maxLength={600}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      send(input);
                    }
                  }}
                  placeholder={rec === "rec" ? t.listening : t.placeholder}
                  className="max-h-28 min-h-11 flex-1 resize-none rounded-2xl border border-line px-3.5 py-2.5 text-[16px] outline-none focus:border-rose"
                />
                <button
                  type="button"
                  onClick={toggleMic}
                  aria-pressed={rec === "rec"}
                  aria-label={t.mic}
                  title={t.mic}
                  className={`grid h-11 w-11 shrink-0 place-items-center rounded-full border text-lg transition ${
                    rec === "rec" ? "animate-pulse border-rose bg-rose text-white" : "border-line bg-white"
                  }`}
                >
                  {rec === "stt" ? "…" : <Icon name="mic" />}
                </button>
                <button type="submit" disabled={busy || !input.trim()} className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-ink text-white disabled:opacity-40" aria-label={t.send}>
                  <Icon name="arrowUp" />
                </button>
              </form>
              <p className="px-4 pb-2 text-[11px] text-muted">{t.disclaimer}</p>
            </>
          )}
        </section>
      )}

      {/* floating avatar */}
      <button
        type="button"
        onClick={() => {
          setBubble(false);
          setOpen((o) => !o);
        }}
        aria-expanded={open}
        aria-label={`${t.name}: ${chatOn ? t.ask : t.tour}`}
        className="group relative rounded-full border-4 border-white shadow-[0_10px_30px_-8px_rgba(232,102,143,.6)] transition hover:-translate-y-1"
        data-cursor="hi!"
      >
        {avatar("h-16 w-16 sm:h-[72px] sm:w-[72px]")}
        {speaking && <span className="absolute -inset-1 -z-10 animate-ping rounded-full bg-rose/40" />}
        <span className="absolute -right-0.5 -top-0.5 h-3.5 w-3.5 rounded-full border-2 border-white bg-[#4fbf8f]" aria-hidden />
      </button>
    </div>
  );
}
