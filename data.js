// data.js — catalogue: cases, frames, backgrounds, items, prices, sizes, group-buy tiers, sample design
// Loaded as a classic script (no build step). Top-level const/function names are shared with the other site scripts.
(globalThis.SC_V=globalThis.SC_V||{}).data='2026-12-02.14'; // asset version: same as design.html (see the comment there)

const CASES=[
 {id:'psh',name:'Personalised sheathed, horizontal',o:'h',sw:'full',personal:true,noteT:'108 × 40 cm. Comes with {free} unit logos, a photo frame, a name plate and a creed plate.'},
 {id:'puh',name:'Personalised unsheathed, horizontal',o:'h',sw:'open',personal:true,noteT:'108 × 40 cm. Comes with {free} unit logos, a photo frame, a name plate and a creed plate.'}
];
const FRAMES=[
 {id:'rustic_gold',name:'Rustic gold',c:'#9c7a3c',c2:'#5e4520',tex:'grain'},
 {id:'gold',name:'Gold',c:'#e0bb55',c2:'#a07b22'},
 {id:'black_gold',name:'Black with gold trim',c:'#2a2723',c2:'#0e0d0c',trim:'#d8b04c'},
 {id:'wood_gold',name:'Wood with gold trim',c:'#7a4a26',c2:'#4a2a12',trim:'#d8b04c',tex:'grain'},
 {id:'oriental_gold',name:'Oriental gold',c:'#c99a3a',c2:'#7d5a17',fret:true},
 {id:'rustic_silver',name:'Rustic silver',c:'#8f9194',c2:'#55575a',tex:'grain'},
 {id:'silver',name:'Silver',c:'#d9dcdf',c2:'#8e9399'},
 {id:'black_silver',name:'Black with silver trim',c:'#2a2723',c2:'#0e0d0c',trim:'#c9ced3'},
 {id:'wood',name:'Wood',c:'#7a4a26',c2:'#4a2a12',tex:'grain'},
 {id:'black',name:'Black',c:'#2a2723',c2:'#0e0d0c'}
];
const BGS=[
 {id:'silver_brushed',name:'Silver brushed',c:'#c4c8cc',c2:'#9aa0a6',tex:'brush'},
 {id:'gold_brushed',name:'Gold brushed',c:'#d6b462',c2:'#a8842f',tex:'brush'},
 {id:'t_wood',name:'T wood',c:'#9a6235',c2:'#6e4220',tex:'grain'},
 {id:'pine',name:'Pine wood',c:'#dcb886',c2:'#b98f5a',tex:'grain'},
 {id:'dark_wood',name:'Dark wood',c:'#4a2c18',c2:'#2c180b',tex:'grain'},
 {id:'pearl',name:'Pearl white',c:'#f3efe6',c2:'#ddd6c8'},
 {id:'black',name:'Black',c:'#1c1c1e',c2:'#0b0b0c'},
 {id:'maroon',name:'Commando red (maroon)',c:'#5e1a20',c2:'#3d0f14'},
 {id:'red',name:'Red',c:'#a3161c',c2:'#6e0c10'},
 {id:'dis_grey',name:'DIS grey (new)',c:'#6c6f71',c2:'#4b4e50'},
 {id:'navy',name:'Navy blue',c:'#1e2a47',c2:'#121a30'},
 {id:'police',name:'Police blue',c:'#1d3d73',c2:'#11264d'}
];
const TEXTS=[
 {id:'gold_plate',name:'Gold name plate',plate:'pg'},
 {id:'silver_plate',name:'Silver name plate',plate:'ps'},
 {id:'v_gold',name:'Gold vinyl',vinyl:'#dcb64c'},
 {id:'v_silver',name:'Silver vinyl',vinyl:'#d3d7db'},
 {id:'v_black',name:'Black vinyl',vinyl:'#141414'},
 {id:'v_white',name:'White vinyl',vinyl:'#f7f7f4'},
 {id:'v_red',name:'Red vinyl',vinyl:'#c8202a'}
];
const LEDS=[{id:'none',name:'No LED'},{id:'1',name:'1 sided'},{id:'2',name:'2 sided'},{id:'cob',name:'COB LED'}];
const LOCS=[{id:'top',name:'Top'},{id:'bottom',name:'Bottom'},{id:'both',name:'Top and bottom'}];
const UNI=[{id:'No. 1',name:'No. 1 uniform'},{id:'No. 3',name:'No. 3 uniform'}];
const SRC=[{id:'self',name:'Self-provided (use eMart credits)'},{id:'seller',name:'Seller sources them'}];
const CSTYLE=[{id:'plate',name:'Gold plate',sub:'Free'},{id:'vinyl',name:'Vinyl style'}];
const CALLYN=[{id:'yes',name:'Yes'},{id:'no',name:'No'}];
const CC=[{id:'black',name:'Black',c:'#141414'},{id:'white',name:'White',c:'#f7f7f4'},{id:'gold',name:'Gold',c:'#d9b44a'},{id:'silver',name:'Silver',c:'#cfd3d8'},{id:'red',name:'Red',c:'#c8202a'},{id:'navy',name:'Navy blue',c:'#22325f'},{id:'brown',name:'Brown',c:'#6b4423'}];
const DEL=[{id:'collect',name:'Self collect at Ubi',sub:'Free'},{id:'deliver',name:'Delivery'}];
const PHOTO=[{id:'email',name:'Scan and email',sub:'Most popular'},{id:'mail',name:'Mail'},{id:'drop',name:'Drop off at office'}];
const INS=[{id:'yes',name:'Yes, send me samples'},{id:'no',name:'No, my instructor always tekan me'}];
const BCATS=[{id:'rank',name:'Rank epaulette',short:'Rank',ph:'Rank, e.g. 2LT'},{id:'wings',name:'Wings or qualification badge',short:'Wings',ph:'e.g. Para wings'},{id:'collar',name:'Collar badge or crossed rifles',short:'Collar',ph:'e.g. Infantry collar badge'},{id:'tab',name:'Shoulder tab or title',short:'Tab',ph:'e.g. Guards'},{id:'pin',name:'Cap badge or round badge',short:'Badge',ph:'e.g. OCS cap badge'},{id:'patch',name:'Cloth patch',short:'Patch',ph:'e.g. Unit patch'},{id:'beret',name:'Beret',short:'Beret',ph:'e.g. Green beret'},{id:'medal',name:'Medal or coin',short:'Medal',ph:'e.g. Unit coin'},{id:'other',name:'Other item (generic shape)',short:'Item',ph:'e.g. Name tag'}];
const QUICK=[{g:'Ranks',items:[['rank','2LT'],['rank','LTA'],['rank','CPT'],['rank','MAJ'],['rank','ME4']]},{g:'Badges',items:[['pin','IPPT Gold',{k:'ippt',m:'gold'}],['pin','IPPT Silver',{k:'ippt',m:'silver'}],['pin','Marksman',{k:'marks',m:'gold'}],['pin','Basic JCC No. 1',{k:'jcc'}],['wings','Para wings'],['pin','Combat Diver',{k:'diver'}],['pin','OCS cap badge'],['collar','Crossed rifles'],['collar','Signals collar pin',{k:'flags'}]]},{g:'Shoulder tabs',items:[['tab','RANGER'],['tab','GUARDS'],['tab','COMMANDO'],['tab','ARMOUR'],['tab','ARTILLERY'],['tab','ENGINEERS'],['tab','SIGNALS'],['tab','INFANTRY'],['tab','LOGISTICS']]}];
const SHAPES=[{id:'rect',name:'Rectangle'},{id:'square',name:'Square'},{id:'circle',name:'Circle'},{id:'oval',name:'Oval'},{id:'triangle',name:'Triangle'}];
const LTYPE=[{id:'unit',name:'Unit logo'},{id:'own',name:'My own logo',sub:'Enter its size'}];
const PON=[{id:'yes',name:'Include my photo',sub:'Free'},{id:'no',name:'Leave it out'}];
const uid=()=>Math.random().toString(36).slice(2,9),CM=1000/108,clampN=(v,a,b)=>Math.max(a,Math.min(b,+v||a));
// ---- Prices ----
// The seller's Settings sheet is the single source of price numbers: app.js loads them from the
// Apps Script price list (doGet in Code.gs) and passes them to applyPrices(). The values below are
// only the fallback shown, labelled "Fallback estimate", until then. Keys are the Settings keys.
// A tier of null means that perk is never unlocked (the seller's value was invalid).
const PRICE={'case.psh':318,'case.puh':332,'bg.silver_brushed':25,'bg.gold_brushed':25,
 'led.1':18,'led.2':28,'led.cob':30,'logos.free':3,'logos.extra':10,'text.vinyl':10,'creed.vinyl':25,
 'call.from':35,'delivery':30,'buy.tab':5,'deposit':50,'group.orders':20,
 'tier.led1':10,'tier.delivery':20,'tier.vinylName':40,'tier.vinylCreed':60,'tier.pct5':80,'tier.pct8':100,'tier.pct10':120};
