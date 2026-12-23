import { empty, json, preflight } from "../_shared/http.ts";
import { BOTS, clean, clientIp, device, place, rateLimit, telegram } from "../_shared/server.ts";

const EVENTS: Record<string, string> = {
  chat: "💬 A visitor started chatting with Bun",
  tour_start: "🗺️ A visitor started the guided tour",
  tour_done: "🎉 A visitor finished the whole tour",
  cv: "📄 A visitor downloaded your CV",
};

/** One-off engagement events (chat started, tour finished, CV download) sent to Telegram. */
Deno.serve(async (req) => {
  const pre = preflight(req);
  if (pre) return pre;
  if (req.method !== "POST") return json({ error: "Method not allowed." }, { status: 405 });

  const ua = req.headers.get("user-agent") || "";
  let body: Record<string, unknown> = {};
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    /* ignore */
  }
  const event = clean(body.event, 20);
  if (!EVENTS[event] || BOTS.test(ua) || !rateLimit(`ping:${event}:${clientIp(req)}`, 2, 3_600_000)) {
    return empty(204);
  }
  const detail = clean(body.detail, 200);
  await telegram([EVENTS[event], detail ? `“${detail}”` : "", place(req), device(ua)].filter(Boolean).join("\n"));
  return empty(204);
});
