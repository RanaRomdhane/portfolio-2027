"use client";

/** One shared audio channel for Bun: tour lines, chat replies, and a browser-voice fallback. */

import { apiHeaders, apiUrl } from "@/lib/paths";

let audio: HTMLAudioElement | null = null;
let currentUrl: string | null = null;
let onChange: ((speaking: boolean) => void) | null = null;
let token = 0;

export function onSpeakingChange(cb: (speaking: boolean) => void) {
  onChange = cb;
}

export function stopSpeaking() {
  token++;
  if (audio) {
    audio.pause();
    audio.src = "";
  }
  if (currentUrl) URL.revokeObjectURL(currentUrl);
  currentUrl = null;
  if (typeof speechSynthesis !== "undefined") speechSynthesis.cancel();
  onChange?.(false);
}

function playSrc(src: string, my: number): Promise<boolean> {
  return new Promise((resolve) => {
    if (my !== token) return resolve(false);
    audio = audio || new Audio();
    audio.src = src;
    audio.onended = () => {
      onChange?.(false);
      resolve(true);
    };
    audio.onerror = () => resolve(false);
    onChange?.(true);
    audio.play().catch(() => {
      onChange?.(false);
      resolve(false);
    });
  });
}

function browserVoice(text: string, lang: string, my: number): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof speechSynthesis === "undefined" || my !== token) return resolve(false);
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang === "fr" ? "fr-FR" : "en-US";
    u.rate = 1.02;
    u.pitch = 1.15;
    u.onend = () => {
      onChange?.(false);
      resolve(true);
    };
    u.onerror = () => {
      onChange?.(false);
      resolve(false);
    };
    onChange?.(true);
    speechSynthesis.speak(u);
  });
}

/** Removes links and markdown so the voice reads only the sentence. */
export function speakable(text: string): string {
  return text
    .replace(/https?:\/\/\S+/g, "")
    .replace(/[*_#`>]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Speaks a line. Order: pre-generated mp3 (if given) → Rana's cloned voice via the Supabase Edge Function → browser voice.
 */
export async function speak(text: string, lang: string, preRendered?: string | null): Promise<void> {
  stopSpeaking();
  const my = ++token;
  if (preRendered && (await playSrc(preRendered, my))) return;
  if (my !== token) return;
  // Voice replies: pre-generated mp3 first, then the cloned voice via the tts Edge Function when an API backend is configured.
  try {
    onChange?.(true);
    const tts = apiUrl("tts");
    if (!tts) throw new Error("no-api");
    const res = await fetch(tts, {
      method: "POST",
      headers: apiHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({ text: speakable(text) }),
    });
    if (my !== token) return;
    if (res.ok) {
      const blob = await res.blob();
      if (my !== token) return;
      currentUrl = URL.createObjectURL(blob);
      if (await playSrc(currentUrl, my)) return;
    }
  } catch {
    /* fall through */
  }
  if (my !== token) return;
  await browserVoice(speakable(text), lang, my);
}
