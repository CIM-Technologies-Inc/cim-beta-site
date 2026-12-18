/* Shown on every protected page: "Prepared for <company>" bar + faint watermark. */
(function(){
 fetch('/api/me',{credentials:'same-origin'}).then(function(r){return r.ok?r.json():null}).then(function(m){
  if(!m){return;}
  var css=document.createElement('style');
  css.textContent='#gateBar{position:fixed;left:0;right:0;bottom:0;z-index:9999;background:#052016;color:#bfe6ce;border-top:1px solid #2e8c63;font:13px/1.4 "Segoe UI",system-ui,Arial,sans-serif;padding:7px 14px;display:flex;gap:12px;justify-content:space-between;flex-wrap:wrap}'
   +'#gateBar b{color:#4cd982}#gateBar a{color:#a0ebbe;text-decoration:underline;cursor:pointer}'
   +'#gateMark{position:fixed;inset:0;z-index:9998;pointer-events:none;opacity:.07;overflow:hidden}'
   +'#gateMark div{position:absolute;inset:-50%;transform:rotate(-24deg);display:flex;flex-wrap:wrap;align-content:flex-start;gap:70px 90px}'
   +'#gateMark span{font:700 22px "Segoe UI",Arial,sans-serif;color:#7a8a82;white-space:nowrap}'
   +'@media print{#gateMark{opacity:.12}}';
  document.head.appendChild(css);
  var mark=document.createElement('div');mark.id='gateMark';
  var inner=document.createElement('div');
  var label='CONFIDENTIAL - '+m.company.toUpperCase();
  for(var i=0;i<160;i++){var s=document.createElement('span');s.textContent=label;inner.appendChild(s);}
  mark.appendChild(inner);document.body.appendChild(mark);
  var bar=document.createElement('div');bar.id='gateBar';
  var l=document.createElement('span');l.innerHTML='Prepared for <b></b>. Confidential under the Beta Confidentiality Agreement. Do not share.';
  l.querySelector('b').textContent=m.company;
  var r=document.createElement('span');r.innerHTML='<a href="/terms">Agreement</a> &nbsp;|&nbsp; <a id="gateOut">Sign out</a>';
  bar.appendChild(l);bar.appendChild(r);document.body.appendChild(bar);
  document.body.style.paddingBottom='40px';
  document.getElementById('gateOut').onclick=function(){fetch('/api/logout',{method:'POST'}).then(function(){location.href='/login'})};
 }).catch(function(){});
})();
