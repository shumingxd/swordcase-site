// app.js — state, controls, pricing, review and submit
// Loaded as a classic script (no build step). Top-level const/function names are shared with the other site scripts.

// ---- Asset version guard (see design.html) ----
// Runs before anything else in this file. If the page or data.js/draw.js is a different release (an
// old cached copy) or failed to load, nothing below runs: no price is ever drawn and Review can't
// open. The thrown error is deliberate and names the mismatch.
const ASSET_V='2026-12-02.14';
(globalThis.SC_V=globalThis.SC_V||{}).app=ASSET_V;
(function(){
 const meta=document.querySelector('meta[name="sc-assets"]'),v=globalThis.SC_V;
 const need=['f','pv','lines','total','totalLab','obar','obarTotal','obarLab','obarRef','obarRefAmt','obarStatus','obarReview','obarRetry','obarPanel','obarLines','obarRemark','rankErr','emailErr','phoneErr','quoteLine','obarQuote','estNote','pendNote','addrWrap','addrStreet','addrUnit','addrPostal','addrStreetErr','addrPostalErr','refundBox','refund','promoLines','priceNote','priceMsg','priceRetry','submit','modal','send','donePrice','tabPrice','modeNote','gb','gbCount','gbWord','tiers','unlockedTier','nextTier','mlines','mtotLab','mtotal','mquote','mdep','mrefund','mcase','mcaseN','mwho','proofDrop'];
 const gone=need.filter(id=>!document.getElementById(id));
 const why=!meta?'the page has no asset version (an older cached page)':meta.content!==ASSET_V?'the page is version '+meta.content
  :v.data!==ASSET_V?'data.js is version '+(v.data||'unknown'):v.draw!==ASSET_V?'draw.js is version '+(v.draw||'unknown')
  :gone.length?'the page is missing #'+gone.join(', #'):'';
 if(!why)return;
 if(typeof window.scStale!=='function')window.scStale=scStaleFallback;
 window.scStale(window.SC_MISSING?'missing':'mismatch');
 throw new Error('Sword case designer stopped before showing prices: '+why+'; app.js is version '+ASSET_V+'. Reload the page.');
 // Same as window.scStale in design.html, for an old cached page that doesn't have it.
 function scStaleFallback(w){
  if(window.SC_HALTED)return;window.SC_HALTED=w;
  const fresh=()=>location.replace(location.pathname+'?r='+Date.now());
  try{if(!sessionStorage.getItem('sc-stale-reload')){sessionStorage.setItem('sc-stale-reload',String(Date.now()));fresh();return}}catch(e){/* no storage: ask instead */}
  const show=()=>{
   document.querySelectorAll('#submit,#send,#obarReview,#obarRetry').forEach(b=>{b.disabled=true});
   const d=document.createElement('div');d.id='scStale';d.setAttribute('role','alertdialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-labelledby','scStaleH');
   d.style.cssText='position:fixed;inset:0;z-index:1000;display:grid;place-items:center;padding:16px;background:#0d0b09';
   d.innerHTML='<div style="max-width:420px;background:var(--bg,#fff);color:var(--ink,#1c1914);border:1px solid var(--ed,#ddd6c9);border-radius:14px;padding:24px;font:16px/1.5 Barlow,system-ui,sans-serif">'+
    '<h2 id="scStaleH" style="margin:0 0 8px;font:600 24px/1.2 Cinzel,\'Times New Roman\',serif">This page has been updated</h2>'+
    '<p style="margin:0 0 16px">Please reload to get the latest version and prices. Ordering is paused until you do.</p>'+
    '<button type="button" style="width:100%;min-height:50px;border:0;border-radius:10px;background:var(--pb,#15120e);color:var(--pt,#e9cf8f);font:600 17px Barlow,sans-serif;cursor:pointer">Reload page</button></div>';
   d.querySelector('button').onclick=fresh;[...document.body.children].forEach(c=>{c.inert=true});document.body.appendChild(d);d.querySelector('button').focus();
  };
  if(document.body)show();else document.addEventListener('DOMContentLoaded',show);
 }
})();

const S=JSON.parse(JSON.stringify(SAMPLE));
let POS={};
const pv=$('#pv');

// ---- pricing (also loaded by dev/parity.js) ----
const cs=()=>CASES.find(c=>c.id===S.caseType)||CASES[0];
const get=(L,id)=>L.find(x=>x.id===id)||L[0];
const creedOn=()=>{const c=cs();return !!S.creed.trim()&&(c.personal||S.creedAdd)};
const dims=()=>cs().id==='std'?{W:1000,H:304}:{W:1000,H:370};

// Same rules as priceOrder_() in apps-script/Code.gs. Numbers come from PRICE (data.js), which
// holds the seller's Settings values once they've loaded. The server always recalculates.
// Group-buy promotions are never deducted: L/total are the full amount payable, P/refund are the
// savings the seller refunds after the batch closes (estimated from today's order count).
function price(){
 const c=cs(),L=[],P=[];let from=!!c.from;
 L.push([c.name,c.price,'']);
 const bg=get(BGS,S.bg);if(bg.add)L.push([bg.name+' background',bg.add,'']);
 if(S.led!=='none'){const l=get(LEDS,S.led),led1=tierOn('tier.led1');
  L.push([/LED/.test(l.name)?l.name:l.name+' LED',l.add,S.led==='cob'?'no LED promo':'']);
  // Free 1-side LED: refunds led.1 on a 1-sided or 2-sided LED (2-sided rule decided 2026-12-01). COB excluded.
  if(led1&&S.led==='1')P.push(['Free 1-side LED',PRICE['led.1']]);else if(led1&&S.led==='2')P.push(['Free 1-side LED (on a 2-sided LED)',PRICE['led.1']]);}
 const t=get(TEXTS,S.text);if(t.vinyl){L.push([t.name+' engraving',t.add,'']);if(tierOn('tier.vinylName'))P.push(['Free vinyl name engraving',t.add])}
 const ex=Math.max(0,S.logos.length-c.free);if(ex)L.push([ex+' extra unit logo'+(ex>1?'s':''),ex*PRICE['logos.extra'],fmt(PRICE['logos.extra'])+' each']);
 if(c.id==='std'&&creedOn())L.push(['Creed plate',15,'']);
 if(creedOn()&&S.creedStyle==='vinyl'){L.push(['Vinyl creed',PRICE['creed.vinyl'],'']);if(tierOn('tier.vinylCreed'))P.push(['Free vinyl creed',PRICE['creed.vinyl']])}
 if(S.call==='yes'&&S.callText.trim()){L.push(['Background characters',PRICE['call.from'],fmt(PRICE['call.from'])+' to $55']);from=true}
 if(S.delivery==='deliver'){L.push(['Delivery',PRICE['delivery'],'']);if(tierOn('tier.delivery'))P.push(['Free delivery',PRICE['delivery']])}
 const sb=c.personal?S.badges.filter(b=>b.src==='seller'):[],kn=sb.filter(b=>BUY[b.c]!=null),uk=sb.length-kn.length;
 kn.forEach(b=>L.push([itemName(b)+' (seller buys)',BUY[b.c],'']));
 if(uk)L.push([uk+' item'+(uk>1?'s':'')+' bought by seller',null,'store price']);
 if(S.instructor==='yes')L.push(['Instructor plaque samples',null,'quoted separately']);
 const total=L.reduce((s,x)=>s+(x[1]||0),0),free=P.reduce((s,x)=>s+x[1],0);
 // % refund: on the known-priced amount left after the free items (quoted items not included).
 const pct=tierOn('tier.pct10')?10:tierOn('tier.pct8')?8:tierOn('tier.pct5')?5:0;
 if(pct)P.push(['Group-buy '+pct+'% off',Math.round((total-free)*pct)/100]);
 const refund=Math.round(P.reduce((s,x)=>s+x[1],0)*100)/100;
 return {L,total,from,P,refund};
}
// Review-screen money: full amount payable, deposit, balance, and the pending refund (not deducted).
const orderMoney=p=>({payable:p.total,deposit:PRICE['deposit'],balance:Math.max(0,Math.round((p.total-PRICE['deposit'])*100)/100),refund:p.refund});
function itemName(b){return b.c==='rank'?`${b.n} rank ${S.uniform}`:b.c==='tab'?`${b.n} tab`:b.c==='other'?`${b.n} (${get(SHAPES,b.shape).name.toLowerCase()}, ${b.shape==='square'||b.shape==='circle'?`${+b.w} cm`:`${+b.w} × ${+b.h} cm`})`:b.n}
// ---- end pricing ----

