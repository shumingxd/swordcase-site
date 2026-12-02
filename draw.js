// draw.js — shared helpers and the to-scale SVG preview (case, sword, items). 1000 units = 108 cm.
// Loaded as a classic script (no build step). Top-level const/function names are shared with the other site scripts.
(globalThis.SC_V=globalThis.SC_V||{}).draw='2026-12-02.14'; // asset version: same as design.html (see the comment there)

const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>'$'+(Number.isInteger(n)?n:n.toFixed(2));
const hexRgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const tintHex=(h,p)=>'#'+hexRgb(h).map(v=>Math.round(Math.min(255,v+(255-v)*p/100)).toString(16).padStart(2,'0')).join('');
const lum=h=>{const[r,g,b]=hexRgb(h);return (0.2126*r+0.7152*g+0.0722*b)/255};
const cjk=s=>/[　-鿿가-힯]/.test(s);
const fit=(s,n)=>s.length>n?s.slice(0,n-1)+'…':s;

function layout(){
 const c=cs(),{W,H}=dims(),P={},nl=S.logos.length,nb=c.personal?S.badges.length:0,cr=creedOn(),call=S.call==='yes'&&S.callText.trim();
 if(call)P.call={x:W*0.47,y:H*0.52};
 if(c.id==='std'){
  P.plate={x:W*0.5,y:H*0.79};
  for(let i=0;i<nl;i++){const k=Math.floor(i/2),sd=i%2?1:-1;P['logo-'+S.logos[i].id]={x:W*0.5+sd*(126+k*70),y:H*0.79}}
  if(cr)P.creed={x:W*0.89,y:H*0.79};
 }else{
  if(S.photoOn!=='no')P.photo={x:W*0.09,y:H*0.63};
  const ov=S.pos[c.id]||{},taken=Object.keys(ov).filter(k=>/^(badge|logo)-/.test(k)).map(k=>ov[k]);
  const pick=(gen,n)=>{const free=(x,y)=>!taken.concat(n.own).some(t=>Math.abs(t.x-x)<40&&Math.abs(t.y-y)<34);let q=gen(n.i++);for(let g=0;g<30&&!free(q.x,q.y);g++)q=gen(n.i++);n.own.push(q);return q};
  const sh=S.photoOn!=='no'?0:-0.08,rk={i:0,own:[]},ot={i:0,own:[]},lg={i:0,own:[]},bg={i:0,own:[]};
  const cyc=(arr,i,dx)=>{const q=arr[i%arr.length],r=Math.floor(i/arr.length);return{x:W*(q[0]+(q[0]<0.25?sh:0))+r*dx,y:H*q[1]}};
  const rankSl=[[0.29,0.71],[0.57,0.71],[0.235,0.71],[0.625,0.71]],rankAt=i=>cyc(rankSl,i,24);
  const pinSl=[[0.43,0.585],[0.375,0.585],[0.485,0.585],[0.43,0.465],[0.375,0.465],[0.485,0.465],[0.2,0.5],[0.2,0.66],[0.2,0.82],[0.29,0.45],[0.57,0.45]],pinAt=i=>cyc(pinSl,i,22);
  const bigSl=[[0.2,0.56],[0.2,0.82],[0.43,0.47],[0.52,0.45],[0.34,0.45]],bigAt=i=>cyc(bigSl,i,20);
  const slots=[[0.66,0.56],[0.66,0.81],[0.735,0.56],[0.735,0.81],[0.2,0.56],[0.2,0.82],[0.66,0.37],[0.735,0.37],[0.2,0.4]],logoAt=i=>cyc(slots,i,18);
  S.badges.forEach(b=>{const k='badge-'+b.id;if(ov[k]){P[k]=ov[k];return}P[k]=b.c==='rank'?pick(rankAt,rk):(b.c==='beret'||b.c==='other')?pick(bigAt,bg):pick(pinAt,ot)});
  S.logos.forEach(l=>{const k='logo-'+l.id;P[k]=ov[k]?ov[k]:pick(logoAt,lg)});
  P.plate={x:W*0.43,y:H*0.8};
  if(cr)P.creed={x:W*0.865,y:H*0.69};
 }
 const sx=24+58;if(c.sw==='open'){P.sword={x:sx,y:H*(c.id==='std'?0.24:0.16)};P.scab={x:sx,y:H*(c.id==='std'?0.45:0.31)}}else P.sword={x:sx,y:H*0.2};
 const o=S.pos[c.id]||{};for(const k in P)if(o[k])P[k]={...o[k]};
 if(P.sword)P.sword.x=sx;if(P.scab)P.scab.x=sx;
 const keep=S.pos[c.id]=S.pos[c.id]||{};for(const k in P)if(!keep[k])keep[k]={x:P[k].x,y:P[k].y};
 return P;
}

