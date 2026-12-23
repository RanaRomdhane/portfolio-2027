"use client";

import { useEffect } from "react";
import { apiHeaders, apiUrl } from "@/lib/paths";

/** Sends one anonymous "someone visited" ping per browser session (for the Telegram bot). */
export default function VisitPing() {
  useEffect(() => {
    const url = apiUrl("visit");
    if (!url) return;
    try {
      if (sessionStorage.getItem("visit_pinged")) return;
      sessionStorage.setItem("visit_pinged", "1");
      const visits = Number(localStorage.getItem("visits") || "0") + 1;
      localStorage.setItem("visits", String(visits));
      let referrer = "";
      try {
        referrer = document.referrer ? new URL(document.referrer).hostname : "";
      } catch {}
      const body = JSON.stringify({
        visits,
        referrer,
        path: location.pathname,
        lang: navigator.language,
        tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
      });
      setTimeout(() => {
        fetch(url, { method: "POST", headers: apiHeaders({ "Content-Type": "application/json" }), body, keepalive: true }).catch(() => {});
      }, 1500);
    } catch {
      /* never break the page */
    }
  }, []);
  return null;
}
