import { revalidatePath } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import { env } from "@/lib/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Called by the admin editor after saving, so the blog updates right away. Only the admin can call it. */
export async function POST(req: Request) {
  const token = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  const url = env("NEXT_PUBLIC_SUPABASE_URL");
  const anon = env("NEXT_PUBLIC_SUPABASE_ANON_KEY");
  const admin = env("ADMIN_EMAIL").toLowerCase();
  if (!token || !url || !anon || !admin) return Response.json({ ok: false }, { status: 401 });

  const { data } = await createClient(url, anon, { auth: { persistSession: false } }).auth.getUser(token);
  if ((data.user?.email || "").toLowerCase() !== admin) return Response.json({ ok: false }, { status: 403 });

  for (const l of ["en", "fr"]) {
    revalidatePath(`/${l}`);
    revalidatePath(`/${l}/blog`);
  }
  revalidatePath("/[locale]/blog/[slug]", "page");
  return Response.json({ ok: true });
}
