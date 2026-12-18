// Invitation gate. Runs before every request.
//  1. No valid invite session            -> login page (or 401 for /api)
//  2. Valid session, NDA not accepted    -> /accept (the agreement "modal" page)
//  3. Valid session + current NDA        -> the page
import { currentSession, NDA_VERSION } from "./lib/auth.js";

// Pass the request through. Prefer Vercel's helper; fall back to the documented header.
async function next() {
  try {
    const m = await import("@vercel/functions");
    if (typeof m.next === "function") return m.next();
  } catch { /* package not installed: use fallback */ }
  return new Response(null, { headers: { "x-middleware-next": "1" } });
}

const PUBLIC = new Set(["/login", "/login.html", "/api/login", "/robots.txt", "/favicon.ico", "/assets/site.css", "/assets/gate.js"]);
// Reachable after login but before accepting the NDA:
const PRE_NDA = new Set(["/accept", "/accept.html", "/api/accept", "/api/me", "/api/logout", "/terms", "/terms.html"]);

// Source files that must never be served as static downloads, even to invited users.
const HIDDEN = [/^\/lib(\/|$)/, /^\/legal(\/|$)/, /^\/middleware\.js$/, /^\/package(-lock)?\.json$/, /^\/vercel\.json$/, /^\/api\/[^/]+\.js$/];

export const config = {}; // no matcher: run on every path

export default async function middleware(request) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, "") || "/";

  if (HIDDEN.some((re) => re.test(path))) return new Response("Not found", { status: 404 });
  if (PUBLIC.has(path)) return next();

  const s = currentSession(request);
  const isApi = path.startsWith("/api/");

  if (!s) {
    if (isApi) return new Response(JSON.stringify({ error: "invitation required" }), { status: 401, headers: { "content-type": "application/json", "cache-control": "no-store" } });
    const to = new URL("/login", url);
    if (path !== "/") to.searchParams.set("next", path + url.search);
    return Response.redirect(to, 302);
  }

  if (s.session.n !== NDA_VERSION && !PRE_NDA.has(path)) {
    if (isApi) return new Response(JSON.stringify({ error: "agreement not accepted" }), { status: 403, headers: { "content-type": "application/json" } });
    const to = new URL("/accept", url);
    if (path !== "/") to.searchParams.set("next", path + url.search);
    return Response.redirect(to, 302);
  }
  return next();
}