const swatch=(a,b,tex,trim)=>{let bgc=`linear-gradient(135deg,${tintHex(a,20)},${a} 45%,${b})`;if(tex==='grain')bgc=`repeating-linear-gradient(90deg,rgba(0,0,0,.12) 0 2px,transparent 2px 7px),`+bgc;if(tex==='brush')bgc=`repeating-linear-gradient(0deg,rgba(255,255,255,.2) 0 1px,transparent 1px 3px),`+bgc;return `background:${bgc};${trim?`box-shadow:inset 0 0 0 5px ${a},inset 0 0 0 8px ${trim}`:''}`};
function opts(id,key,list,lab){const el=$('#'+id);el.setAttribute('role','radiogroup');el.innerHTML=list.map(o=>`<button type="button" role="radio" data-k="${key}" data-v="${esc(o.id)}">${lab?lab(o):`<span>${esc(o.name)}</span>${o.add?`<small class="pr">+${fmt(o.add)}</small>`:o.sub?`<small>${esc(o.sub)}</small>`:''}`}</button>`).join('')}
function buildControls(){
 priceLabels();
 opts('frames','frame',FRAMES,o=>`<span class="chipc" style="${swatch(o.c,o.c2,o.tex,o.trim)}"></span>${esc(o.name)}`);
 opts('ledLocs','ledLoc',LOCS);opts('uniforms','uniform',UNI);
 opts('callColors','callColor',CC,o=>`<span class="chipc" style="background:${o.c}"></span>${esc(o.name)}`);
 opts('photo','photo',PHOTO);opts('instructor','instructor',INS);opts('logoType','logoType',LTYPE);opts('photoOn','photoOn',PON);
 $('#quick').innerHTML=QUICK.map((g,gi)=>`<div class="qg"><p>Quick add: ${esc(g.g.toLowerCase())}</p><div class="quick">${g.items.map((d,ii)=>`<button type="button" data-q="${gi}:${ii}">+ ${esc(d[1])}</button>`).join('')}</div></div>`).join('');
 $('#badgeCat').innerHTML=BCATS.map(c=>`<option value="${c.id}">${esc(c.name)}</option>`).join('');$('#badgeShape').innerHTML=$('#logoShape').innerHTML=SHAPES.map(c=>`<option value="${c.id}">${esc(c.name)}</option>`).join('');
}
// Option groups and notes that show a price. Rebuilt when the live prices arrive.
function priceLabels(){
 opts('cases','caseType',CASES,o=>`<svg class="ic" viewBox="0 0 40 28" aria-hidden="true">${o.o==='v'?'<rect x="11" y="1" width="18" height="26" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><line x1="17" y1="5" x2="17" y2="23" stroke="currentColor" stroke-width="2"/>':`<rect x="1" y="4" width="38" height="20" rx="2" fill="none" stroke="currentColor" stroke-width="2"/>${o.sw==='dual'?'<line x1="6" y1="9" x2="34" y2="9" stroke="currentColor" stroke-width="2"/><line x1="6" y1="13" x2="34" y2="13" stroke="currentColor" stroke-width="2"/>':o.sw==='open'?'<line x1="6" y1="9" x2="34" y2="9" stroke="currentColor" stroke-width="2"/><line x1="10" y1="13" x2="34" y2="13" stroke="currentColor" stroke-width="2" stroke-dasharray="3 2"/>':'<line x1="6" y1'+(o.id==='std'?'="14" x2="34" y2="14"':'="10" x2="34" y2="10"')+' stroke="currentColor" stroke-width="2"/>'}${o.personal&&o.sw!=='dual'?'<circle cx="10" cy="18" r="2" fill="currentColor"/><rect x="18" y="17" width="12" height="3" fill="currentColor"/>':''}`}</svg><span>${esc(o.name)}</span><small class="pr">${o.from?'from ':''}${fmt(o.price)}</small>`);
 opts('bgs','bg',BGS,o=>`<span class="chipc" style="${swatch(o.c,o.c2,o.tex)}"></span>${esc(o.name)}${o.add?`<small class="pr">+${fmt(o.add)}</small>`:''}`);
 opts('leds','led',LEDS);opts('texts','text',TEXTS);opts('creedStyle','creedStyle',CSTYLE);opts('callYN','call',CALLYN);opts('delivery','delivery',DEL);
 $('#tabPrice').textContent=fmt(PRICE['buy.tab']);
 document.querySelectorAll('.depAmt').forEach(e=>{e.textContent=fmt(PRICE['deposit'])});
}
const shapeTxt=(sh,w,h)=>`${get(SHAPES,sh).name.toLowerCase()}, ${isSq(sh)?`${+w} cm`:`${+w} × ${+h} cm`}`;
const logoTxt=l=>l.own?`${l.n} (own logo, ${shapeTxt(l.shape||'rect',l.w,l.h)})`:l.n;
const badgeTxt=b=>b.c==='other'?`${b.n} (${get(SHAPES,b.shape).name.toLowerCase()}, ${b.shape==='square'||b.shape==='circle'?`${+b.w} cm`:`${+b.w} × ${+b.h} cm`})`:(b.n?`${get(BCATS,b.c).short}: ${b.n}`:get(BCATS,b.c).name);
function chips(id,key,f){$('#'+id).innerHTML=S[key].map((x,i)=>{const n=f(x);return `<span class="chip">${esc(n)}<button type="button" data-rm="${key}" data-i="${i}" aria-label="Remove ${esc(n)}">×</button></span>`}).join('')||'<span class="note">None added yet.</span>'}
function logoUI(){const sh=$('#logoShape').value,sq=isSq(sh);$('#logoHWrap').hidden=sq;$('#logoWLab').textContent=sh==='circle'?'Diameter (cm)':sq?'Side (cm)':'Width (cm)'}
function badgeUI(){const c=$('#badgeCat').value,sh=$('#badgeShape').value;$('#otherWrap').hidden=c!=='other';$('#badgeHWrap').hidden=sh==='square'||sh==='circle';$('#badgeIn').placeholder=get(BCATS,c).ph}