function defs(fr,bg,W,H,t){
 const gr=(id,st,x2=0,y2=1)=>`<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${st.map((c,i)=>`<stop offset="${(i/(st.length-1)).toFixed(3)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
 return `<defs>${gr('frG',[tintHex(fr.c,22),fr.c,fr.c2],1,1)}${gr('bgG',[tintHex(bg.c,10),bg.c,bg.c2],0.35,1)}${gr('brass',['#fff1b8','#f0c64a','#a8761a','#f5d66e'])}${gr('scab',['#4a4a4a','#141414','#060606','#2c2c2c'])}${gr('steel',['#fbfcfd','#c3cad1','#eef1f4','#7f878f'])}${gr('pg',['#f8e39a','#d9ad4a','#f3d77f','#b88d30'])}${gr('ps',['#ffffff','#c9ced3','#eef0f2','#9ca3aa'])}
<linearGradient id="glT" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3cf" stop-opacity=".4"/><stop offset="1" stop-color="#fff3cf" stop-opacity="0"/></linearGradient>
<linearGradient id="glB" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#fff3cf" stop-opacity=".4"/><stop offset="1" stop-color="#fff3cf" stop-opacity="0"/></linearGradient>
<linearGradient id="glL" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff3cf" stop-opacity=".4"/><stop offset="1" stop-color="#fff3cf" stop-opacity="0"/></linearGradient>
<linearGradient id="glR" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#fff3cf" stop-opacity=".4"/><stop offset="1" stop-color="#fff3cf" stop-opacity="0"/></linearGradient>
<filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.01 0.2" numOctaves="3" seed="7"/><feColorMatrix type="saturate" values="0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
<filter id="brush" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.003 0.6" numOctaves="2" seed="3"/><feColorMatrix type="saturate" values="0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
<filter id="sh" x="-20%" y="-40%" width="140%" height="180%"><feDropShadow dx="2" dy="4" stdDeviation="2.5" flood-color="#000" flood-opacity=".45"/></filter>
<filter id="soft"><feGaussianBlur stdDeviation="7"/></filter>
<pattern id="fret" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M3 3h14v14h-8v-5h3" fill="none" stroke="#5e420f" stroke-width="1.8" opacity=".55"/></pattern>
<pattern id="camo" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#6f7d4a"/><rect width="4" height="4" fill="#4c5a32"/><rect x="6" y="4" width="4" height="4" fill="#9aa36b"/><rect x="2" y="8" width="4" height="4" fill="#3e4a29"/><rect x="8" width="4" height="2" fill="#8a9460"/></pattern>
<clipPath id="inner"><rect x="${t}" y="${t}" width="${W-2*t}" height="${H-2*t}"/></clipPath></defs>`;
}

