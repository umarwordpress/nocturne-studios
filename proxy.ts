import { NextResponse, type NextRequest } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

// One deployment serves three hosts (see README → Deploy). When the site and app URLs
// share a host (local dev), host routing is skipped and everything works on one origin.
const siteHost = host(process.env.NEXT_PUBLIC_SITE_URL);
const appHost = host(process.env.NEXT_PUBLIC_APP_URL);
const apiHost = host(process.env.NEXT_PUBLIC_API_URL);
const split = Boolean(siteHost && appHost && siteHost !== appHost);

const APP_PREFIXES = ["/creator", "/brand", "/admin", "/login", "/register", "/verify-email", "/forgot-password", "/reset-password", "/welcome", "/onboarding"];
const PRIVATE_PREFIXES = ["/creator", "/brand", "/admin", "/onboarding"];

function host(url?: string) {
  try {
    return url ? new URL(url).host : null;
  } catch {
    return null;
  }
}
const starts = (path: string, prefixes: string[]) => prefixes.some((p) => path === p || path.startsWith(p + "/"));

export function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const reqHost = req.headers.get("host");

  if (split) {
    const isApp = starts(pathname, APP_PREFIXES);
    if (reqHost === apiHost && !pathname.startsWith("/api/")) {
      return new NextResponse("Not found", { status: 404 });
    }
    if (reqHost === siteHost && isApp) {
      return NextResponse.redirect(new URL(pathname + search, process.env.NEXT_PUBLIC_APP_URL));
    }
    if (reqHost === appHost && !isApp && !pathname.startsWith("/api/")) {
      // The app host's root goes to sign-in; marketing pages live on the main site.
      if (pathname === "/") return NextResponse.redirect(new URL("/login", req.url));
      return NextResponse.redirect(new URL(pathname + search, process.env.NEXT_PUBLIC_SITE_URL));
    }
  }

  // Fast path only: no session cookie means no point rendering a private page.
  // Real authorization happens in lib/session.ts on every request.
  if (starts(pathname, PRIVATE_PREFIXES) && !getSessionCookie(req)) {
    const login = new URL("/login", req.url);
    login.searchParams.set("next", pathname);
    return NextResponse.redirect(login);
  }
  return NextResponse.next();
}

export const config = {
  // Skip static files and Next internals.
  matcher: ["/((?!_next/|favicon.ico|.*\\.(?:png|jpg|jpeg|svg|webp|ico|txt|xml)$).*)"],
};