// ---- Sliding selection indicator (2026-12-02) ----
// One indicator per option group travels from the old choice to the new one, using the real positions
// and sizes of both buttons (rows, columns or a wrapping grid). It is display only: the choice is in
// S and aria-checked at once, and price and preview update at once; the indicator follows. A new
// choice mid-travel starts from where the indicator is on screen, so quick changes never jump.
const SelInd=(()=>{
 const groups=new Map(); // id -> {el, ind, sel, ro}
 const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 const box=b=>({x:b.offsetLeft,y:b.offsetTop,w:b.offsetWidth,h:b.offsetHeight});
 const put=(ind,r)=>{ind.style.transform=`translate(${r.x}px,${r.y}px)`;ind.style.width=r.w+'px';ind.style.height=r.h+'px'};
 const kf=r=>({transform:`translate(${r.x.toFixed(1)}px,${r.y.toFixed(1)}px)`,width:r.w.toFixed(1)+'px',height:r.h.toFixed(1)+'px'});
 function place(g,animate){
  const el=g.el,sel=el.querySelector('[role=radio][aria-checked=true]');
  if(!g.ind.isConnected)el.appendChild(g.ind); // the group's buttons can be rebuilt (priceLabels)
  // watch each button too: labels can change width (e.g. " est." dropped when live prices arrive) while the group keeps its size
  if(g.ro)el.querySelectorAll('[role=radio]').forEach(b=>g.ro.observe(b));
  if(!sel||!el.offsetParent||!sel.offsetParent){g.ind.hidden=true;g.sel=null;return}
  const to=box(sel),was=g.sel&&g.sel.isConnected&&!g.ind.hidden?g.sel:null;g.ind.hidden=false;
  if(!animate||!was||was===sel||reduce()){g.ind.getAnimations().forEach(a=>a.cancel());put(g.ind,to);g.sel=sel;return}
  // start from where the indicator is drawn right now (mid-travel if a move is still running)
  const er=el.getBoundingClientRect(),ir=g.ind.getBoundingClientRect();
  const from={x:ir.left-er.left-el.clientLeft,y:ir.top-er.top-el.clientTop,w:ir.width,h:ir.height};
  g.ind.getAnimations().forEach(a=>a.cancel());put(g.ind,to);g.sel=sel;
  const dx=to.x-from.x,dy=to.y-from.y,d=Math.hypot(dx,dy)||1,nx=Math.abs(dx)/d,ny=Math.abs(dy)/d;
  // halfway it lengthens a little along the direction of travel (at most 12%) and narrows a touch across it
  const mw=(from.w+to.w)/2*(1+.12*nx-.05*ny),mh=(from.h+to.h)/2*(1+.12*ny-.05*nx);
  const mid={x:(from.x+to.x)/2+((from.w+to.w)/2-mw)/2,y:(from.y+to.y)/2+((from.h+to.h)/2-mh)/2,w:mw,h:mh};
  g.ind.animate([kf(from),{...kf(mid),offset:.5},kf(to)],{duration:Math.round(300+Math.min(200,d*.35)),easing:'cubic-bezier(.45,0,.2,1)'});
 }
 return{
  attach(id){const el=document.getElementById(id);if(!el||groups.has(id))return;
   const ind=document.createElement('span');ind.className='sel-ind';ind.setAttribute('aria-hidden','true');ind.hidden=true;
   el.classList.add('has-ind');el.appendChild(ind);const g={el,ind,sel:null,ro:null};groups.set(id,g);
   // keep it on its option when the layout changes (window size, fonts, a section shown again, label widths)
   if(window.ResizeObserver){g.ro=new ResizeObserver(()=>place(g,false));g.ro.observe(el)}
   if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>place(g,false));},
  update(){groups.forEach(g=>{const sel=g.el.querySelector('[role=radio][aria-checked=true]');if(sel!==g.sel||g.ind.hidden)place(g,true)})}
 };
})();
function sync(){
 const c=cs();
 document.querySelectorAll('[role=radio]').forEach(b=>b.setAttribute('aria-checked',String(S[b.dataset.k]===b.dataset.v)));
 SelInd.update();
 $('#caseNote').textContent=c.note||'';
 $('#ledLocWrap').hidden=S.led==='none'||S.led==='2'||S.led==='cob';
 document.querySelectorAll('#ledLocs button').forEach(b=>{b.hidden=b.dataset.v==='both'});
 $('#ledNote').textContent=S.led==='2'?'Two-sided lights run along the top and bottom.':S.led==='cob'?'COB lights run as one even strip around all four edges. Not included in the LED promo.':'';
 $('#dualWrap').hidden=c.id!=='dual';
 $('#badgeSet').hidden=!c.personal;
 $('#creedAddWrap').hidden=c.personal;
 $('#creedWrap').hidden=!c.personal&&!S.creedAdd;
 $('#callWrap').hidden=S.call!=='yes';
 $('#addrWrap').hidden=S.delivery!=='deliver';if(S.delivery!=='deliver'){fieldErr('addrStreet',false);fieldErr('addrPostal',false)}
 const ex=Math.max(0,S.logos.length-c.free);
 $('#logoNote').textContent=`This case includes ${c.free} logos free, then ${fmt(PRICE['logos.extra'])}${PRICES_STATE==='live'?'':' (est.)'} each. ${S.logos.length} added${ex?`, ${ex} extra`:''}.`;
 chips('logoChips','logos',logoTxt);
 $('#badgeChips').innerHTML=S.badges.map((b,i)=>{const n=badgeTxt(b),sel=b.src==='seller',pr=sel?(BUY[b.c]!=null?'$'+BUY[b.c]:'quote'):'';return `<div class="brow"><span class="bn">${esc(n)}${pr?` <em>${pr}</em>`:''}</span><span class="src"><button type="button" data-src="${i}" data-v="self" aria-pressed="${!sel}">I'll provide</button><button type="button" data-src="${i}" data-v="seller" aria-pressed="${sel}">Seller buys</button></span><button type="button" class="x" data-rm="badges" data-i="${i}" aria-label="Remove ${esc(n)}">×</button></div>`}).join('')||'<span class="note">None added yet.</span>';
 $('#logoDims').hidden=$('#logoShapeWrap').hidden=S.logoType!=='own';logoUI();$('#logoDimNote').hidden=S.logoType!=='own';$('#logoIn').placeholder=S.logoType==='own'?'Logo name, e.g. Platoon crest':'Unit name, e.g. 3 Guards';
 $('#photoSet').hidden=!c.personal;$('#photoWrap').hidden=S.photoOn==='no';badgeUI();
 $('#lights').setAttribute('aria-pressed',String(S.lights));$('#lights').textContent=S.lights?'Lights on':'Lights off';$('#lights').hidden=S.led==='none';$('#zlights').hidden=S.led==='none';$('#zlights').textContent=S.lights?'Lights on':'Lights off';
 draw();renderPrice();save();
}
const lineHTML=L=>L.map(([l,a,n])=>`<div class="ln"><span>${esc(l)}${n?` <em>${esc(n)}</em>`:''}</span><b>${a===null?'Quote':a===0?'Free':(a<0?'−':'')+fmt(Math.abs(a))}</b></div>`).join('');
function renderPrice(){
 const p=price();
 $('#lines').innerHTML=lineHTML(p.L);
 const tot=(p.from?'from ':'')+fmt(p.total);
 const live=PRICES_STATE==='live',demo=PRICES_STATE==='demo';$('#total').textContent=tot;$('#totalLab').textContent=live?'Amount payable':demo?'Demo estimate':'Fallback estimate';$('#obarLab').textContent=live?'Amount payable':demo?'Demo estimate':'Fallback estimate';$('#obarTotal').textContent=tot;
 // Group-buy savings: shown apart from the amount payable, never as a deduction.
 $('#refundBox').hidden=!p.refund;$('#refund').textContent=fmt(p.refund);
 $('#promoLines').innerHTML=p.P.map(([l,a])=>`<div class="ln"><span>${esc(l)}</span><b>${fmt(a)}</b></div>`).join('');
 // Order bar: the refund line only exists when there is a refund, and always says estimate + not deducted.
 $('#obarRef').hidden=!p.refund;$('#obarRefAmt').textContent=fmt(p.refund);$('#obarLines').innerHTML=$('#promoLines').innerHTML;
 if(!p.refund)obarPanel(false);
 // Quoted items (priced by the seller later) shown apart from the amount payable.
 const q=quoted(p);$('#quoteLine').hidden=!q;$('#quoteLine').textContent=q?`+ ${q} \u2014 priced by the seller before the balance; not included above.`:'';$('#obarQuote').hidden=!q;
 const extra=p.L.length>1||S.badges.some(b=>b.c!=='rank')||S.logos.length>cs().free;$('#clearAddons').hidden=!extra;if(extra)$('#addonMsg').textContent='';
 renderTiers();
}
// ---- Group-buy progress (display only, 2026-12-02) ----
// Reads only GROUP.orders and TIERS (both set by applyPrices() from the Settings price list); price() alone
// decides refunds. The count is shown only when it is the live
// Settings value (or the local demo); while loading or after a failed load it shows "—", never the fallback.
// The count counts up to GROUP.orders; if the live count arrives mid count-up, it continues to it.
let gbShown=0,gbAnim=0,gbTip=-1,gbPin=false,gbFocus=-1;
const gbKnown=()=>PRICES_STATE==='live'||PRICES_STATE==='demo';
// "1 order", "10 orders" (the first milestone can be 1 since 2026-12-02).
function ords(n){return n+(Number(n)===1?' order':' orders')}
function renderTiers(){
 const known=gbKnown(),o=known?GROUP.orders:0,n=TIERS.length,box=$('#tiers'),at=TIERS.filter(t=>o>=t[0]).length;
 // milestones evenly spaced (thresholds sit too close on a linear scale for 44 px tap targets); the fill
 // moves through the segment between the last milestone reached and the next one
 const pos=i=>(i+1)/n*100;
 if(!box.firstChild){gbTip=-1;gbPin=false;gbFocus=-1;
  box.innerHTML=n?`<div class="gbtrack"><span class="gbfill"></span></div>`+TIERS.map((t,i)=>`<button type="button" class="gbmk" data-i="${i}" style="left:${pos(i)}%" tabindex="-1" aria-describedby="gbTip"></button><span class="gbtk" style="left:${pos(i)}%" aria-hidden="true">${t[0]}</span>`).join('')+'<div class="gbtip" id="gbTip" role="tooltip" hidden></div>':''}
 const nx=at<n?TIERS[at]:null,prev=at?TIERS[at-1][0]:0,frac=nx?Math.max(0,Math.min(1,(o-prev)/(nx[0]-prev||1))):1;
 const fill=box.querySelector('.gbfill');if(fill)fill.style.transform=`scaleX(${(known&&n?(at+(nx?frac:0))/n:0).toFixed(4)})`;
 if(gbFocus<0||gbFocus>=n)gbFocus=Math.min(at,n-1);
 box.querySelectorAll('.gbmk').forEach((b,i)=>{const t=TIERS[i],on=known&&o>=t[0];
  b.classList.toggle('on',on);b.classList.toggle('cur',known&&i===at-1);b.classList.toggle('nx',known&&i===at);b.tabIndex=i===gbFocus?0:-1;
  b.setAttribute('aria-label',`${t[1]}, ${ords(t[0])}${known?on?', reached':`, ${t[0]-o} more needed`:''}`);
  box.querySelectorAll('.gbtk')[i].classList.toggle('on',on)});
 const s=PRICES_STATE;$('#gb').classList.toggle('is-live',s==='live');
 // Two sentences from the same TIERS and count: what is unlocked now, and the next milestone.
 // The percentage tiers replace each other (price() applies only the highest, pct10 > pct8 > pct5), so only the highest reached is listed.
 const lc=l=>l.charAt(0).toLowerCase()+l.slice(1),got=TIERS.slice(0,at),pct=['tier.pct10','tier.pct8','tier.pct5'].map(k=>got.find(t=>t[2]===k)).find(Boolean); // same order as price()
 const unl=got.filter(t=>!/^tier\.pct/.test(t[2])||t===pct).map(t=>lc(t[1]));
 $('#unlockedTier').textContent=known&&n?'Unlocked: '+(unl.length?unl.join(', ')+'.':'none yet.'):'';
 $('#nextTier').textContent=!known?(s==='loading'?'Milestone progress shows once the live count loads.':'Milestone progress can\u2019t be shown until the live count loads.')
  :!n?'':(nx?`Next: ${lc(nx[1])} at ${ords(nx[0])}`:'Next: none \u00b7 every milestone is unlocked.');
 // "N more to unlock." on its own line under Next
 if(known&&nx)$('#nextTier').insertAdjacentHTML('beforeend',`<span class="gbmore">${nx[0]-o} more to unlock.</span>`);
 if(gbTip>=0)tipShow(gbTip);
 $('#gbWord').textContent=known&&o===1?'order':'orders';
 if(!known){if(gbAnim){cancelAnimationFrame(gbAnim);gbAnim=0}gbShown=0;$('#gbCount').textContent='\u2014';return}
 if(gbShown!==o&&!gbAnim){const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,from=gbShown,t0=performance.now(),dur=reduce?0:1200;
  const step=t=>{const k=dur?Math.min(1,(t-t0)/dur):1;gbShown=Math.round(from+(o-from)*k);$('#gbCount').textContent=gbShown;if(k<1)gbAnim=requestAnimationFrame(step);else{gbAnim=0;if(gbKnown()&&gbShown!==GROUP.orders)renderTiers()}};gbAnim=requestAnimationFrame(step)}
 else if(!gbAnim)$('#gbCount').textContent=o;
}
// Milestone note: hover (mouse) or keyboard focus shows it; a click or tap pins it until a second click,
// a click elsewhere or Esc. It overlays the page (no layout shift in the fixed estimate card).
function tipShow(i){
 const box=$('#tiers'),tip=$('#gbTip'),mk=box.querySelectorAll('.gbmk')[i],t=TIERS[i];if(!tip||!mk||!t){tipHide();return}
 gbTip=i;
 // only the benefit itself (user's request, 2026-12-02); the marker's aria-label still gives the order count
 tip.innerHTML=`<b>${esc(t[1])}</b>`;
 tip.hidden=false;box.querySelectorAll('.gbmk').forEach((b,j)=>b.classList.toggle('tip',j===i));
 const bw=box.clientWidth,tw=tip.offsetWidth,cx=mk.offsetLeft;
 tip.style.left=Math.max(0,Math.min(bw-tw,cx-tw/2))+'px';
 // above the track if it fits there (clear of a sticky preview, as on phones), else below if that fits,
 // else on whichever side has more room
 const sg=document.querySelector('.stage'),st=sg.getBoundingClientRect(),br=box.getBoundingClientRect(),th=tip.offsetHeight+10,
  lim=getComputedStyle(sg).position==='sticky'&&st.bottom<br.top?Math.max(0,st.bottom):0,up=br.top-lim,down=innerHeight-br.top-44;
 tip.classList.toggle('below',up<th&&(down>=th||down>up));
}
function tipHide(){gbTip=-1;gbPin=false;const tip=$('#gbTip');if(tip)tip.hidden=true;document.querySelectorAll('#tiers .gbmk.tip').forEach(b=>b.classList.remove('tip'))}
function tipBind(){
 const box=$('#tiers'),mk=e=>e.target.closest&&e.target.closest('.gbmk');
 box.addEventListener('pointerover',e=>{const b=mk(e);if(b&&e.pointerType==='mouse'&&!gbPin)tipShow(+b.dataset.i)});
 box.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&!gbPin&&!box.contains(document.activeElement))tipHide()});
 box.addEventListener('focusin',e=>{const b=mk(e);if(b&&(!gbPin||gbTip!==+b.dataset.i)){gbPin=false;tipShow(+b.dataset.i)}});
 box.addEventListener('focusout',e=>{if(!gbPin&&!box.contains(e.relatedTarget))tipHide()});
 box.addEventListener('click',e=>{const b=mk(e);if(!b)return;const i=+b.dataset.i;gbFocus=i;
  if(gbPin&&gbTip===i){tipHide();return}tipShow(i);gbPin=true;renderTiers()});
 box.addEventListener('keydown',e=>{const b=mk(e);if(!b)return;const all=[...box.querySelectorAll('.gbmk')],i=all.indexOf(b);
  if(e.key==='Escape'&&gbTip>=0){e.stopPropagation();tipHide();return}
  const j={ArrowRight:i+1,ArrowDown:i+1,ArrowLeft:i-1,ArrowUp:i-1,Home:0,End:all.length-1}[e.key];if(j==null)return;
  e.preventDefault();gbFocus=Math.max(0,Math.min(all.length-1,j));gbPin=false;renderTiers();all[gbFocus].focus()});
 document.addEventListener('click',e=>{if(gbPin&&!box.contains(e.target))tipHide()});
 addEventListener('resize',()=>{if(gbTip>=0)tipShow(gbTip)});
}
let st;function save(){clearTimeout(st);st=setTimeout(saveNow,300)}
function saveNow(){clearTimeout(st);try{localStorage.setItem('swordcase-draft-v7',JSON.stringify(S))}catch(e){}}

