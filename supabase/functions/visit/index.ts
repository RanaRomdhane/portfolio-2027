import { empty, json, preflight } from "../_shared/http.ts";
import { BOTS, clean, clientIp, device, place, rateLimit, telegram } from "../_shared/server.ts";

/** Quietly tells Rana (on Telegram) that someone opened the portfolio. Nothing is stored. */
Deno.serve(async (req) => {
  const pre = preflight(req);
  if (pre) return pre;
  if (req.method !== "POST") return json({ error: "Method not allowed." }, { status: 405 });

  const ua = req.headers.get("user-agent") || "";
  if (BOTS.test(ua) || !rateLimit(`visit:${clientIp(req)}`, 3, 3_600_000)) return empty(204);

  let body: Record<string, unknown> = {};
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    /* empty body is fine */
  }
  const visits = Number(body.visits) || 1;
  const text = [
    "🐇 Someone hopped onto your portfolio!",
    place(req),
    device(ua),
    `🔗 From: ${clean(body.referrer) || "Direct link"}`,
    `📄 Page: ${clean(body.path, 80) || "/"}`,
    visits > 1 ? `💞 Returning visitor (visit #${visits})` : "✨ First visit",
    clean(body.lang, 20) ? `🗣️ Language: ${clean(body.lang, 20)}` : "",
    clean(body.tz, 60) ? `🕒 Time zone: ${clean(body.tz, 60)}` : "",
  ]
    .filter(Boolean)
    .join("\n");
  await telegram(text);
  return empty(204);
});
