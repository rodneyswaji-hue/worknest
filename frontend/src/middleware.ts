import { NextRequest, NextResponse } from "next/server";

const ROOT_HOSTNAMES = new Set([
  "worknest.app",
  "www.worknest.app",
  "localhost",
]);

export function middleware(req: NextRequest) {
  const host = req.headers.get("host") ?? "";
  const hostname = host.split(":")[0].replace(/^www\./, "");
  const url = req.nextUrl;

  // Skip static assets
  if (
    url.pathname.startsWith("/_next") ||
    url.pathname.startsWith("/favicon")
  ) {
    return NextResponse.next();
  }

  if (ROOT_HOSTNAMES.has(hostname)) {
    // Root domain: serve public pages normally
    return NextResponse.next();
  }

  // Subdomain detected → extract tenant slug
  const slug = hostname.split(".")[0];

  // Forward slug in header so server components can read it
  const res = NextResponse.next();
  res.headers.set("x-tenant-slug", slug);

  // Also pass it on the request so layouts can read via headers()
  const reqHeaders = new Headers(req.headers);
  reqHeaders.set("x-tenant-slug", slug);

  return NextResponse.next({ request: { headers: reqHeaders } });
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|api).*)"],
};