// Delivery address (Singapore only). Same cleaning and limits as addr_() in apps-script/Code.gs.
const addrClean=s=>String(s||'').replace(/[\u0000-\u001f\u007f]+/g,' ').replace(/\s+/g,' ').trim();
const addrBad=()=>({addrStreet:addrClean(S.addrStreet).length<5,addrPostal:!/^\d{6}$/.test(addrClean(S.addrPostal))});
const addrText=()=>[addrClean(S.addrStreet),addrClean(S.addrUnit)].filter(Boolean).join(', ')+', Singapore '+addrClean(S.addrPostal);
function rows(){
 const c=cs(),p=price(),r=[['Case',c.name],['Frame',get(FRAMES,S.frame).name],['Background',get(BGS,S.bg).name],['LED',S.led==='none'?'None':get(LEDS,S.led).name+', '+(S.led==='2'?'top and bottom':S.led==='cob'?'all four edges':S.ledLoc)],['Text style',get(TEXTS,S.text).name],['Name plate',[S.rank,...S.batch.split('\n')].map(x=>x.trim()).filter(Boolean).slice(0,6).join(' / ')||'Not filled in']];
 if(c.id==='dual')r.push(['Second plate',[S.rank2,S.batch2].filter(x=>x.trim()).join(' / ')||'Not filled in']);
 r.push(['Unit logos',S.logos.map(logoTxt).join(', ')||'None']);
 if(c.personal)r.push(['Photo frame',S.photoOn==='no'?'Not included':'Included, photo by '+get(PHOTO,S.photo).name.toLowerCase()],['Uniform',S.uniform],['You provide',S.badges.filter(b=>b.src!=='seller').map(itemName).join(', ')||'None'],['Seller buys',S.badges.filter(b=>b.src==='seller').map(b=>itemName(b)+(BUY[b.c]!=null?` ($${BUY[b.c]})`:' (quote)')).join(', ')||'None']);
 r.push(['Creed',creedOn()?S.creed+(S.creedStyle==='vinyl'?', vinyl':', gold plate'):'None']);
 r.push(['Background text',S.call==='yes'&&S.callText.trim()?`${S.callText.trim()} in ${get(CC,S.callColor).name.toLowerCase()}`:'None']);
 r.push(['Delivery',get(DEL,S.delivery).name]);if(S.delivery==='deliver')r.push(['Delivery address',addrText()]);
 r.push(['Instructor plaque',get(INS,S.instructor).name],['Email',S.email],['Phone',S.phone]);
 if(S.notes.trim())r.push(['Questions',S.notes.trim()]);
 if(quoted(p))r.push(['Quoted separately',quoted(p)+', priced by the seller before the balance']);
 r.push(['Group buy',ords(GROUP.orders)+' so far'],[PRICES_STATE==='demo'?'Demo estimate':'Amount payable (estimate)',(p.from?'from ':'')+fmt(p.total)],
  ['Estimated group-buy refund',p.refund?fmt(p.refund)+' after the batch closes, not deducted ('+p.P.map(x=>x[0]).join(', ')+')':'None at '+ords(GROUP.orders)]);
 return r;
}
function openReview(){
 if(!pricesReady()){$('#err').textContent=PRICES_STATE==='config'?'Ordering is unavailable on this page right now. Please reload the page or try again later.':'Review opens once the latest prices have loaded.';return}
 const rk=$('#rank'),em=$('#email'),ph=$('#phone'),bad=[],first=[];
 fieldErr('rank',!S.rank.trim());fieldErr('email',!/^\S+@\S+\.\S+$/.test(S.email));fieldErr('phone',S.phone.replace(/\D/g,'').length<8);
 const ab=S.delivery==='deliver'?addrBad():{};fieldErr('addrStreet',!!ab.addrStreet);fieldErr('addrPostal',!!ab.addrPostal);
 if(rk.classList.contains('bad')){bad.push('your rank and name (Name plate)');first.push(rk)}if(em.classList.contains('bad')){bad.push('a valid email');first.push(em)}if(ph.classList.contains('bad')){bad.push('a phone number');first.push(ph)}if(ab.addrStreet||ab.addrPostal){bad.push('your delivery address');first.push(ab.addrStreet?$('#addrStreet'):$('#addrPostal'))}
 if(bad.length){$('#err').textContent='Please add '+bad.join(', ')+'.';OBAR_FIELD_NOTE='Please complete the highlighted fields.';obarStatus();first[0].focus();return}
 $('#err').textContent='';OBAR_FIELD_NOTE='';obarStatus();
 try{$('#mimg').src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(pv))}catch(e){}
 // Display only (2026-12-02): rows() is unchanged (it is also the summary sent with the order); here its
 // design rows go under "Your case", contact rows under "Your details", money rows into the price card.
 const WHO=new Set(['Email','Phone','Delivery','Delivery address','Questions']),MONEY=new Set(['Group buy','Amount payable (estimate)','Demo estimate','Estimated group-buy refund','Quoted separately']);
 const caseRows=rows().filter(([k])=>!WHO.has(k)&&!MONEY.has(k));
 $('#mrows').innerHTML=caseRows.map(([k,v])=>`<tr><th scope="row">${esc(k)}</th><td>${esc(v)}</td></tr>`).join('');
 $('#mcaseN').textContent=caseRows.length+' details';$('#mcase').open=!matchMedia('(max-width: 700px)').matches;
 const who=[['Name',S.rank.trim(),'rank'],['Email',S.email.trim(),'email'],['Phone',S.phone.trim(),'phone'],
  ['Delivery',S.delivery==='deliver'?'To '+addrText():get(DEL,S.delivery).name,S.delivery==='deliver'?'addrStreet':'delivery']];
 if(S.notes.trim())who.push(['Questions',S.notes.trim(),'notes']);
 $('#mwho').innerHTML=who.map(([k,v,f])=>`<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd><button type="button" class="mini medit" data-edit="${f}">Change<span class="sr"> ${esc(k.toLowerCase())}</span></button></div>`).join('');
 $('#copied').textContent='';
 const p=price(),mo=orderMoney(p),dep=mo.deposit;
 $('#mlines').innerHTML=lineHTML(p.L);
 $('#mtotLab').textContent=PRICES_STATE==='live'?'Amount payable':PRICES_STATE==='demo'?'Demo estimate':'Fallback estimate';$('#mtotal').textContent=(p.from?'from ':'')+fmt(p.total);
 const q=quoted(p);$('#mquote').hidden=!q;$('#mquote').textContent=q?`+ ${q}, priced by the seller before the balance; not included above.`:'';
 $('#mdep').textContent='S'+fmt(dep);
 $('#mrefund').hidden=!mo.refund;$('#mrefund').textContent=mo.refund?`Estimated group-buy refund after the batch closes: ${fmt(mo.refund)}, not deducted from the amounts above.`:'';
 $('#depTitle').textContent=fmt(dep);$('#payAmt').textContent='S'+fmt(dep);$('#payName').textContent=CFG.PAYNOW_NAME;$('#payRef').textContent=payRefName();$('#refCopied').textContent='';
 // PayNow by QR image and/or by UEN (config PAYNOW_UEN, added 2026-12-02 so the site can go live before the QR arrives).
 const uen=String(CFG.PAYNOW_UEN||'').trim(),qr=CFG.PAYNOW_QR_URL;
 $('#qrBox').innerHTML=qr?`<img src="${esc(qr)}" alt="PayNow QR code for the seller"><a class="mini" href="${esc(qr)}" download="paynow-qr">Save QR</a>`:uen?'':'<div class="ph">PayNow QR goes here.<br>The seller provides it.</div>';
 $('#qrBox').hidden=!qr&&!!uen;$('.pay').classList.toggle('noqr',!qr&&!!uen);
 $('#uenDt').hidden=$('#uenDd').hidden=!uen;$('#payUen').textContent=uen;$('#uenCopied').textContent='';
 $('#qrHelp').textContent=qr?'On your phone? Save the QR image, then use “scan from gallery” in your bank app.':'In your bank app, choose PayNow, pay to UEN and paste the UEN above.';
 $('#qrHelp').hidden=!qr&&!uen;
 $('#mnote').textContent=modeMsg();$('#mnote').hidden=!$('#mnote').textContent;
 $('#send').textContent=!CFG.API_URL?'Submit order (demo)':CFG.TEST_MODE?'Submit test order':'Submit order';
 $('#sent').textContent='';$('#rv').hidden=false;$('#done').hidden=true;$('#mh').textContent='Review and pay deposit';
 lockCheck();
 modalShow(true);$('#mclose').focus();
}
// While the review is open the page behind it is inert (no clicks, no keyboard focus) and doesn't scroll (2026-12-02).
function modalShow(on){$('#modal').hidden=!on;document.querySelectorAll('body>header,body>main').forEach(el=>{el.inert=on});document.body.style.overflow=on?'hidden':''}