function sword(L,part){
 const g=[],hx=0.155*L,x0=hx+8,f=n=>n.toFixed(1);
 if(part!=='blade'){
  g.push(`<path d="M${f(x0)} -8.5 L${f(L-34)} -7 Q${f(L-4)} -7 ${f(L-4)} 0 Q${f(L-4)} 7 ${f(L-34)} 7 L${f(x0)} 8.5 Z" fill="url(#scab)"/><line x1="${f(x0+10)}" y1="-4" x2="${f(L-40)}" y2="-3.5" stroke="#fff" stroke-opacity=".16" stroke-width="2"/>`);
  g.push(`<path d="M${f(x0)} -11 H${f(x0+0.05*L)} L${f(x0+0.07*L)} 0 L${f(x0+0.05*L)} 11 H${f(x0)} Z" fill="url(#brass)"/><circle cx="${f(x0+0.03*L)}" cy="18" r="6.5" fill="none" stroke="url(#brass)" stroke-width="2.6"/>`);
  const b=x0+0.25*L;
  g.push(`<path d="M${f(b-0.04*L)} 0 L${f(b-0.016*L)} -10 H${f(b+0.016*L)} L${f(b+0.04*L)} 0 L${f(b+0.016*L)} 10 H${f(b-0.016*L)} Z" fill="url(#brass)"/><circle cx="${f(b)}" cy="18" r="6.5" fill="none" stroke="url(#brass)" stroke-width="2.6"/>`);
  const c0=L-0.13*L;
  g.push(`<path d="M${f(c0-0.025*L)} 0 L${f(c0)} -8.5 H${f(L-12)} Q${f(L+2)} -8 ${f(L+2)} 0 Q${f(L+2)} 8 ${f(L-12)} 8.5 H${f(c0)} Z" fill="url(#brass)"/>`);
 }else{
  g.push(`<path d="M${f(x0)} -5 L${f(L-46)} -3.4 L${f(L)} 0 L${f(L-46)} 3.4 L${f(x0)} 5 Z" fill="url(#steel)" stroke="#6f777f" stroke-width=".8"/><line x1="${f(x0+8)}" y1="-1" x2="${f(L-60)}" y2="-.6" stroke="#fff" stroke-opacity=".8" stroke-width="1.4"/><path d="M${f(x0+24)} 1.5 q 16 -4 32 0 t 32 0 t 32 0 t 32 0" fill="none" stroke="#8d959d" stroke-width="1"/>`);
 }
 if(part!=='scab'){
  g.push(`<path d="M${f(hx-2)} -10 Q${f(hx+12)} 10 ${f(hx-2)} 30 C${f(hx-0.03*L)} 36 ${f(hx-0.055*L)} 30 ${f(hx-0.065*L)} 18 L${f(hx-0.02*L)} 6 Z" fill="url(#brass)"/><path d="M${f(hx-0.01*L)} 12 q -10 6 -20 4 M${f(hx-0.012*L)} 22 q -14 4 -26 -2" fill="none" stroke="#7a5512" stroke-width="1.2" opacity=".7"/>`);
  g.push(`<path d="M${f(hx)} 8 C${f(hx-0.004*L)} 36 ${f(0.06*L)} 40 ${f(0.034*L)} 9" fill="none" stroke="url(#brass)" stroke-width="5.5" stroke-linecap="round"/>`);
  g.push(`<rect x="${f(0.03*L)}" y="-8.5" width="${f(hx-0.03*L-6)}" height="17" rx="7.5" fill="#151515"/>`);
  for(let x=0.036*L;x<hx-10;x+=6.5)g.push(`<line x1="${f(x)}" y1="-7.5" x2="${f(x+4.5)}" y2="7.5" stroke="#c99a35" stroke-width="1.3"/>`);
  g.push(`<line x1="${f(0.03*L)}" y1="-8.5" x2="${f(hx-4)}" y2="-9" stroke="url(#brass)" stroke-width="3.5" stroke-linecap="round"/>`);
  g.push(`<path d="M${f(0.042*L)} -9 C${f(0.03*L)} -17 ${f(0.004*L)} -15 0 -6 C-3 0 -1 7 ${f(0.01*L)} 9 C${f(0.024*L)} 12 ${f(0.036*L)} 11 ${f(0.042*L)} 8.5 Z" fill="url(#brass)"/><path d="M${f(0.012*L)} -8 q 4 4 0 8 M${f(0.022*L)} -10 q 4 6 0 12" fill="none" stroke="#7a5512" stroke-width="1" opacity=".7"/>`);
  g.push(`<rect x="${f(hx-3)}" y="-14" width="8" height="28" rx="2" fill="url(#brass)"/><rect x="${f(x0-2)}" y="-7" width="7" height="14" fill="url(#brass)"/>`);
  const cx=hx-0.05*L;
  g.push(`<path d="M${f(hx-0.02*L)} 12 C${f(hx-0.03*L)} 40 ${f(cx+4)} 56 ${f(cx)} 70" fill="none" stroke="#d9a43a" stroke-width="2.6"/><ellipse cx="${f(cx)}" cy="75" rx="6" ry="5.5" fill="url(#brass)"/><path d="M${f(cx-6)} 80 Q${f(cx-10)} 98 ${f(cx-9)} 110 H${f(cx+9)} Q${f(cx+10)} 98 ${f(cx+6)} 80 Z" fill="#e3a63e"/><path d="M${f(cx-5)} 84 V108 M${f(cx-1.5)} 84 V109 M${f(cx+2)} 84 V109 M${f(cx+5.5)} 84 V108" stroke="#a8711c" stroke-width="1"/>`);
 }
 return `<g filter="url(#sh)">${g.join('')}</g>`;
}

const item=(id,p,inner,hw,hh,lab)=>`<g class="it" data-id="${id}" tabindex="0" role="button" aria-label="Move ${esc(lab||id.replace(/\d+$/,''))}" transform="translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})"><rect class="hit" x="${-hw}" y="${-hh}" width="${hw*2}" height="${hh*2}" rx="4" fill="transparent"/>${inner}</g>`;
const tl=(s,fs,mx,y,fill,wt)=>{const est=s.length*fs*0.56;return `<text x="0" y="${y}" text-anchor="middle" dominant-baseline="central" font-family="Barlow,Arial,sans-serif" font-weight="${wt}" font-size="${fs}" fill="${fill}"${est>mx?` textLength="${mx}" lengthAdjust="spacingAndGlyphs"`:''}>${esc(s)}</text>`};

