// Shared helpers for the invitation gate. Used by middleware.js and api/index.js.
// No third-party packages: Node's built-in crypto only.
import { createHmac, createHash, timingSafeEqual } from "node:crypto";
import { VERSION as NDA_VERSION } from "../legal/content.mjs";

export { NDA_VERSION };
export const COOKIE = "cim_beta";
export const SESSION_SECONDS = 7 * 24 * 3600; // 7 days, capped by the invite's own expiry

const b64u = (buf) => Buffer.from(buf).toString("base64url");
const sha = (s) => createHash("sha256").update(s).digest("hex");

function secret() {
  const s = process.env.ACCESS_SECRET || "";
  if (s.length < 32) throw new Error("ACCESS_SECRET must be set (32+ characters)");
  return s;
}

// ---- invites -------------------------------------------------------------
// INVITES env var: JSON object  { "<code>": { "company": "Acme Builders", "expires": "2027-01-31" } }
// Codes are never put in the cookie: only the first 16 hex chars of their SHA-256.
let _cache = { raw: null, map: null };
export function invites() {
  const raw = process.env.INVITES || "{}";
  if (_cache.raw === raw) return _cache.map;
  let obj = {};
  try { obj = JSON.parse(raw); } catch { obj = {}; }
  const map = new Map();
  for (const [code, v] of Object.entries(obj)) {
    if (!v || !v.company) continue;
    map.set(sha(code.trim().toUpperCase()).slice(0, 16), { company: String(v.company), expires: v.expires || null });
  }
  _cache = { raw, map };
  return map;
}

export function inviteActive(inv, now = Date.now()) {
  if (!inv) return false;
  if (!inv.expires) return true;
  const end = Date.parse(inv.expires + "T23:59:59Z");
  return Number.isFinite(end) && now <= end;
}

export function findInviteByCode(code) {
  const key = sha(String(code || "").trim().toUpperCase()).slice(0, 16);
  const inv = invites().get(key);
  return inviteActive(inv) ? { key, inv } : null;
}

// ---- signed session cookie ----------------------------------------------
export function sign(payload) {
  const body = b64u(JSON.stringify(payload));
  const mac = createHmac("sha256", secret()).update(body).digest("base64url");
  return body + "." + mac;
}

export function verify(token) {
  if (!token || token.indexOf(".") < 0) return null;
  const [body, mac] = token.split(".");
  let expect;
  try { expect = createHmac("sha256", secret()).update(body).digest("base64url"); } catch { return null; }
  const a = Buffer.from(mac), b = Buffer.from(expect);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  let p;
  try { p = JSON.parse(Buffer.from(body, "base64url").toString("utf8")); } catch { return null; }
  if (!p || typeof p.e !== "number" || Date.now() / 1000 > p.e) return null;
  return p;
}

export function readCookie(request, name = COOKIE) {
  const h = request.headers.get("cookie") || "";
  for (const part of h.split(";")) {
    const i = part.indexOf("=");
    if (i > 0 && part.slice(0, i).trim() === name) return decodeURIComponent(part.slice(i + 1).trim());
  }
  return null;
}

// Returns { session, inv } only if the cookie is genuine AND the invite is still active.
export function currentSession(request) {
  const p = verify(readCookie(request));
  if (!p) return null;
  const inv = invites().get(p.k);
  if (!inviteActive(inv)) return null; // revoked or expired
  return { session: p, inv };
}

export function newSession({ key, inv, accepted }) {
  let e = Math.floor(Date.now() / 1000) + SESSION_SECONDS;
  if (inv.expires) {
    const end = Math.floor(Date.parse(inv.expires + "T23:59:59Z") / 1000);
    if (Number.isFinite(end)) e = Math.min(e, end);
  }
  return { k: key, c: inv.company, e, n: accepted ? NDA_VERSION : null };
}

export function cookieHeader(token, maxAgeSeconds) {
  return `${COOKIE}=${encodeURIComponent(token)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAgeSeconds}`;
}
export const clearCookie = () => `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`;

export function safeNext(n) {
  return typeof n === "string" && n.startsWith("/") && !n.startsWith("//") && !n.startsWith("/api/") ? n : "/";
}