// ---- Payment reference, proof, mockup, submit ----
// Wording agreed by the user (2026-12-01) for deferred group-buy refunds.
const PROMO_REMARK='Group-buy promotions are not deducted from your initial payment. Eligible promotional savings will be calculated and refunded after the batch order closes.';
const CFG=Object.assign({API_URL:'',SUBMIT_KEY:'',TEST_MODE:true,PAYNOW_NAME:'',PAYNOW_QR_URL:'',PAYNOW_UEN:'',DEMO:false},window.SC_CONFIG||{});
CFG.API_URL=String(CFG.API_URL||'').trim();
// ---- config.js check ----
// Local addresses (this computer only) keep the old behaviour: no config or an empty API_URL means
// demo mode. Anywhere else (the live site, a LAN address used for phone testing) needs a loaded
// config.js with an https API_URL and a SUBMIT_KEY; otherwise ordering is unavailable (Review locked).
// A hosted demo must say DEMO: true and leave API_URL empty; DEMO never overrides a real API_URL.
const IS_LOCAL=location.protocol==='file:'||/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)||/\.localhost$/.test(location.hostname);
const CONFIG_PROBLEM=(()=>{
 if(CFG.DEMO===true&&CFG.API_URL)return 'DEMO is true but API_URL is also set (a hosted demo must leave API_URL empty)';
 if(CFG.DEMO===true||IS_LOCAL)return '';
 if(!window.SC_CONFIG)return 'config.js did not load'+(window.SC_CONFIG_FAILED?' (request failed)':'');
 if(!CFG.API_URL)return 'API_URL is empty (the placeholder from config.example.js)';
 let u;try{u=new URL(CFG.API_URL)}catch(e){return 'API_URL is not a web address'}
 if(u.protocol!=='https:')return 'API_URL must start with https://';
 if(!String(CFG.SUBMIT_KEY||'').trim())return 'SUBMIT_KEY is empty';
 return '';
})();
if(CONFIG_PROBLEM)console.error('Sword case designer: ordering is off because '+CONFIG_PROBLEM+'. Fix site/config.js.');
// Demo notice, driven only by config.js: shown only when no API_URL is set (the test-mode notice was removed 2026-12-02).
const modeMsg=()=>CONFIG_PROBLEM?'':!CFG.API_URL?'Demo mode: nothing is sent from this page.':'';
// PayNow reference = the buyer's name (the Rank and name line), so staff can match the bank entry.
const payRefName=()=>S.rank.trim().replace(/\s+/g,' ').toUpperCase().slice(0,40);
// The submission ID survives a reload, so a retry after a dropped connection can't create a
// second order. Cleared after a successful submit.
const SUBKEY='swordcase-sub-v1';
let SUBID=null,SUBID_SAVED=false; // SUBID_SAVED: the ID is also in localStorage (survives a reload)
function subId(){
 if(SUBID)return SUBID;
 try{const j=localStorage.getItem(SUBKEY);if(/^[a-z2-9]{24}$/.test(j||'')){SUBID=j;SUBID_SAVED=true}}catch(e){}
 if(!SUBID){SUBID=[...crypto.getRandomValues(new Uint8Array(24))].map(v=>'abcdefghijkmnpqrstuvwxyz23456789'[v%32]).join('');try{localStorage.setItem(SUBKEY,SUBID);SUBID_SAVED=localStorage.getItem(SUBKEY)===SUBID}catch(e){SUBID_SAVED=false}}
 return SUBID;
}
let PROOF=null; // {name,type,data(base64, no prefix)}
const MAXPROOF=5*1024*1024;
const readURL=blob=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(blob)});
async function readProof(file){
 // Images only (the server refuses anything else, including PDF). Phone screenshots can be 5+ MB:
 // shrink any image the browser can read (also GIF) to a 1600 px JPEG before sending. SVG is never sent.
 const BAD='Please upload a screenshot or photo of your payment (JPEG, PNG, WebP or HEIC). PDFs and other files aren’t accepted.';
 if(/svg/i.test(file.type))throw new Error(BAD);
 if(/^image\//.test(file.type)&&window.createImageBitmap){
  try{const bmp=await createImageBitmap(file),k=Math.min(1,1600/Math.max(bmp.width,bmp.height)),cv=document.createElement('canvas');
   cv.width=Math.round(bmp.width*k);cv.height=Math.round(bmp.height*k);cv.getContext('2d').drawImage(bmp,0,0,cv.width,cv.height);
   const url=cv.toDataURL('image/jpeg',0.85);return{name:(file.name||'proof').replace(/\.[^.]+$/,'')+'.jpg',type:'image/jpeg',data:url.split(',')[1],preview:url}}
  catch(e){/* format the browser can't decode (e.g. HEIC on Chrome): send as-is below */}
 }
 // Sent as-is only for HEIC/HEIF, which some browsers can't read; a JPEG, PNG or WebP that couldn't be
 // read above is damaged or not really a picture (the server would refuse it too).
 if(!/^image\/(heic|heif)$/.test(file.type))throw new Error(BAD);
 if(file.size>MAXPROOF)throw new Error('That file is over 5 MB. Please send a smaller screenshot.');
 const url=await readURL(file);return{name:file.name||'proof',type:file.type,data:url.split(',')[1],preview:url};
}
async function onProofFile(){
 const inp=$('#proofFile'),f=inp.files&&inp.files[0];$('#proofErr').textContent='';PROOF=null;
 if(f){try{PROOF=await readProof(f)}catch(e){$('#proofErr').textContent=e.message||'Could not read that file.';inp.value=''}}
 $('#proofPrev').hidden=!PROOF;$('#proofDrop').classList.toggle('has',!!PROOF);
 if(PROOF){const im=$('#proofImg');if(PROOF.preview)im.src=PROOF.preview;else im.removeAttribute('src');$('#proofName').textContent=PROOF.name}
 lockCheck();
}
function lockCheck(){
 const proof=!!PROOF,ok=!!PENDING||proof&&$('#consent').checked,btn=$('#send');
 if(!SENDING)btn.disabled=!ok;
 $('#lockMsg').textContent=ok?'':!proof&&!$('#consent').checked?'To submit, add a screenshot of your payment and tick the consent box.':!proof?'To submit, add a screenshot of your payment.':'To submit, tick the consent box.';
}
// Mockup for the workshop: SVG sized in real centimetres (opens to scale in drawing software)
// plus a PNG for quick viewing. Fonts fall back to system fonts outside the page.
function mockupSVG(){
 const c=pv.cloneNode(true),vb=pv.viewBox.baseVal;
 c.setAttribute('xmlns','http://www.w3.org/2000/svg');c.setAttribute('width',(vb.width/CM).toFixed(2)+'cm');c.setAttribute('height',(vb.height/CM).toFixed(2)+'cm');
 ['style','role','aria-label','data-o','id'].forEach(a=>c.removeAttribute(a));
 return new XMLSerializer().serializeToString(c);
}
// Mockup picture for quick viewing (the SVG in cm stays the to-scale master). JPEG 2000 px, quality 0.9
// (about 200 KB) only when the order script says it accepts it (doGet features.mockupJpeg); otherwise
// PNG 2000 px (about 1.2 MB) as before, so a new site never sends JPEG to an older script.
let SERVER_FEATURES={};
// Current batch name from the Settings sheet's Batches tab (doGet `batch.name`); '' until the live list loads.
let BATCH_NAME='';
function mockupPicture(svg,px=2000){
 const jpeg=SERVER_FEATURES.mockupJpeg===true;
 return new Promise(ok=>{const vb=pv.viewBox.baseVal,img=new Image();
  img.onload=()=>{try{const cv=document.createElement('canvas'),g=cv.getContext('2d');cv.width=px;cv.height=Math.round(px*vb.height/vb.width);
   if(jpeg){g.fillStyle='#ffffff';g.fillRect(0,0,cv.width,cv.height)}g.drawImage(img,0,0,cv.width,cv.height);
   const url=jpeg?cv.toDataURL('image/jpeg',0.9):cv.toDataURL('image/png'),type=url.slice(5,url.indexOf(';'));
   ok(type==='image/jpeg'||type==='image/png'?{type,data:url.split(',')[1]}:null)}catch(e){ok(null)}};
  img.onerror=()=>ok(null);
  // draw from a pixel-sized copy: some browsers mis-size images whose width/height are in cm
  img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg.replace(/ width="[\d.]+cm" height="[\d.]+cm"/,` width="${vb.width}" height="${vb.height}"`))});
}
const FIELDMSG={rank:'rank and name',email:'email',phone:'phone number',caseType:'case type',payRef:'payment reference (your name)',proof:'payment screenshot',consent:'consent',design:'design details',address:'delivery address'};
// Submit: plain-text POST with JSON inside. text/plain counts as a "simple" request, so the
// browser skips the CORS pre-check (OPTIONS) that Apps Script web apps can't answer.
// ---- Sending the order ----
// Waiting messages, a time limit, and a locked retry. A send that is not confirmed (time limit,
// network error, unreadable or server_error reply) keeps the exact request that was sent in PENDING:
// "Check again" resends it byte for byte with the same submission ID, so the server's duplicate check
// returns the first order instead of creating a second one, and nothing in the order can change
// until it is confirmed. Only an "invalid" or key/ID problem (rejected before anything is saved)
// unlocks the order for editing.
let SEND_TIMEOUT_MS=60000,SEND_STAGES=[[8000,'Saving your files. This can take up to 30 seconds.'],[20000,'Still working. Please keep this page open.']];
let SENDING=false,PENDING=null;
function orderLock(){
 const lock=SENDING||!!PENDING;
 $('#mclose').disabled=lock;
 ['#proofFile','#proofRm','#consent','#copy','#copyRef','#copyUen'].forEach(s=>{const e=$(s);if(e)e.disabled=lock});
 document.querySelectorAll('#mwho .medit').forEach(e=>{e.disabled=lock});
 $('#pendNote').hidden=!PENDING;
 $('#send').classList.toggle('busy',SENDING);$('#send').setAttribute('aria-busy',String(SENDING));
 $('#send').textContent=SENDING?'Sending…':PENDING?'Check again':!CFG.API_URL?'Submit order (demo)':CFG.TEST_MODE?'Submit test order':'Submit order';
 lockCheck();
}
function setSent(t,kind){const m=$('#sent');m.textContent=t;m.className=kind==='ok'?'fine':'err'}
async function sendOrder(){
 const btn=$('#send');
 lockCheck();if(btn.disabled||SENDING)return;
 if(!pricesReady()){setSent('The latest prices have not loaded yet. Go back to the design and try again.');return}
 if(!CFG.API_URL){setSent('Demo mode: nothing was sent.'+(IS_LOCAL?' Set API_URL in config.js to send orders.':''));return}
 SENDING=true;btn.disabled=true;orderLock();setSent('Sending your order\u2026','ok');
 const timers=SEND_STAGES.map(([ms,t])=>setTimeout(()=>setSent(t,'ok'),ms));
 let job=PENDING;
 try{
  if(!job){
   const p=price(),svg=mockupSVG(),pic=await mockupPicture(svg),ref=payRefName();
   const mockup=pic&&pic.type==='image/jpeg'?{svg,image:pic.data,imageType:'image/jpeg'}:{svg,png:pic?pic.data:''};
   const body={key:CFG.SUBMIT_KEY,submissionId:subId(),site:ASSET_V,test:!!CFG.TEST_MODE,sentAt:new Date().toISOString(),consent:$('#consent').checked,
    design:S.delivery==='deliver'?S:{...S,addrStreet:'',addrUnit:'',addrPostal:''},estimate:{total:p.total,from:p.from,refund:p.refund},summary:rows(),mockup,
    payment:{ref,deposit:PRICE['deposit'],proofFile:{name:PROOF.name,type:PROOF.type,data:PROOF.data}}};
   job={body:JSON.stringify(body),ref,est:{total:p.total,from:p.from,refund:p.refund},resend:false};
  }else job.resend=true;
  const ctl=new AbortController(),limit=setTimeout(()=>ctl.abort(),SEND_TIMEOUT_MS);
  let r;
  try{const res=await fetch(CFG.API_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:job.body,signal:ctl.signal});r=await res.json()}
  finally{clearTimeout(limit)}
  if(r&&r.ok){PENDING=null;SENDING=false;timers.forEach(clearTimeout);showDone(r.orderNo,job.ref,r.price,job.est,!!r.duplicate,job.resend);return}
  if(r&&r.error==='invalid'){PENDING=null;setSent('Please check your '+[...new Set((r.fields||[]).map(f=>FIELDMSG[f]||(/^design/.test(f)?'design details':f)))].join(', ')+'. Nothing was sent.');return}
  if(r&&r.error==='old_site'){PENDING=null;setSent('This page is out of date, so your order wasn’t saved and nothing was sent. Please reload the page (your design is kept) and submit again.');return}
  if(r&&r.error==='busy'){PENDING=null;setSent('We’re receiving a lot of orders right now, so yours wasn’t saved and nothing was sent. Please try again in an hour; your design stays on this page.');return}
  if(r&&(r.error==='bad_key'||r.error==='bad_submission_id'||r.error==='bad_json'||r.error==='no_batch')){PENDING=null;setSent('Ordering is unavailable on this page right now, and nothing was sent. Please reload the page or try again later.');return}
  throw new Error('not confirmed: '+((r&&r.error)||'unknown reply'));
 }catch(err){
  console.error(err);
  if(!job){setSent('Your order could not be prepared, and nothing was sent. Please try again.');return}
  PENDING=job;
  setSent('We couldn\u2019t confirm your order yet. It may still have been received. Tap Check again: it resends the same order with the same order link, so it won\u2019t create a second order.'+
   (SUBID_SAVED?'':' This browser can\u2019t save the order link, so please keep this page open until it\u2019s confirmed: reloading could create a second order.'));
 }finally{timers.forEach(clearTimeout);SENDING=false;orderLock()}
}
addEventListener('beforeunload',e=>{if(SENDING||PENDING){e.preventDefault();e.returnValue=''}});
function showDone(no,ref,sp,est,dup,resend){
 try{localStorage.removeItem(SUBKEY)}catch(e){}
 SUBID=null;SUBID_SAVED=false;PROOF=null;$('#proofFile').value='';$('#consent').checked=false;$('#proofPrev').hidden=true;
 // Personal contact details leave the page and the saved draft once the order is confirmed
 // (the name stays: it is also the engraving text). Kept on any failure.
 // The delivery address goes too, including one typed and then hidden by switching to Self collect.
 S.email='';S.phone='';S.notes='';S.addrStreet='';S.addrUnit='';S.addrPostal='';['email','phone','notes','addrStreet','addrUnit','addrPostal'].forEach(id=>{$('#'+id).value=''});saveNow();
 $('#rv').hidden=true;$('#mnote').hidden=true;$('#done').hidden=false;$('#mh').textContent='Thank you';
 $('#doneNo').textContent=no;
 // A duplicate reply that wasn't a resend of the same request may be for a design that has changed
 // since: show only what the server recorded, and not this page's reference.
 const sameRequest=!dup||resend;
 $('#doneRef').textContent=sameRequest?`Deposit paid with reference: ${ref}`:'Your order was already received from an earlier attempt. The details are as first sent; later changes on this page are not included. Contact the seller about any changes.';
 // The price the server calculated and recorded with the order (the one that is charged).
 const ok=sp&&typeof sp.total==='number'&&isFinite(sp.total);
 $('#donePrice').hidden=!ok;
 if(ok){const rf=typeof sp.refund==='number'&&isFinite(sp.refund)?sp.refund:0,changed=!dup&&est&&(Math.abs(est.total-sp.total)>0.005||!!est.from!==!!sp.from||Math.abs((est.refund||0)-rf)>0.005);
  $('#donePrice').innerHTML=(dup?'Amounts recorded with your order. ':'')+`Amount payable: <strong>${sp.from?'from ':''}${esc(fmt(sp.total))}</strong>${sp.quote?' plus quoted items':''}.`+
   (rf?` Estimated group-buy refund after the batch closes: <strong>${esc(fmt(rf))}</strong>, not deducted.`:'')+
   (changed?` This replaces the estimate of ${esc((est.from?'from ':'')+fmt(est.total))}${est.refund?` with a ${esc(fmt(est.refund))} refund`:''} shown earlier.`:'')+
   ` ${esc(PROMO_REMARK)}`}
 orderLock();$('#doneNo').focus();
}

