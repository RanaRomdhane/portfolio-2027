import { clean, clientIp, place, rateLimit, telegram } from "@/lib/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Contact form → Telegram. Has a honeypot field and a rate limit. */
export async function POST(req: Request) {
  if (!rateLimit(`contact:${clientIp(req)}`, 4, 3_600_000)) {
    return Response.json({ ok: false, error: "rate_limited" }, { status: 429 });
  }
  let body: Record<string, unknown> = {};
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return Response.json({ ok: false }, { status: 400 });
  }
  // Honeypot: real people never fill this hidden field.
  if (clean(body.website)) return Response.json({ ok: true });

  const name = clean(body.name, 80);
  const email = clean(body.email, 120);
  const message = typeof body.message === "string" ? body.message.replace(/[<>]/g, "").trim().slice(0, 2000) : "";
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || message.length < 2) {
    return Response.json({ ok: false, error: "invalid" }, { status: 400 });
  }
  const ok = await telegram(`💌 New message from your portfolio\n👤 ${name}\n✉️ ${email}\n${place(req)}\n\n${message}`);
  return Response.json({ ok }, { status: ok ? 200 : 502 });
}
