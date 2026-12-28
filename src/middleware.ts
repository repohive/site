import { NextResponse, type NextRequest } from "next/server";
import { homepageReturnPath } from "./lib/homepage-return";
import { PLATFORM_URL } from "./lib/urls";

const coreUrl = (process.env.API_INTERNAL_URL || "http://api:8000").replace(/\/+$/, "");
const SESSION_COOKIE = "repohive_session";
const SESSION_SHAPE = /^rs_[a-f0-9]{32}_[A-Za-z0-9_-]{43}$/u;

function noStore(response: NextResponse) {
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

async function hasWorkspaceSession(request: NextRequest): Promise<boolean> {
  const cookies = request.cookies.getAll(SESSION_COOKIE);
  if (cookies.length !== 1 || !SESSION_SHAPE.test(cookies[0].value)) return false;
  const init: RequestInit = {
    method: "GET",
    headers: { Accept: "application/json", Cookie: `${SESSION_COOKIE}=${cookies[0].value}` },
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(2000),
  };
  try {
    let response = await fetch(`${coreUrl}/api/v1/auth/session`, init);
    if (response.status === 404) {
      // Older self-hosted Core builds have no compact session route.
      response = await fetch(`${coreUrl}/api/v1/auth/me`, init);
      if (response.status !== 200) return false;
      const me = await response.json();
      return me?.access_token === null && Boolean(me?.user?.id) && Boolean(me?.tenant?.id) &&
        me.user.id !== "00000000-0000-0000-0000-000000000000";
    }
    if (response.status !== 200) return false;
    const session = await response.json();
    return typeof session?.user_id === "string" && typeof session?.tenant_id === "string" &&
      session.user_id !== "00000000-0000-0000-0000-000000000000";
  } catch {
    // The marketing page stays public when session verification is unavailable.
    return false;
  }
}

export async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (request.method !== "GET" && request.method !== "HEAD") return NextResponse.next();

  if (pathname === "/login" || pathname === "/signup") {
    return noStore(NextResponse.redirect(PLATFORM_URL + pathname + search, 307));
  }

  if (pathname === "/") {
    const path = homepageReturnPath(search);
    // ?redirect=false keeps the public homepage without any session lookup.
    if (path !== null && request.cookies.has(SESSION_COOKIE) && await hasWorkspaceSession(request)) {
      return noStore(NextResponse.redirect(PLATFORM_URL + path, 307));
    }
    // The homepage answer depends on the session cookie, so neither browsers nor
    // shared caches may reuse an anonymous 200 for a later signed-in visit.
    return noStore(NextResponse.next());
  }
  return NextResponse.next();
}

export const config = { matcher: ["/", "/login", "/signup"] };
