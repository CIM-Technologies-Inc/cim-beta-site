// Local test of the invitation gate logic (no network, no Vercel needed).  Run: node tools/test-gate.mjs
process.env.ACCESS_SECRET = "x".repeat(40);
process.env.ALLOW_UNRECORDED_ACCEPTANCE = "1";
process.env.INVITES = JSON.stringify({
  "CIM-AAAA-BBBB": { company: "Alpha Builders", expires: "2999-01-01" },
  "CIM-OLD0-0000": { company: "Old Co", expires: "2000-01-01" },
});
const { default: mw } = await import("../middleware.js");
const H = await import("../lib/handlers.js");
const A = await import("../lib/auth.js");
let fails = 0;
const ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) fails++; };
const U = (p) => "https://beta.example.com" + p;
const req = (p, o = {}) => new Request(U(p), o);
const cookieOf = (res) => (res.headers.get("set-cookie") || "").split(";")[0];
const post = (p, body, cookie) => new Request(U(p), { method: "POST", headers: { "content-type": "application/json", ...(cookie ? { cookie } : {}) }, body: JSON.stringify(body) });
const passes = (r) => r.headers.get("x-middleware-next") === "1" || (r.status === 200 && !r.headers.get("location"));
const loc = (r) => r.headers.get("location") || "";

ok(passes(await mw(req("/login"))), "login page is public");
ok(passes(await mw(req("/robots.txt"))), "robots.txt is public");
let r = await mw(req("/"));            ok(r.status === 302 && loc(r).endsWith("/login"), "no cookie: / redirects to /login");
r = await mw(req("/manual"));          ok(r.status === 302 && loc(r).includes("/login?next=%2Fmanual"), "no cookie: /manual redirects to login with next");
r = await mw(req("/assets/room.png")); ok(r.status === 302, "no cookie: images are protected");
r = await mw(req("/api/me"));          ok(r.status === 401, "no cookie: /api/me is 401");

r = await H.login(post("/api/login", { code: "WRONG" })); ok(r.status === 401, "wrong code rejected");
r = await H.login(post("/api/login", { code: "CIM-OLD0-0000" })); ok(r.status === 401, "expired invite rejected");
r = await H.login(post("/api/login", { code: "cim-aaaa-bbbb " }));  ok(r.status === 200, "right code accepted (case/space tolerant)");
let ck = cookieOf(r);
ok(/HttpOnly/.test(r.headers.get("set-cookie")) && /Secure/.test(r.headers.get("set-cookie")), "cookie is HttpOnly + Secure");
ok(!r.headers.get("set-cookie").includes("CIM-AAAA"), "cookie does not contain the invite code");

r = await mw(req("/manual", { headers: { cookie: ck } }));      ok(r.status === 302 && loc(r).includes("/accept"), "logged in, NDA not accepted: sent to /accept");
r = await mw(req("/accept", { headers: { cookie: ck } }));      ok(passes(r), "/accept reachable before acceptance");
r = await mw(req("/api/accept", { headers: { cookie: ck } }));  ok(passes(r), "/api/accept reachable before acceptance");

r = await H.accept(post("/api/accept", { name: "A B", title: "BIM Mgr", email: "bad", agree: true, authorized: true }, ck)); ok(r.status === 400, "invalid email rejected");
r = await H.accept(post("/api/accept", { name: "A B", title: "BIM Mgr", email: "a@b.com", agree: true, authorized: false }, ck)); ok(r.status === 400, "unticked authorization rejected");
r = await H.accept(post("/api/accept", { name: "A B", title: "BIM Mgr", email: "a@b.com", agree: true, authorized: true }, ck)); ok(r.status === 200, "valid acceptance recorded");
const ck2 = cookieOf(r);
r = await mw(req("/manual", { headers: { cookie: ck2 } })); ok(passes(r), "after acceptance: manual is served");
r = await mw(req("/index.html", { headers: { cookie: ck2 } })); ok(passes(r), "after acceptance: index is served");
r = await H.me(req("/api/me", { headers: { cookie: ck2 } })); const me = await r.json(); ok(me.company === "Alpha Builders" && me.accepted === true, "/api/me returns company + accepted");

r = await mw(req("/lib/auth.js", { headers: { cookie: ck2 } })); ok(r.status === 404, "source files (/lib) are never served");
r = await mw(req("/legal/content.mjs", { headers: { cookie: ck2 } })); ok(r.status === 404, "/legal is never served");
r = await mw(req("/api/accept.js", { headers: { cookie: ck2 } })); ok(r.status === 404, "api source files are never served");
// tampering / revocation / expiry
const tampered = ck2.slice(0, -3) + "AAA";
r = await mw(req("/manual", { headers: { cookie: tampered } })); ok(r.status === 302 && loc(r).includes("/login"), "tampered cookie rejected");
const forged = "cim_beta=" + A.sign({ k: "deadbeefdeadbeef", c: "Evil", e: Math.floor(Date.now() / 1000) + 999, n: A.NDA_VERSION });
r = await mw(req("/manual", { headers: { cookie: forged } })); ok(r.status === 302 && loc(r).includes("/login"), "validly signed cookie for an unknown invite rejected");
process.env.INVITES = "{}";
r = await mw(req("/manual", { headers: { cookie: ck2 } })); ok(r.status === 302 && loc(r).includes("/login"), "revoking the invite cuts off an existing session");
process.env.INVITES = JSON.stringify({ "CIM-AAAA-BBBB": { company: "Alpha Builders", expires: "2999-01-01" } });
const expired = "cim_beta=" + A.sign({ k: ck2 ? A.findInviteByCode("CIM-AAAA-BBBB").key : "", c: "x", e: Math.floor(Date.now() / 1000) - 5, n: A.NDA_VERSION });
r = await mw(req("/manual", { headers: { cookie: expired } })); ok(r.status === 302, "expired cookie rejected");
// old NDA version forces re-accept
const oldNda = "cim_beta=" + A.sign({ k: A.findInviteByCode("CIM-AAAA-BBBB").key, c: "x", e: Math.floor(Date.now() / 1000) + 999, n: "old-version" });
r = await mw(req("/manual", { headers: { cookie: oldNda } })); ok(r.status === 302 && loc(r).includes("/accept"), "new NDA version asks for acceptance again");
// open redirect guard
ok(A.safeNext("//evil.com") === "/" && A.safeNext("https://evil.com") === "/" && A.safeNext("/manual") === "/manual", "safeNext blocks open redirects");
// fail closed without storage
delete process.env.ALLOW_UNRECORDED_ACCEPTANCE;
const l2 = await H.login(post("/api/login", { code: "CIM-AAAA-BBBB" })); const c3 = cookieOf(l2);
r = await H.accept(post("/api/accept", { name: "A B", title: "T", email: "a@b.com", agree: true, authorized: true }, c3)); ok(r.status === 503, "acceptance fails closed if storage is not configured");

console.log(fails ? `\n${fails} FAILED` : "\nALL PASSED");
process.exit(fails ? 1 : 0);
