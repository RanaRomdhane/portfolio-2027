import { NextResponse, type NextRequest } from "next/server";

const LOCALES = ["en", "fr"];

/** Sends visitors without a locale in the URL to /en or /fr (saved choice first, then browser language). */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (LOCALES.some((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`))) return;

  const saved = request.cookies.get("locale")?.value;
  const accept = (request.headers.get("accept-language") || "").toLowerCase();
  const locale =
    saved && LOCALES.includes(saved)
      ? saved
      : accept.split(",").map((p) => p.trim().slice(0, 2)).find((l) => LOCALES.includes(l)) || "en";

  const url = request.nextUrl.clone();
  url.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!api|admin|_next|.*\\..*).*)"],
};