function plateSVG(id,p,l1,l2,t){
 const w=140,sub=String(l2||'').split('\n').map(x=>x.trim()).filter(Boolean).slice(0,5);if(!l1&&!sub.length)l1='Rank and name';
 const v=!t.plate,f1=v?13.5:11.5,f2=v?9.5:8.2,g1=v?16:14,g2=v?10.5:10,pad=v?2:7,h=Math.max(40,pad*2+g1+sub.length*g2),top=-h/2+pad;
 const ink=v?t.vinyl:(t.plate==='pg'?'#2e220a':'#22272c'),mx=v?168:w-16;
 let txt=tl(l1.toUpperCase(),f1,mx,top+g1/2,ink,700);sub.forEach((x,i)=>{txt+=tl(x.toUpperCase(),f2,mx,top+g1+g2*i+g2/2,ink,600)});
 if(v)return item(id,p,`<g filter="url(#sh)">${txt}</g>`,86,h/2,'name text');
 return item(id,p,`<g filter="url(#sh)"><rect x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" rx="2" fill="url(#${t.plate})"/></g><rect x="${-w/2+4}" y="${-h/2+4}" width="${w-8}" height="${h-8}" fill="none" stroke="${ink}" stroke-opacity=".3"/>${txt}`,w/2+3,h/2+3,'name plate');
}
// One of the 5 generic shapes (SHAPES in data.js), centred on 0,0, w × h in viewBox units.
const shapeSVG=(sh,w,h,attrs,rx=3)=>{const f=n=>n.toFixed(1);
 if(sh==='triangle')return `<path d="M0 ${f(-h/2)} L${f(w/2)} ${f(h/2)} L${f(-w/2)} ${f(h/2)} Z" stroke-linejoin="round" ${attrs}/>`;
 if(sh==='circle'||sh==='oval')return `<ellipse rx="${f(w/2)}" ry="${f(h/2)}" ${attrs}/>`;
 return `<rect x="${f(-w/2)}" y="${f(-h/2)}" width="${f(w)}" height="${f(h)}" rx="${rx}" ${attrs}/>`};
const isSq=sh=>sh==='square'||sh==='circle';
// Text room inside each shape: [max text width as share of w, vertical offset as share of h]
const shapeText=sh=>sh==='triangle'?[0.45,0.18]:sh==='circle'||sh==='oval'?[0.72,0]:[1,0];

