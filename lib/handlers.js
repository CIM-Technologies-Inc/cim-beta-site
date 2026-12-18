import { findInviteByCode, currentSession, newSession, sign, cookieHeader, clearCookie, NDA_VERSION, SESSION_SECONDS } from "./auth.js";

const json = (obj, status = 200, extra = {}) =>
  new Response(JSON.stringify(obj), { status, headers: { "content-type": "application/json", "cache-control": "no-store", ...extra } });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const clean = (s, max) => String(s || "").replace(/[\u0000-\u001f]/g, " ").trim().slice(0, max);

// ---- acceptance records (Supabase REST, service key; server side only) ----------
function sb() {
  const url = (process.env.SUPABASE_URL || "").replace(/\/+$/, "");
  const key = process.env.SUPABASE_SERVICE_KEY || "";
  return url && key ? { url, key } : null;
}
// Legacy service_role keys are JWTs (start with "eyJ") and go in both headers.
// New secret keys (start with "sb_secret_") are NOT JWTs and go in the apikey header only.
const sbHeaders = (k) => ({ apikey: k, ...(k.startsWith("eyJ") ? { Authorization: "Bearer " + k } : {}), "content-type": "application/json" });

async function hasAccepted(inviteKey) {
  const c = sb();
  if (!c) return false;
  try {
    const q = `${c.url}/rest/v1/beta_nda_acceptances?select=id&invite_key=eq.${encodeURIComponent(inviteKey)}&nda_version=eq.${encodeURIComponent(NDA_VERSION)}&limit=1`;
    const r = await fetch(q, { headers: sbHeaders(c.key) });
    if (!r.ok) return false;
    const rows = await r.json();
    return Array.isArray(rows) && rows.length > 0;
  } catch { return false; }
}

async function recordAcceptance(row) {
  const c = sb();
  if (!c) {
    if (process.env.ALLOW_UNRECORDED_ACCEPTANCE === "1") { console.warn("ACCEPTANCE (not stored):", JSON.stringify(row)); return true; }
    console.error("SUPABASE_URL / SUPABASE_SERVICE_KEY not set: cannot record acceptance");
    return false;
  }
  try {
    const r = await fetch(`${c.url}/rest/v1/beta_nda_acceptances`, {
      method: "POST", headers: { ...sbHeaders(c.key), Prefer: "return=minimal" }, body: JSON.stringify(row),
    });
    if (!r.ok) { console.error("record acceptance failed", r.status, await r.text()); return false; }
    return true;
  } catch (e) { console.error("record acceptance error", e); return false; }
}

// ---- handlers -------------------------------------------------------------------
export async function login(request) {
  if (request.method !== "POST") return json({ error: "method" }, 405);
  let body = {};
  try { body = await request.json(); } catch { /* ignore */ }
  const found = findInviteByCode(body.code);
  if (!found) { await sleep(700); return json({ ok: false, error: "That invitation code is not valid or has expired." }, 401); }
  const accepted = await hasAccepted(found.key);
  const token = sign(newSession({ key: found.key, inv: found.inv, accepted }));
  return json({ ok: true, accepted }, 200, { "set-cookie": cookieHeader(token, SESSION_SECONDS) });
}

export async function me(request) {
  const s = currentSession(request);
  if (!s) return json({ error: "invitation required" }, 401);
  return json({ company: s.inv.company, accepted: s.session.n === NDA_VERSION, version: NDA_VERSION });
}

export async function accept(request) {
  if (request.method !== "POST") return json({ error: "method" }, 405);
  const s = currentSession(request);
  if (!s) return json({ error: "invitation required" }, 401);
  let b = {};
  try { b = await request.json(); } catch { /* ignore */ }
  const name = clean(b.name, 120), title = clean(b.title, 120), email = clean(b.email, 200);
  if (!name || !title || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return json({ ok: false, error: "Please enter your full name, position and a valid work email." }, 400);
  if (b.agree !== true || b.authorized !== true) return json({ ok: false, error: "Please tick both boxes to continue." }, 400);

  const ip = (request.headers.get("x-forwarded-for") || "").split(",")[0].trim() || null;
  const ok = await recordAcceptance({
    invite_key: s.session.k, company: s.inv.company, signer_name: name, signer_title: title, signer_email: email,
    nda_version: NDA_VERSION, ip_address: ip, user_agent: clean(request.headers.get("user-agent"), 400),
  });
  if (!ok) return json({ ok: false, error: "We could not record your acceptance. Please try again, or contact hello@fusionedge.com." }, 503);

  const token = sign(newSession({ key: s.session.k, inv: s.inv, accepted: true }));
  return json({ ok: true }, 200, { "set-cookie": cookieHeader(token, SESSION_SECONDS) });
}

export async function logout() {
  return json({ ok: true }, 200, { "set-cookie": clearCookie() });
}
