// Generates accept.html (agreement "modal" page) and terms.html (printable copy) from legal/content.mjs.
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { VERSION, TITLE, KEY_POINTS, SECTIONS } from "../legal/content.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const body = SECTIONS.map(([h, ps]) => `<h3>${esc(h)}</h3>` + ps.map((p) => `<p>${esc(p)}</p>`).join("")).join("\n");
const points = KEY_POINTS.map((k) => `<li>${esc(k)}</li>`).join("");

const head = (title) => `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow, noarchive"><title>${title} | CIM Beta</title>
<link rel="stylesheet" href="assets/site.css">`;

const css = `
.legal h3{font-size:17px;margin:22px 0 6px;color:#14513a}.legal p{margin:0 0 10px;color:#1b2b24;font-size:15.5px;line-height:1.6}
.legal .ver{color:#5b6f65;font-size:13px}`;

writeFileSync(join(root, "accept.html"), head("Agreement") + `
<style>${css}
body{min-height:100vh;background:radial-gradient(900px 500px at 70% 10%,rgba(76,217,130,.2),transparent 70%),linear-gradient(135deg,#052016,#0f5239);display:grid;place-items:center;padding:20px}
.modal{width:100%;max-width:820px;background:#fff;color:#1b2b24;border-radius:24px;box-shadow:0 40px 90px rgba(0,0,0,.55);display:flex;flex-direction:column;max-height:94vh;overflow:hidden}
.mh{background:#14513a;color:#fff;padding:22px 30px}.mh .eb{color:#4cd982;font-size:12px;font-weight:800;letter-spacing:.14em;text-transform:uppercase}
.mh h1{font-size:24px;margin:4px 0 4px}.mh p{margin:0;color:#bfe6ce;font-size:15px}
.mb{padding:18px 30px;overflow-y:auto}
.key{background:#e5f7ec;border-left:5px solid #2e9e6b;border-radius:10px;padding:10px 18px;margin-bottom:14px}.key b{color:#14513a}.key ul{margin:6px 0 0;padding-left:20px}.key li{margin-bottom:4px;font-size:15px}
.scroll{border:1px solid #cfe3d6;border-radius:12px;height:230px;overflow-y:auto;padding:6px 18px;background:#fbfdfc}
.hint{font-size:13px;color:#5b6f65;margin:6px 0 12px}
.fields{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:6px}.fields .full{grid-column:1/3}
.fields label{display:block;font-size:13px;font-weight:700;color:#14513a;margin-bottom:4px}
.fields input[type=text],.fields input[type=email]{width:100%;padding:10px 12px;border:1px solid #b7d9c6;border-radius:10px;font:inherit;font-size:15px}
.chk{display:flex;gap:10px;align-items:flex-start;margin:10px 0;font-size:14.5px;line-height:1.45}.chk input{margin-top:3px;width:18px;height:18px}
.mf{padding:16px 30px;border-top:1px solid #e3efe7;display:flex;gap:14px;align-items:center;justify-content:space-between;flex-wrap:wrap;background:#f4f8f5}
.mf .msg{color:#b3261e;font-size:14px;flex:1;min-width:180px}.mf .btn{padding:12px 28px}.mf .btn[disabled]{opacity:.45;cursor:not-allowed;transform:none}
.dec{color:#5b6f65;font-size:14px;text-decoration:underline;cursor:pointer;background:none;border:0;font-family:inherit}
@media(max-width:620px){.fields{grid-template-columns:1fr}.fields .full{grid-column:1}.mh,.mb,.mf{padding-left:18px;padding-right:18px}}
</style></head><body>
<div class="modal" role="dialog" aria-modal="true" aria-labelledby="t">
 <div class="mh"><div class="eb">Before you continue</div><h1 id="t">${esc(TITLE)}</h1><p>For <b id="co">your company</b>. Please read and accept to enter the site.</p></div>
 <div class="mb legal">
  <div class="key"><b>In short</b><ul>${points}</ul></div>
  <div class="scroll" id="sc" tabindex="0" aria-label="Full agreement text">${body}<p class="ver">Version ${esc(VERSION)}</p></div>
  <div class="hint" id="hint">Scroll to the end of the agreement to enable the boxes below. <a href="/terms" target="_blank" style="text-decoration:underline">Open a printable copy</a></div>
  <div class="fields">
   <div><label for="nm">Full name</label><input id="nm" type="text" autocomplete="name"></div>
   <div><label for="ti">Position</label><input id="ti" type="text" autocomplete="organization-title"></div>
   <div class="full"><label for="em">Work email</label><input id="em" type="email" autocomplete="email"></div>
  </div>
  <label class="chk"><input type="checkbox" id="c1" disabled><span>I have read and agree to this agreement.</span></label>
  <label class="chk"><input type="checkbox" id="c2" disabled><span>I am authorized to accept it on behalf of <b id="co2">my company</b>.</span></label>
 </div>
 <div class="mf"><div class="msg" id="msg" role="alert"></div><button class="dec" id="dec" type="button">Decline and sign out</button><button class="btn pri" id="ok" type="button" disabled>I agree and continue</button></div>
</div>
<script>
(function(){
 var $=function(i){return document.getElementById(i)};
 var next=new URLSearchParams(location.search).get('next');
 if(!next||next.charAt(0)!=='/'||next.indexOf('//')===0)next='/';
 fetch('/api/me').then(function(r){if(r.status===401){location.href='/login';return null}return r.json()}).then(function(m){
  if(!m)return; $('co').textContent=m.company;$('co2').textContent=m.company;
  if(m.accepted){location.href=next;}
 });
 var sc=$('sc'),c1=$('c1'),c2=$('c2'),ok=$('ok');
 function atEnd(){if(sc.scrollTop+sc.clientHeight>=sc.scrollHeight-6){c1.disabled=false;c2.disabled=false;$('hint').textContent='Thank you. Tick both boxes and enter your details.';}}
 sc.addEventListener('scroll',atEnd);atEnd();
 function chk(){ok.disabled=!(c1.checked&&c2.checked&&$('nm').value.trim()&&$('ti').value.trim()&&$('em').value.trim())}
 ['nm','ti','em'].forEach(function(i){$(i).addEventListener('input',chk)});c1.onchange=chk;c2.onchange=chk;
 ok.onclick=async function(){
  ok.disabled=true;$('msg').textContent='';
  try{
   var r=await fetch('/api/accept',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({name:$('nm').value,title:$('ti').value,email:$('em').value,agree:c1.checked,authorized:c2.checked})});
   var d=await r.json();
   if(r.ok&&d.ok){location.href=next;}else{$('msg').textContent=(d.error||'Something went wrong.')+(d.ref?' (ref: '+d.ref+')':'');ok.disabled=false;}
  }catch(e){$('msg').textContent='Could not reach the server. Please try again.';ok.disabled=false;}
 };
 $('dec').onclick=function(){fetch('/api/logout',{method:'POST'}).then(function(){location.href='/login'})};
})();
</script></body></html>`);

writeFileSync(join(root, "terms.html"), head("Agreement") + `
<style>${css}
body{background:#f4f8f5;color:#1b2b24}.wrap{max-width:820px;margin:0 auto;padding:34px 22px 80px}
h1{font-size:30px;color:#14513a;margin-bottom:4px}.bar{margin:0 0 20px;color:#5b6f65;font-size:14px}.bar a{text-decoration:underline;color:#1b7f55}
@media print{.bar{display:none}}
</style></head><body><div class="wrap legal">
<h1>${esc(TITLE)}</h1><div class="bar">Version ${esc(VERSION)} &nbsp;|&nbsp; <a href="/">Back to the site</a> &nbsp;|&nbsp; <a href="#" onclick="window.print();return false">Print</a></div>
<div class="key" style="background:#e5f7ec;border-left:5px solid #2e9e6b;border-radius:10px;padding:10px 18px;margin-bottom:16px"><b>In short</b><ul style="margin:6px 0 0;padding-left:20px">${points}</ul></div>
${body}
</div><script src="assets/gate.js" defer></script></body></html>`);
console.log("wrote accept.html and terms.html");