function logoSVG(id,p,l,i){
 if(l.own){const sh=l.shape||'rect',w=clampN(l.w,2,30)*CM,h=isSq(sh)?w:clampN(l.h,2,30)*CM,f=Math.max(5,Math.min(10,Math.min(w,h)*0.2)),[tw,ty]=shapeText(sh),mx=Math.max(10,w*tw-10),y0=h*ty;
  const inset=sh==='triangle'?[w-14,h-10]:[w-6,h-6];
  return item(id,p,`<g filter="url(#sh)">${shapeSVG(sh,w,h,'fill="url(#ps)"')}</g>${shapeSVG(sh,inset[0],inset[1],'fill="none" stroke="#5b6168" stroke-dasharray="4 3"',2)}${tl(l.n.toUpperCase(),f,mx,y0-f*0.6,'#2a2f34',700)}${tl(isSq(sh)?`${+l.w} CM`:`${+l.w} × ${+l.h} CM`,f*0.8,mx,y0+f*0.8,'#4a5057',600)}`,w/2+2,h/2+2,l.n+' logo')}
 const col=LOGOFILL[i%LOGOFILL.length];
 return item(id,p,`<g transform="scale(1.08)"><g filter="url(#sh)"><rect x="-29" y="-29" width="58" height="58" rx="2" fill="url(#pg)"/></g><rect x="-25" y="-25" width="50" height="50" fill="none" stroke="#7a5a18" stroke-opacity=".45"/><path d="M0 -21 L14 -15 Q14 1 0 11 Q-14 1 -14 -15 Z" fill="${col}"/><path d="M0 -13 L5 -5 L0 5 L-5 -5Z" fill="#f2d98a"/><text y="20" text-anchor="middle" dominant-baseline="central" font-family="Barlow,sans-serif" font-weight="700" font-size="7.5" fill="#33260a">${esc(fit(l.n.toUpperCase(),13))}</text></g>`,34,34,l.n+' logo');
}
const rifle=m=>`<g fill="${m}"><rect x="-33" y="-1.5" width="42" height="3"/><rect x="-35.5" y="-3" width="4" height="6" rx="1"/><rect x="-25" y="-2.7" width="3" height="5.4" rx=".8"/><rect x="-12" y="-2.7" width="3" height="5.4" rx=".8"/><rect x="4" y="-2.9" width="12" height="5.8" rx="1"/><path d="M14 -2.9 L33 -4.6 Q35.5 0.5 33 6.4 L16 3.4 Z"/></g><path d="M7 2.9 q4 6 8 0" fill="none" stroke="${m}" stroke-width="1.5"/>`;
const crossed=(m,k)=>`<g transform="scale(${k})"><g transform="rotate(38)">${rifle(m)}</g><g transform="scale(-1 1) rotate(38)">${rifle(m)}</g></g>`;
function badgeSVG(id,p,b){
 const no1=S.uniform==='No. 1',n=b.n||'',lab=get(BCATS,b.c).short+' '+n;
 const wing='M-4 0 C-11 -8 -23 -9 -29 -5 C-23 -3 -17 0 -11 2 C-16 3 -21 3 -25 5 C-17 7 -10 5 -4 3 Z';
 const wrap=(art,hw,hh,k=1)=>item(id,p,`<g filter="url(#sh)"><g transform="scale(${k})">${art}</g></g>`,hw*k,hh*k,lab);
 switch(b.c){
  case 'rank':{const bars=/cpt/i.test(n)?3:/lta/i.test(n)?2:1,crest=/sltc|col/i.test(n)?3:/ltc/i.test(n)?2:/maj/i.test(n)?1:0;let r='';
   if(crest)for(let k=0;k<crest;k++)r+=`<circle cy="${-16+k*14}" r="6" fill="${no1?'url(#brass)':'#111'}"/>`;else for(let k=0;k<bars;k++)r+=`<rect x="-15" y="${-11+k*9}" width="30" height="5.5" fill="${no1?'url(#brass)':'#111'}"/>`;
   return item(id,p,`<g filter="url(#sh)"><path d="M-26.5 58 V-45 Q-26.5 -58 0 -58 Q26.5 -58 26.5 -45 V58 Z" fill="${no1?'#141414':'url(#camo)'}" stroke="${no1?'#b3202a':'#2f3a22'}" stroke-width="${no1?2.8:1.6}"/></g><circle cy="-43" r="5.5" fill="${no1?'url(#brass)':'#2b2b2b'}"/>${r}<text y="48" text-anchor="middle" font-family="Barlow,sans-serif" font-weight="700" font-size="8.5" fill="${no1?'#e5c262':'#111'}">SINGAPURA</text>`,28,60,'rank '+n)}
  case 'wings':return wrap(`<path d="${wing}" fill="url(#brass)"/><path d="${wing}" fill="url(#brass)" transform="scale(-1 1)"/><circle r="5.5" fill="url(#brass)"/><circle r="2.5" fill="#7a1f24"/>`,31,12,0.85);
  case 'collar':{if(b.k==='flags'){const fl=`<line x1="0" y1="15" x2="0" y2="-15" stroke="#d6dade" stroke-width="2.2" stroke-linecap="round"/><rect x="-12.5" y="-15" width="12.5" height="10" fill="#c8202a" stroke="#8e1219" stroke-width=".5"/><rect x="-12.5" y="-10" width="12.5" height="5" fill="#f4f4f4"/>`;return wrap(`<g transform="rotate(-28)">${fl}</g><g transform="scale(-1 1) rotate(-28)">${fl}</g>`,17,17,0.6)}return wrap(crossed('url(#brass)',0.55),20,15)}
  case 'tab':return wrap(`<path d="M-29 5 Q0 -10 29 5 L29 13.5 Q0 -1.5 -29 13.5 Z" fill="#e3d067" stroke="#1a1a1a" stroke-width="1.6" stroke-linejoin="round"/><path id="tp-${esc(b.id)}" d="M-29 9.6 Q0 -5.4 29 9.6" fill="none"/><text font-family="Barlow,sans-serif" font-weight="800" font-size="7" fill="#1a1a1a" dominant-baseline="central"><textPath href="#tp-${esc(b.id)}" startOffset="50%" text-anchor="middle"${n.length>8?' textLength="42" lengthAdjust="spacingAndGlyphs"':''}>${esc(n.toUpperCase())}</textPath></text>`,30,12,0.8);
  case 'patch':return wrap(`<rect x="-23" y="-27" width="46" height="54" rx="8" fill="#55603d"/><rect x="-19" y="-23" width="38" height="46" rx="6" fill="none" stroke="#c9b98a" stroke-dasharray="3 2"/><circle cy="-3" r="11" fill="#2a3320"/><path d="M0 -10 L3 -4 L9 -3 L4 1 L6 7 L0 4 L-6 7 L-4 1 L-9 -3 L-3 -4Z" fill="#c9b98a"/>`,25,29);
  case 'beret':{const col=/maroon|commando|red/i.test(n)?'#5c1a20':/black|armou?r/i.test(n)?'#1a1a1a':/blue|navy|police|rsaf/i.test(n)?'#1e2f5a':'#2f3d25';
   return wrap(`<ellipse rx="78" ry="40" fill="${col}"/><ellipse cx="-6" cy="-12" rx="56" ry="18" fill="${tintHex(col,14)}"/><circle cx="-40" cy="4" r="14" fill="url(#brass)"/>`,80,42)}
  case 'medal':return wrap(`<rect x="-10" y="-28" width="20" height="22" fill="#a3161c"/><rect x="-3" y="-28" width="6" height="22" fill="#f2f2f2"/><circle cy="7" r="13" fill="url(#brass)"/><circle cy="7" r="8" fill="none" stroke="#7a5512" stroke-width="1.2"/>`,15,29);
  case 'other':{const w=clampN(b.w,1,40)*CM,h=isSq(b.shape)?w:clampN(b.h,1,40)*CM,f=Math.max(5,Math.min(10,h*0.22));
   const shp=shapeSVG(b.shape,w,h,'fill="#d9d3c4" stroke="#8a7a55" stroke-width="1.5"');
   return item(id,p,`<g filter="url(#sh)">${shp}</g>${tl(n.toUpperCase(),b.shape==='triangle'?f*0.8:f,b.shape==='triangle'?w*0.45:w*0.8,b.shape==='triangle'?h*0.18:0,'#3b3426',700)}`,w/2+2,h/2+2,lab)}
  default:{const met=b.m==='silver'?'url(#ps)':'url(#brass)',edge=b.m==='silver'?'#6f767d':'#7a5512';
   if(b.k==='ippt'){const sv=b.m==='silver',fc=sv?'#e3e6e9':'#ecc65c',ed=sv?'#737a81':'#86601a',hi=sv?'#ffffff':'#fff2c2';
    const fig=(c,w)=>`<g fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"><path d="M11.5 -8 A14 14 0 1 1 3.6 -13.5"/><path d="M-3 -3 L3 3.5"/><path d="M-3 -2 L-8.5 1"/><path d="M-1.5 -1.5 L2.2 -5.2"/><path d="M3 3.5 L10 9.6"/><path d="M3 3.5 L-1 7.6 L-0.5 12"/></g><circle cx="-5.6" cy="-6.6" r="${(3.4+(w-2.8)/2).toFixed(2)}" fill="${c}"/><path d="M8 -15.1 L9 -12.4 L11.9 -12.3 L9.6 -10.5 L10.4 -7.7 L8 -9.3 L5.6 -7.7 L6.4 -10.5 L4.1 -12.3 L7 -12.4Z" fill="${c}" stroke="${c}" stroke-width="${(w-2.8).toFixed(2)}" stroke-linejoin="round"/>`;
    return wrap(`${fig(ed,4)}${fig(fc,2.8)}<path d="M-12.2 6 A14 14 0 0 1 -9 -10.5" fill="none" stroke="${hi}" stroke-width="1" opacity=".8"/><circle cx="-6.6" cy="-7.6" r="1.1" fill="${hi}" opacity=".9"/>`,17,17,0.72)}
   if(b.k==='marks')return wrap(crossed(met,0.55),20,15);
   if(b.k==='jcc'){let lv='';for(let i=0;i<5;i++){const a=(188+i*15)*Math.PI/180,x=Math.cos(a)*11.5,y=Math.sin(a)*-6.5+3;lv+=`<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="3.4" ry="1.4" transform="rotate(${-30+i*14} ${x.toFixed(1)} ${y.toFixed(1)})"/>`}
    return wrap(`<ellipse rx="26" ry="15.5" fill="#121212"/><ellipse rx="20" ry="10.5" fill="none" stroke="url(#brass)" stroke-width="4.2"/><ellipse rx="15" ry="6.6" fill="none" stroke="#9a2020" stroke-width="1.1"/><g fill="#f0d27a" stroke="#7a5a14" stroke-width=".4">${lv}</g><g fill="#f0d27a" stroke="#7a5a14" stroke-width=".4" transform="scale(-1 1)">${lv}</g><path d="M0 18 L-2.4 -3.5 L2.4 -3.5 Z" fill="url(#ps)" stroke="#6f767d" stroke-width=".6"/><rect x="-5.5" y="-5.6" width="11" height="2.4" rx="1" fill="url(#ps)"/><rect x="-1.7" y="-13" width="3.4" height="7.6" rx="1.2" fill="#9aa1a8"/><circle cy="-14.4" r="2.2" fill="url(#ps)"/>`,27,19,0.8)}
   if(b.k==='diver')return wrap(`<circle r="13" fill="url(#brass)"/><circle r="9" fill="#1e2f5a"/><path d="M-7 2 q3.5 -3 7 0 t7 0 M-7 6 q3.5 -3 7 0 t7 0" fill="none" stroke="#e5c262" stroke-width="1.3"/><circle cy="-3" r="3" fill="#e5c262"/>`,15,15);
   return wrap(`<circle r="13" fill="url(#brass)"/><circle r="8.5" fill="#5a1a1e"/><circle r="3.5" fill="url(#brass)"/>`,15,15)}
 }
}
function photoSVG(p){
 return item('photo',p,`<g filter="url(#sh)"><rect x="-60" y="-75" width="120" height="150" fill="#15120f"/></g><g transform="scale(1.43 1.3)"><rect x="-35" y="-51" width="70" height="102" fill="#e8e5de"/><rect x="-35" y="-51" width="34" height="40" fill="#d0232f"/><rect x="-35" y="-11" width="34" height="18" fill="#f6f6f6"/><path d="M-1 -26 Q8 -34 18 -26 L17 -21 H-1Z" fill="#1d1d1d"/><circle cx="8" cy="-15" r="8.5" fill="#c99872"/><path d="M-14 51 Q-12 4 8 -4 Q28 4 30 51 Z" fill="#fbfbfb" stroke="#d6d6d6"/><rect x="1" y="6" width="12" height="3" fill="url(#brass)"/></g>`,61,76,'photo frame');
}