// ---- Live prices: the seller's Settings sheet, published by doGet in Code.gs ----
// 'demo' (no API_URL: fallback prices, nothing can be sent) · 'loading' · 'live' · 'failed'.
// Review and submit stay locked while loading or failed, so no order is placed on fallback prices.
let PRICES_STATE='demo';
// Never ready once the asset guard has halted the page (window.SC_HALTED), e.g. a stylesheet failed.
const pricesReady=()=>!window.SC_HALTED&&(PRICES_STATE==='live'||PRICES_STATE==='demo');
async function loadPrices(){
 if(CONFIG_PROBLEM){PRICES_STATE='config';priceStatus();renderPrice();return}
 if(!CFG.API_URL){PRICES_STATE='demo';priceStatus();return}
 PRICES_STATE='loading';priceStatus();renderPrice();
 const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),20000); // Apps Script cold starts take 10-15 s
 try{
  const res=await fetch(CFG.API_URL,{signal:ctl.signal}),j=await res.json();
  if(!j||j.ok!==true||!j.prices||typeof j.prices!=='object')throw new Error('no price list in the reply');
  applyPrices(j.prices);PRICES_STATE='live';SERVER_FEATURES=j.features&&typeof j.features==='object'?j.features:{};
  BATCH_NAME=j.batch&&typeof j.batch.name==='string'?j.batch.name.trim().slice(0,40):'';
 }catch(e){console.warn('Live prices not loaded:',e&&e.message||e);PRICES_STATE='failed'}
 finally{clearTimeout(timer)}
 priceLabels();$('#tiers').innerHTML='';showBatch();sync();priceStatus();
}
// The batch name: in the group-buy title and as the first line of the example engraving text. Shown only
// from the live list (textContent, never HTML); otherwise the title has no name and the example stays as written.
const BATCH_EG=$('#batch').placeholder;
function showBatch(){
 const n=PRICES_STATE==='live'?BATCH_NAME:'';
 $('#gbBatch').textContent=n?'· '+n:'';$('#gbBatch').hidden=!n;
 $('#batch').placeholder=n?[n].concat(BATCH_EG.split('\n').slice(1)).join('\n'):BATCH_EG;
}
function priceStatus(){
 const s=PRICES_STATE;
 $('#priceMsg').textContent=s==='loading'?'Loading the latest prices. Review opens once they have loaded.'
  :s==='failed'?'Could not load the latest prices. The prices shown are fallback estimates, and Review stays locked until the latest prices load.'
  :s==='config'?'Ordering is unavailable on this page right now. Please reload the page or try again later. The prices shown are estimates only.'
  :s==='demo'?'Demo mode: the prices shown are estimates and nothing can be ordered.':'';
 $('#priceNote').hidden=s==='live';$('#priceRetry').hidden=s!=='failed'&&s!=='config';$('#priceRetry').textContent=s==='config'?'Reload page':'Try again';
 // One rule for both Review buttons (summary #submit and the order bar).
 $('#submit').disabled=$('#obarReview').disabled=!pricesReady();
 OBAR_PRICE_NOTE=s==='loading'?'Loading the latest prices…':s==='failed'?'Prices didn’t load.':s==='config'?'Ordering unavailable on this page.':'';
 $('#obarRetry').hidden=s!=='failed'&&s!=='config';$('#obarRetry').textContent=s==='config'?'Reload page':'Try again';
 obarStatus();
 // Every price on the page is marked as an estimate while live prices aren't in use.
 document.body.classList.toggle('est',s!=='live');
 $('#estNote').hidden=s==='live';$('#estNote').textContent=s==='demo'?'Demo mode: these prices are estimates and nothing can be ordered.':'Prices shown are fallback estimates until the latest prices load.';
 if(pricesReady()&&/latest prices/.test($('#err').textContent))$('#err').textContent='';
}
// Order bar status: a field problem first, otherwise why Review is unavailable. Always visible text
// (a disabled button is skipped by Tab) and a polite live region for screen readers.
let OBAR_PRICE_NOTE='',OBAR_FIELD_NOTE='';
// "2 items bought by seller, Instructor plaque samples": the lines priced as quotes.
const quoted=p=>p.L.filter(l=>l[1]===null).map(l=>l[0]).join(', ');
function obarStatus(){$('#obarStatus').textContent=OBAR_FIELD_NOTE||OBAR_PRICE_NOTE}
function obarPanel(open){$('#obarPanel').hidden=!open;$('#obarRef').setAttribute('aria-expanded',String(open))}
const FIELD_ERR={rank:'Please add your rank and name.',email:'Please add a valid email address.',phone:'Please add a phone number (at least 8 digits).',addrStreet:'Please add the block and street for delivery.',addrPostal:'Please add a 6-digit postal code.'};
// Shows or clears the message under one field (visible next to it even while the phone bar is hidden).
function fieldErr(id,on){const el=$('#'+id),m=$('#'+id+'Err');el.classList.toggle('bad',on);el.setAttribute('aria-invalid',String(on));m.textContent=on?FIELD_ERR[id]:'';m.hidden=!on}
// Phone: hide the fixed order bar only while the on-screen keyboard is really open (the visible
// screen has shrunk), so it always comes back when the keyboard closes, even if the field keeps focus.
function obarTyping(){
 const a=document.activeElement,field=!!(a&&a.closest&&a.closest('#f')&&a.matches('input:not([type=checkbox]):not([type=radio]):not([type=file]),textarea')),vv=window.visualViewport;
 document.body.classList.toggle('typing',field&&(vv?vv.height<window.innerHeight*0.8:true));
}

