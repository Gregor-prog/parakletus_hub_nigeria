import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/admin/session";
import { DATAROOM_COOKIE, verifyInvite } from "@/lib/dataroom/invite";

/**
 * Host-based routing (Next 16 "proxy", formerly middleware; runs on Node).
 *
 *   gsi.<domain>    →  /gsi/*   (and the same for trca. and ttc.)
 *   admin.<domain>  →  /admin/*   (signed-in only, except /login)
 *   <domain>/admin  →  404        (the console only exists on its subdomain)
 *   dataroom.<domain> → /dataroom/* (investor data room; a valid invite cookie
 *                                  is required except on /enter)
 *   <domain>/dataroom → 404
 *
 * Locally: http://gsi.localhost:3002, http://admin.localhost:3002 and
 * http://dataroom.localhost:3002
 */

/** Public landing pages with a subdomain of their own: app/<name>. */
const SITES = ["gsi", "trca", "ttc"];

// Public files (logos, favicon) are served as-is on every host.
const PUBLIC_FILE = /\.[a-z0-9]+$/i;

const ADMIN_HEADERS: Record<string, string> = {
  "X-Robots-Tag": "noindex, nofollow, noarchive",
  "Cache-Control": "no-store, max-age=0",
  "X-Frame-Options": "DENY",
  "Content-Security-Policy": "frame-ancestors 'none'",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
};

function withAdminHeaders(res: NextResponse): NextResponse {
  for (const [k, v] of Object.entries(ADMIN_HEADERS)) res.headers.set(k, v);
  if (process.env.NODE_ENV === "production") {
    res.headers.set("Strict-Transport-Security", "max-age=63072000; includeSubDomains");
  }
  return res;
}

function isAdminPath(pathname: string) {
  return pathname === "/admin" || pathname.startsWith("/admin/") || pathname.startsWith("/api/admin");
}

function isDataRoomPath(pathname: string) {
  return pathname === "/dataroom" || pathname.startsWith("/dataroom/");
}

/** dataroom.<domain>: only /enter is open; everything else needs a valid, unrevoked invite. */
function dataRoomHost(request: NextRequest): NextResponse {
  const { pathname } = request.nextUrl;
  if (PUBLIC_FILE.test(pathname) && !pathname.startsWith("/api/")) return NextResponse.next();
  if (pathname.startsWith("/api/")) return withAdminHeaders(new NextResponse(null, { status: 404 }));

  // Keep URLs clean: /dataroom/x → /x
  if (isDataRoomPath(pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.slice("/dataroom".length) || "/";
    return NextResponse.redirect(url);
  }

  const url = request.nextUrl.clone();
  if (pathname === "/enter") {
    url.pathname = "/dataroom/enter";
    return withAdminHeaders(NextResponse.rewrite(url));
  }

  const check = verifyInvite(request.cookies.get(DATAROOM_COOKIE)?.value);
  if (!check.ok) {
    url.pathname = "/dataroom/ended";
    url.search = check.reason === "missing" ? "" : `?r=${check.reason}`;
    return withAdminHeaders(NextResponse.rewrite(url, { status: 401 }));
  }

  url.pathname = pathname === "/" ? "/dataroom" : `/dataroom${pathname}`;
  return withAdminHeaders(NextResponse.rewrite(url));
}

export function proxy(request: NextRequest) {
  const host = (request.headers.get("host") ?? "").toLowerCase();
  const { pathname } = request.nextUrl;

  // ── admin.<domain> ──────────────────────────────────────────────
  if (host.startsWith("admin.")) {
    if (PUBLIC_FILE.test(pathname) && !pathname.startsWith("/api/")) return NextResponse.next();

    const session = verifySessionToken(request.cookies.get(SESSION_COOKIE)?.value);

    if (pathname.startsWith("/api/")) {
      if (!pathname.startsWith("/api/admin/")) return withAdminHeaders(new NextResponse(null, { status: 404 }));
      if (!session) return withAdminHeaders(NextResponse.json({ error: "unauthorized" }, { status: 401 }));
      return withAdminHeaders(NextResponse.next());
    }

    // Keep URLs clean on the subdomain: /admin/x → /x
    if (pathname === "/admin" || pathname.startsWith("/admin/")) {
      const url = request.nextUrl.clone();
      url.pathname = pathname.slice("/admin".length) || "/";
      return NextResponse.redirect(url);
    }

    if (pathname === "/login") {
      if (session) {
        const url = request.nextUrl.clone();
        url.pathname = "/";
        url.search = "";
        return NextResponse.redirect(url);
      }
    } else if (!session) {
      const url = request.nextUrl.clone();
      url.pathname = "/login";
      url.search = "";
      if (pathname !== "/") url.searchParams.set("next", pathname + request.nextUrl.search);
      return withAdminHeaders(NextResponse.redirect(url));
    }

    const url = request.nextUrl.clone();
    url.pathname = pathname === "/" ? "/admin" : `/admin${pathname}`;
    return withAdminHeaders(NextResponse.rewrite(url));
  }

  // ── dataroom.<domain> ───────────────────────────────────────────
  if (host.startsWith("dataroom.")) return dataRoomHost(request);

  // ── every other host: the console and data room do not exist here ─
  if (isAdminPath(pathname) || isDataRoomPath(pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = "/__not-found";
    return NextResponse.rewrite(url, { status: 404 });
  }

  // ── gsi., trca. and ttc.<domain> ────────────────────────────────
  const site = SITES.find((s) => host.startsWith(`${s}.`));
  if (site) {
    // Shared files, the signup route and Vercel's own paths are the same on every host.
    if (PUBLIC_FILE.test(pathname) || pathname.startsWith("/api/") || pathname.startsWith("/_")) return NextResponse.next();
    const url = request.nextUrl.clone();
    // Keep URLs clean: /trca/register → /register
    if (pathname === `/${site}` || pathname.startsWith(`/${site}/`)) {
      url.pathname = pathname.slice(site.length + 1) || "/";
      return NextResponse.redirect(url);
    }
    url.pathname = pathname === "/" ? `/${site}` : `/${site}${pathname}`;
    return NextResponse.rewrite(url);
  }

  // ── <domain>/trca → trca.<domain>, so each site has one address ──
  // Only on the real domain: previews and localhost keep the plain paths.
  const root = host.match(/^(?:www\.)?(parakletushub\.com)$/)?.[1];
  const named = root && !PUBLIC_FILE.test(pathname) && SITES.find((s) => pathname === `/${s}` || pathname.startsWith(`/${s}/`));
  if (named) {
    const to = new URL(`https://${named}.${root}`);
    to.pathname = pathname.slice(named.length + 1) || "/";
    to.search = request.nextUrl.search;
    return NextResponse.redirect(to);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon).*)"],
};