const CREED=['I AM AN OFFICER','OF THE SINGAPORE ARMED FORCES','MY DUTY IS','TO LEAD, TO EXCEL AND TO OVERCOME','I LEAD MY MEN BY EXAMPLE','I ANSWER FOR THEIR','TRAINING, MORALE AND DISCIPLINE','I MUST EXCEL IN EVERYTHING I DO','I SERVE WITH','PRIDE, HONOUR AND INTEGRITY','I WILL OVERCOME ADVERSITY WITH','COURAGE, FORTITUDE AND DETERMINATION','I DEDICATE MY LIFE TO SINGAPORE'];
function creedSVG(p,t){
 const std=cs().id==='std',w=std?130:158,h=std?54:140,vin=S.creedStyle==='vinyl',ink=vin?(t.vinyl||'#dcb64c'):'#2e220a';
 let body=tl(S.creed.toUpperCase(),std?9:11,w-16,-h/2+(std?12:14),ink,700);
 if(!std&&/officer/i.test(S.creed)){const st=(h-34)/CREED.length;CREED.forEach((l,i)=>{body+=tl(l,5.4,w-18,-h/2+29+i*st,ink,600)})}
 else{const n=std?2:9,st=std?11:13;for(let i=0;i<n;i++){const lw=(w-34)*(i%3===2?0.7:i%2?0.88:1);body+=`<rect x="${-lw/2}" y="${-h/2+(std?24:30)+i*st}" width="${lw}" height="2.5" rx="1" fill="${ink}" opacity=".7"/>`}}
 return item('creed',p,vin?`<g filter="url(#sh)">${body}</g>`:`<g filter="url(#sh)"><rect x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" rx="2" fill="url(#pg)"/></g>${body}`,w/2+3,h/2+3,'creed');
}
function callSVG(p,W,H){
 const s=S.callText.trim(),col=get(CC,S.callColor).c,isC=cjk(s),n=[...s].length,k=isC?1:0.55,fs=Math.min(H*0.44,W*0.5/Math.max(1,n*k));
 const ff=isC?"'Songti SC','STSong','Noto Serif CJK SC','SimSun',serif":"'Barlow Condensed',sans-serif";
 return item('call',p,`<text text-anchor="middle" dominant-baseline="central" font-family="${ff}" font-weight="700" font-size="${fs.toFixed(0)}" fill="${col}">${esc(s)}</text>`,n*fs*k/2+4,fs*0.55,'background characters');
}