// Option changes (2026-12-02): the state, price and drawing update at once; only a copy of the previous
// drawing, laid over the new one outside #pv, fades out. A new change removes any fade still running,
// so rapid changes never stack. The copy is never inside #pv, so it can't reach the workshop mockup.
let FADE=null;
function fadePreview(change){
 if(FADE){FADE.remove();FADE=null}
 const wrap=$('#caseWrap'),r=pv.getBoundingClientRect();
 if(matchMedia('(prefers-reduced-motion: reduce)').matches||!r.width){change();return}
 const before=pv.innerHTML,vb=pv.getAttribute('viewBox');
 change();
 if(pv.innerHTML===before&&pv.getAttribute('viewBox')===vb)return;
 const w=wrap.getBoundingClientRect(),o=document.createElementNS('http://www.w3.org/2000/svg','svg');
 o.setAttribute('viewBox',vb);o.setAttribute('class','pv-fade');o.setAttribute('aria-hidden','true');o.setAttribute('focusable','false');
 // own copies of the gradient/filter ids, so the old drawing keeps its own colours while it fades
 o.innerHTML=before.replace(/\bid="([^"]+)"/g,'id="$1-fo"').replace(/url\(#([^)]+)\)/g,'url(#$1-fo)').replace(/href="#([^"]+)"/g,'href="#$1-fo"');
 o.style.cssText=`left:${(r.left-w.left).toFixed(1)}px;top:${(r.top-w.top).toFixed(1)}px;width:${r.width.toFixed(1)}px;height:${r.height.toFixed(1)}px`;
 wrap.appendChild(o);FADE=o;o.getBoundingClientRect();o.classList.add('out');
 const done=()=>{o.remove();if(FADE===o)FADE=null};
 o.addEventListener('transitionend',done,{once:true});setTimeout(done,700);
}
function bind(){
 tipBind();
 const f=$('#f');
 document.addEventListener('click',e=>{
  const b=e.target.closest('[role=radio]');
  if(b){const k=b.dataset.k,v=b.dataset.v;fadePreview(()=>{S[k]=v;if(k==='led'){if(v==='2')S.ledLoc='both';else if(S.ledLoc==='both')S.ledLoc='top'}sync()});return}
  const sb=e.target.closest('[data-src]');if(sb){const it=S.badges[+sb.dataset.src];if(it){it.src=sb.dataset.v;sync()}return}
  const al=e.target.closest('[data-all]');if(al){S.badges.forEach(x=>{x.src=al.dataset.all});sync();return}
  const rm=e.target.closest('[data-rm]');
  if(rm){const key=rm.dataset.rm,i=+rm.dataset.i,it=S[key][i];if(!it)return;const pos=S.pos[S.caseType]=S.pos[S.caseType]||{};for(const id in POS)pos[id]={...POS[id]};delete pos[(key==='logos'?'logo-':'badge-')+it.id];S[key].splice(i,1);sync();return}
  const q=e.target.closest('[data-q]');
  if(q){const [gi,ii]=q.dataset.q.split(':').map(Number),d=QUICK[gi].items[ii];S.badges.push({id:uid(),c:d[0],n:d[1],src:'self',...(d[2]||{})});sync()}
 });
 f.addEventListener('input',e=>{const el=e.target,k=el.dataset.k;if(!k)return;S[k]=el.type==='checkbox'?el.checked:el.value;if(k==='email'||k==='phone'||k==='rank'||k==='addrStreet'||k==='addrPostal'){fieldErr(k,false);if(!document.querySelector('#rank.bad,#email.bad,#phone.bad,#addrStreet.bad,#addrPostal.bad')&&OBAR_FIELD_NOTE){OBAR_FIELD_NOTE='';obarStatus()}}sync()});
 f.addEventListener('submit',e=>e.preventDefault());
 const onEnter=(inp,go)=>{$(inp).addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();go()}})};
 const goLogo=()=>{const n=$('#logoIn').value.trim(),own=S.logoType==='own';if(!n&&!own)return;const o={id:uid(),n:n||'My logo'};if(own){o.own=true;o.shape=$('#logoShape').value;o.w=clampN($('#logoW').value,2,30);o.h=isSq(o.shape)?o.w:clampN($('#logoH').value,2,30)}S.logos.push(o);$('#logoIn').value='';$('#addonMsg').textContent='';sync()};
 const goBadge=()=>{const c=$('#badgeCat').value,o={id:uid(),src:'self',c,n:$('#badgeIn').value.trim()||(c==='rank'?'2LT':c==='other'?'Item':'')};if(c==='other'){o.shape=$('#badgeShape').value;o.w=clampN($('#badgeW').value,1,40);o.h=(o.shape==='square'||o.shape==='circle')?o.w:clampN($('#badgeH').value,1,40)}S.badges.push(o);$('#badgeIn').value='';sync()};
 $('#logoAdd').addEventListener('click',goLogo);onEnter('#logoIn',goLogo);$('#badgeAdd').addEventListener('click',goBadge);onEnter('#badgeIn',goBadge);
 $('#logoShape').addEventListener('change',logoUI);$('#badgeCat').addEventListener('change',badgeUI);$('#badgeShape').addEventListener('change',badgeUI);
 $('#clearAddons').addEventListener('click',()=>{const c=cs(),pos=S.pos[c.id]=S.pos[c.id]||{};for(const id in POS)pos[id]={...POS[id]};S.badges=S.badges.filter(b=>b.c==='rank');S.led='none';if(get(TEXTS,S.text).add)S.text=S.text==='v_silver'?'silver_plate':'gold_plate';if(S.bg==='silver_brushed')S.bg='pearl';if(S.bg==='gold_brushed')S.bg='pine';S.logos=S.logos.slice(0,c.free);S.creedStyle='plate';if(c.id==='std')S.creedAdd=false;S.call='no';S.delivery='collect';S.instructor='no';sync();$('#addonMsg').textContent='Add-ons and extra badges removed. Your rank epaulettes stay.'});
 $('#lights').addEventListener('click',()=>{S.lights=!S.lights;sync()});
 $('#resetLayout').addEventListener('click',()=>{S.pos[S.caseType]={};sync()});
 let reviewOpener=null;
 const openFrom=b=>()=>{reviewOpener=b;openReview()};
 $('#submit').addEventListener('click',openFrom($('#submit')));$('#obarReview').addEventListener('click',openFrom($('#obarReview')));
 const backToOpener=()=>{const b=reviewOpener&&reviewOpener.getClientRects().length?reviewOpener:$('#submit');b.focus()};
 $('#obarRef').addEventListener('click',()=>obarPanel($('#obarPanel').hidden));
 document.addEventListener('focusin',obarTyping);document.addEventListener('focusout',()=>setTimeout(obarTyping,0));
 if(window.visualViewport)visualViewport.addEventListener('resize',obarTyping);
 if(window.ResizeObserver)new ResizeObserver(()=>{const h=$('#obar').offsetHeight;if(h)document.documentElement.style.setProperty('--obar-h',h+'px')}).observe($('#obar'));
 $('#send').addEventListener('click',sendOrder);
 $('#proofFile').addEventListener('change',onProofFile);
 $('#proofRm').addEventListener('click',()=>{$('#proofFile').value='';onProofFile()});
 $('#consent').addEventListener('change',lockCheck);
 $('#copyUen').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(String(CFG.PAYNOW_UEN||'').trim());$('#uenCopied').textContent='Copied.'}catch(e){$('#uenCopied').textContent='Copy blocked. Type it in instead.'}});
 $('#copyRef').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(payRefName());$('#refCopied').textContent='Copied.'}catch(e){$('#refCopied').textContent='Copy blocked. Type it in instead.'}});
 $('#doneClose').addEventListener('click',()=>{modalShow(false);backToOpener()});
 const close=()=>{if(SENDING||PENDING)return;modalShow(false);backToOpener()};
 $('#mclose').addEventListener('click',close);
 // "Change" in Your details: back to the design, on the field to change (never while sending or locked)
 $('#mwho').addEventListener('click',e=>{const b=e.target.closest('[data-edit]');if(!b||b.disabled||SENDING||PENDING)return;close();
  const f=b.dataset.edit,el=f==='delivery'?document.querySelector('#delivery [aria-checked=true]'):$('#'+f);if(el){el.scrollIntoView({block:'center'});el.focus({preventScroll:true})}});
 const drop=$('#proofDrop'),over=v=>()=>drop.classList.toggle('over',v);
 ['dragenter','dragover'].forEach(t=>$('#proofFile').addEventListener(t,over(true)));['dragleave','drop','change'].forEach(t=>$('#proofFile').addEventListener(t,over(false)));
 const zopen=()=>{$('#zbox').appendChild($('#caseWrap'));$('#zoom').hidden=false;document.body.style.overflow='hidden';$('#zclose').focus()};
 const zshut=()=>{$('.stage').insertBefore($('#caseWrap'),$('.stage .bar'));$('#zoom').hidden=true;document.body.style.overflow='';$('#zoomBtn').focus()};
 $('#zoomBtn').addEventListener('click',zopen);$('#zclose').addEventListener('click',zshut);$('#zlights').addEventListener('click',()=>{S.lights=!S.lights;sync()});
 // Option groups (role=radiogroup, 2026-12-02): arrow keys move to the next or previous choice in the group and select
 // it, as a radio group should; Tab still reaches every option. Selecting goes through the same click handler.
 document.addEventListener('keydown',e=>{const b=e.target.closest&&e.target.closest('#f [role=radio]');if(!b)return;
  const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(!d)return;
  const all=[...b.closest('[role=radiogroup]').querySelectorAll('[role=radio]')].filter(x=>x.offsetParent&&!x.disabled);
  const i=all.indexOf(b);if(i<0||all.length<2)return;e.preventDefault();const n=all[(i+d+all.length)%all.length];n.focus();n.click()});
 pv.addEventListener('dblclick',e=>{if(!e.target.closest('.it')&&$('#zoom').hidden)zopen()});
 document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(!$('#modal').hidden)close();else if(!$('#zoom').hidden)zshut();else if(!$('#obarPanel').hidden){obarPanel(false);$('#obarRef').focus()}});
 $('#copy').addEventListener('click',async()=>{const txt=rows().map(([k,v])=>k+': '+v).join('\n');try{await navigator.clipboard.writeText(txt);$('#copied').textContent='Copied.'}catch(err){$('#copied').textContent='Copy was blocked here. Select the table text instead.'}});
 let drag=null;
 const pt=e=>new DOMPoint(e.clientX,e.clientY).matrixTransform(pv.getScreenCTM().inverse());
 const clampP=(x,y)=>{const{W,H}=dims();return{x:Math.max(34,Math.min(W-34,x)),y:Math.max(34,Math.min(H-34,y))}};
 const store=id=>{const k=S.caseType;(S.pos[k]=S.pos[k]||{})[id]={...POS[id]};save()};
 pv.addEventListener('pointerdown',e=>{const g=e.target.closest('.it');if(!g)return;e.preventDefault();const id=g.dataset.id,p=pt(e),cur=POS[id];drag={id,g,dx:p.x-cur.x,dy:p.y-cur.y,ax:g.dataset.axis,x0:cur.x};try{g.setPointerCapture(e.pointerId)}catch(err){}g.classList.add('drag')});
 pv.addEventListener('pointermove',e=>{if(!drag)return;const p=pt(e),q=clampP(p.x-drag.dx,p.y-drag.dy);if(drag.ax==='y')q.x=drag.x0;POS[drag.id]=q;drag.g.setAttribute('transform',`translate(${q.x.toFixed(1)} ${q.y.toFixed(1)})`)});
 const end=()=>{if(!drag)return;drag.g.classList.remove('drag');store(drag.id);drag=null};
 pv.addEventListener('pointerup',end);pv.addEventListener('pointercancel',end);
 pv.addEventListener('keydown',e=>{const g=e.target.closest('.it');if(!g)return;const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!d)return;e.preventDefault();const id=g.dataset.id,st2=e.shiftKey?30:8,q=clampP(POS[id].x+(g.dataset.axis==='y'?0:d[0]*st2),POS[id].y+d[1]*st2);POS[id]=q;g.setAttribute('transform',`translate(${q.x} ${q.y})`);store(id)});
}