BGS.forEach(b=>{if(!(('bg.'+b.id) in PRICE))PRICE['bg.'+b.id]=0});
const TIER_LABELS=[['tier.led1','Free 1-side LED'],['tier.delivery','Free delivery'],['tier.vinylName','Free vinyl name engraving'],['tier.vinylCreed','Free vinyl creed'],['tier.pct5','5% off'],['tier.pct8','8% off'],['tier.pct10','10% off']];
// Filled in by applyPrices() from PRICE.
const BUY={},GROUP={orders:0},TIERS=[];
const tierOn=k=>PRICE[k]!=null&&GROUP.orders>=PRICE[k];
// Take a price list (the live one from Settings, or PRICE itself at start-up) and copy its numbers
// into the catalogue, so prices, option labels and the group-buy display all read the same values.
// Anything missing or not a usable number keeps its current value.
function applyPrices(p){
 for(const k in PRICE){const v=p?p[k]:undefined;if(typeof v==='number'&&isFinite(v)&&v>=0)PRICE[k]=v;else if(v===null&&/^tier\./.test(k))PRICE[k]=null}
 CASES.forEach(c=>{c.price=PRICE['case.'+c.id];c.free=PRICE['logos.free'];c.note=c.noteT.replace('{free}',c.free)});
 BGS.forEach(b=>{b.add=PRICE['bg.'+b.id]});
 LEDS.forEach(l=>{if(l.id!=='none')l.add=PRICE['led.'+l.id]});
 TEXTS.forEach(t=>{if(t.vinyl)t.add=PRICE['text.vinyl']});
 get(CSTYLE,'vinyl').add=PRICE['creed.vinyl'];
 get(CALLYN,'yes').sub=fmt(PRICE['call.from'])+' to $55'; // the $55 top end isn't a Settings key
 get(DEL,'deliver').add=PRICE['delivery'];
 BUY.tab=PRICE['buy.tab'];GROUP.orders=PRICE['group.orders'];
 TIERS.length=0;TIER_LABELS.forEach(([k,l])=>{if(PRICE[k]!=null)TIERS.push([PRICE[k],l,k])});TIERS.sort((a,b)=>a[0]-b[0]);
}
const LOGOFILL=['#2f4a2a','#7a1f24','#1f3a6b','#4a4a4a','#6b4a1f','#3b2f5c'];

const SAMPLE={caseType:'puh',frame:'black_gold',bg:'t_wood',led:'none',ledLoc:'top',text:'gold_plate',rank:'',batch:'',rank2:'',batch2:'',logos:[{n:'SAF'},{n:'OCS'},{n:'Infantry'}],logoType:'unit',photoOn:'yes',uniform:'No. 1',badges:[{c:'rank',n:'2LT'},{c:'rank',n:'2LT'},{c:'wings',n:'Para wings'},{c:'collar',n:'Crossed rifles'},{c:'pin',n:'OCS cap badge'}],sourcing:'self',creedAdd:false,creed:"Officer's Creed",creedStyle:'plate',call:'no',callText:'勇往直前',callColor:'black',delivery:'collect',addrStreet:'',addrUnit:'',addrPostal:'',photo:'email',instructor:'no',email:'',phone:'',notes:'',lights:true,pos:{}};