function draw(){
 const c=cs(),{W,H}=dims(),t=24,fr=get(FRAMES,S.frame),bg=get(BGS,S.bg),tx=get(TEXTS,S.text),on=S.lights;
 POS=layout();
 const band=`M0 0H${W}V${H}H0Z M${t} ${t}V${H-t}H${W-t}V${t}Z`;
 let s=defs(fr,bg,W,H,t);
 s+=`<rect x="${t-2}" y="${t-2}" width="${W-2*t+4}" height="${H-2*t+4}" fill="url(#bgG)"/>`;
 if(bg.tex)s+=`<rect x="${t}" y="${t}" width="${W-2*t}" height="${H-2*t}" fill="#888" filter="url(#${bg.tex})" opacity="${bg.tex==='grain'?.38:.3}" style="mix-blend-mode:multiply"/>`;
 s+=`<g clip-path="url(#inner)"><rect x="${t}" y="${t}" width="${W-2*t}" height="${H-2*t}" fill="none" stroke="#000" stroke-opacity=".5" stroke-width="16" filter="url(#soft)"/>`;
 if(POS.call)s+=callSVG(POS.call,W,H);
 const L=W-2*t-120,x0=t+58;
 const swI=(id,lab,inner)=>{const p=POS[id];return `<g class="it" data-id="${id}" data-axis="y" tabindex="0" role="button" aria-label="Move ${lab} up or down" transform="translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})"><rect class="hit" x="-6" y="-22" width="${L+12}" height="44" rx="6" fill="transparent"/>${inner}</g>`};
 if(c.sw==='open')s+=swI('scab','scabbard',sword(L,'scab'))+swI('sword','sword',sword(L,'blade'));
 else s+=swI('sword','sword',sword(L,'full'));
 if(c.personal){if(POS.photo)s+=photoSVG(POS.photo);S.badges.forEach(b=>{const k='badge-'+b.id;if(POS[k])s+=badgeSVG(k,POS[k],b)})}
 S.logos.forEach((l,i)=>{const k='logo-'+l.id;s+=logoSVG(k,POS[k],l,i)});
 if(POS.creed)s+=creedSVG(POS.creed,tx);
 s+=plateSVG('plate',POS.plate,S.rank.trim(),S.batch.trim(),tx);
 if(S.led==='cob'){
  const lit=on?'#fff4cf':'#8d8a80',op=on?1:0,iw=W-2*t,ih=H-2*t,gp='class="glow" style="pointer-events:none"';
  s+=`<rect ${gp} x="${t}" y="${t}" width="${iw}" height="${H*0.34}" fill="url(#glT)" opacity="${op}"/><rect ${gp} x="${t}" y="${H-t-H*0.34}" width="${iw}" height="${H*0.34}" fill="url(#glB)" opacity="${op}"/><rect ${gp} x="${t}" y="${t}" width="${W*0.13}" height="${ih}" fill="url(#glL)" opacity="${op}"/><rect ${gp} x="${W-t-W*0.13}" y="${t}" width="${W*0.13}" height="${ih}" fill="url(#glR)" opacity="${op}"/>`;
  s+=`<g fill="${lit}"><rect x="${t+2}" y="${t+2}" width="${iw-4}" height="4" rx="2"/><rect x="${t+2}" y="${H-t-6}" width="${iw-4}" height="4" rx="2"/><rect x="${t+2}" y="${t+2}" width="4" height="${ih-4}" rx="2"/><rect x="${W-t-6}" y="${t+2}" width="4" height="${ih-4}" rx="2"/></g>`;
 }else if(S.led!=='none'){
  const loc=S.led==='2'?'both':S.ledLoc,cob=false,gh=H*0.5,op=on?(cob?1:0.8):0,lit=on?'#fff6d2':'#8d8a80';
  const strip=y=>{let r=`<rect x="${t}" y="${y}" width="${W-2*t}" height="6" fill="#2a2620"/>`;if(cob)r+=`<rect x="${t+4}" y="${y+1.5}" width="${W-2*t-8}" height="3" rx="1.5" fill="${lit}"/>`;else{let d='';for(let x=t+8;x<W-t-4;x+=11)d+=`<circle cx="${x}" cy="${y+3}" r="1.9"/>`;r+=`<g fill="${lit}">${d}</g>`}return r};
  if(loc!=='bottom')s+=strip(t)+`<rect class="glow" x="${t}" y="${t+6}" width="${W-2*t}" height="${gh}" fill="url(#glT)" opacity="${op}" style="pointer-events:none"/>`;
  if(loc!=='top')s+=strip(H-t-6)+`<rect class="glow" x="${t}" y="${H-t-6-gh}" width="${W-2*t}" height="${gh}" fill="url(#glB)" opacity="${op}" style="pointer-events:none"/>`;
 }
 s+=`</g><path d="${band}" fill="url(#frG)" fill-rule="evenodd"/>`;
 if(fr.tex)s+=`<path d="${band}" fill="#888" fill-rule="evenodd" filter="url(#grain)" opacity=".4" style="mix-blend-mode:multiply"/>`;
 if(fr.fret)s+=`<path d="${band}" fill="url(#fret)" fill-rule="evenodd"/>`;
 if(fr.trim)s+=`<rect x="${t-5}" y="${t-5}" width="${W-2*t+10}" height="${H-2*t+10}" fill="none" stroke="${fr.trim}" stroke-width="3"/>`;
 s+=`<rect x="${t-1}" y="${t-1}" width="${W-2*t+2}" height="${H-2*t+2}" fill="none" stroke="#000" stroke-opacity=".55" stroke-width="2"/><rect x="1" y="1" width="${W-2}" height="${H-2}" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="2"/>`;
 pv.setAttribute('viewBox',`0 0 ${W} ${H}`);pv.dataset.o='h';pv.innerHTML=s;
}