function start(d){
 let src=d&&d.caseType?d:null;
 // v7: drafts saved before launch held the sample buyer's name, so old v6 drafts are dropped (and deleted).
 if(!src){try{localStorage.removeItem('swordcase-draft-v6');const j=JSON.parse(localStorage.getItem('swordcase-draft-v7')||'null');if(j&&j.caseType)src=j}catch(e){}}
 if(src)for(const k in SAMPLE)if(k in src)S[k]=src[k];
 if(!CASES.some(c=>c.id===S.caseType))S.caseType='puh';
 S.logos=(S.logos||[]).map(x=>typeof x==='string'?{n:x}:x).map(x=>x.id?x:{...x,id:uid()});S.badges=(S.badges||[]).map(x=>typeof x==='string'?{c:'pin',n:x}:x).map(x=>x.id?x:{...x,id:uid()});
 applyPrices(PRICE);PRICES_STATE=CONFIG_PROBLEM?'config':CFG.API_URL?'loading':'demo';
 buildControls();
 document.querySelectorAll('#f [role=radiogroup]').forEach(el=>SelInd.attach(el.id)); // every option group, Case to Delivery
 document.querySelectorAll('#f [data-k]').forEach(el=>{if(el.type==='checkbox')el.checked=!!S[el.dataset.k];else el.value=S[el.dataset.k]??''});
 bind();sync();
 $('#modeNote').textContent=modeMsg();$('#modeNote').hidden=!modeMsg();
 const retryPrices=()=>CONFIG_PROBLEM?location.replace(location.pathname+'?r='+Date.now()):loadPrices();
 $('#priceRetry').addEventListener('click',retryPrices);$('#obarRetry').addEventListener('click',retryPrices);
 $('#obarRemark').textContent=PROMO_REMARK;
 // Started on matching assets: tidy the ?r= a refresh added. Allow a future automatic refresh only
 // once every file has loaded (window "load" comes after any late stylesheet error), so a file that
 // keeps failing can't cause a reload loop.
 if(/[?&]r=\d+/.test(location.search))history.replaceState(null,'',location.pathname+location.hash);
 addEventListener('load',()=>{if(!window.SC_HALTED){try{sessionStorage.removeItem('sc-stale-reload')}catch(e){}}},{once:true});
 loadPrices();
}

start();
