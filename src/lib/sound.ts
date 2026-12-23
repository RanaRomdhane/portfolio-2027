"use client";

import { useSyncExternalStore } from "react";

const KEY = "bun_sound";
const listeners = new Set<() => void>();

function read(): boolean {
  try {
    return localStorage.getItem(KEY) !== "off";
  } catch {
    return true;
  }
}

export function setSound(on: boolean) {
  try {
    localStorage.setItem(KEY, on ? "on" : "off");
  } catch {
    /* private mode */
  }
  listeners.forEach((l) => l());
}

export function useSound(): boolean {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    read,
    () => true,
  );
}

/** Opens Bun's panel from anywhere (nav button, hero CTA). */
export function openGuide(tab: "chat" | "tour" = "chat") {
  window.dispatchEvent(new CustomEvent("guide:open", { detail: { tab } }));
}

import { apiHeaders, apiUrl } from "@/lib/paths";

/** Fire-and-forget engagement ping to Telegram (once per session per event). */
export function ping(event: "chat" | "tour_start" | "tour_done" | "cv", detail?: string) {
  const url = apiUrl("ping");
  if (!url) return;
  try {
    const k = `ping_${event}`;
    if (sessionStorage.getItem(k)) return;
    sessionStorage.setItem(k, "1");
  } catch {
    /* ignore */
  }
  fetch(url, {
    method: "POST",
    headers: apiHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({ event, detail }),
    keepalive: true,
  }).catch(() => {});
}
