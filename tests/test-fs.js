// fs: new mandate leads — past clients (9–36 months), buyers / investors who closed through me, bidders not retained,
// timing declines 6+ months old, introducers; skipped when busy on an open deal, spoken to in the last 30 days, snoozed or
// dismissed, or declined for sector; Today + Deals entry points, sheet, Later / Not a lead with undo, New deal prefilled,
// AI draft (facts, no other parties), fallback, sending snoozes 90 days and logs, XSS, axe, overflow, scale
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
const seed=()=>{const td=todayISO(),D=n=>agAdd(td,n),T=n=>D(n)+'T10:00:00Z';
  S.clients.push({id:'k1',firstname:'Karim',name:'Client',company:'Desert Foods',ints:[]},{id:'b1',firstname:'Bader',name:'Buyer',company:'Gulf Holdings',ints:[]},{id:'b2',firstname:'Sara',name:'Bidder',company:'Atlas Capital',ints:[]},
    {id:'b3',firstname:'Omar',name:'Sector',company:'Nile Partners',ints:[]},{id:'b4',firstname:'Tala',name:'Timing',company:'Cedar Fund',ints:[]},{id:'i1',firstname:'Ines',name:'Intro',company:'Bridge Advisory',ints:[]},
    {id:'k2',firstname:'Rami',name:'Recent',ints:[]},{id:'k3',firstname:'Busy',name:'Client',ints:[]},{id:'k4',firstname:'Talked',name:'Lately',ints:[{id:'x1',src:'call',title:'Call',date:D(-10)}]});
  S.deals.push({id:'W1',title:'Project Palm',mandate:'sell',stage:'won',stageAt:T(-300),value:20000000,cur:'USD',contactId:'k1',by:'i1',hist:[],raise:{target:1},excl:{id:'b1',from:D(-340),until:D(-310)},
    ivs:[{id:'b1',st:'offer',amt:20000000},{id:'b2',st:'offer',amt:18000000},{id:'b3',st:'declined',dr:{k:'sector',at:T(-320)},hist:[{st:'dataroom',at:T(-330)},{st:'declined',at:T(-320)}]},{id:'b4',st:'declined',dr:{k:'timing',at:T(-200)},hist:[{st:'contacted',at:T(-330)},{st:'declined',at:T(-200)}]}]});
  S.deals.push({id:'W2',title:'Recent win',mandate:'sell',stage:'won',stageAt:T(-100),value:1,contactId:'k2',hist:[]});
  S.deals.push({id:'W3',title:'Old win busy',mandate:'sell',stage:'won',stageAt:T(-300),value:1,contactId:'k3',hist:[]});
  S.deals.push({id:'O1',title:'Open one',mandate:'sell',stage:'qualified',value:1,contactId:'k3',hist:[]});
  S.deals.push({id:'W4',title:'Talked win',mandate:'sell',stage:'won',stageAt:T(-400),value:1,contactId:'k4',hist:[]});
  save();render(true)};
const IDS=['k1','b1','b2','b3','b4','i1','k2','k3','k4'];
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;
await p.evaluate(seed);
const L=await p.evaluate(ids=>{const l=ogLeads().filter(o=>ids.includes(String(o.c.id)));return{ids:l.map(o=>o.c.id),k:Object.fromEntries(l.map(o=>[o.c.id,o.why.map(w=>w.k).join()]))}},IDS);
ok(L.ids[0]==='k1'&&['k1','b1','b2','b4','i1'].every(x=>L.ids.includes(x)),tag+'leads: client, buyer, bidder, timing, introducer — client first '+L.ids.join());
ok(!['b3','k2','k3','k4'].some(x=>L.ids.includes(x)),tag+'skipped: sector decline, too recent, busy on an open deal, spoken to lately');
ok(L.k.k1==='client'&&L.k.b1==='acq'&&L.k.b2==='bid'&&L.k.b4==='tim'&&L.k.i1==='intro',tag+'right reason per person '+JSON.stringify(L.k));
ok(await p.evaluate(()=>ogLeads().find(o=>o.c.id==='k1').why[0].txt===t('Client on {deal}, closed {n} months ago',{deal:'Project Palm',n:10})),tag+'reason text with months');
// Today
await p.evaluate(()=>go('today'));await p.waitForTimeout(300);
const T=await p.evaluate(()=>{const h=[...document.querySelectorAll('.section-h h2')].find(e=>e.textContent===t('New mandate leads'));const s=h?.closest('section');return{on:!!s,n:s?s.querySelectorAll('.hov').length:0}});
ok(T.on&&T.n===3,tag+'Today shows the top 3 leads '+JSON.stringify(T));
let ax=await axe(p,'main');ok(!ax.length,tag+'axe Today '+ax.join());ok(await noOverflow(p),tag+'no overflow Today');
// Deals entry + sheet
await p.evaluate(()=>go('deals'));await p.waitForTimeout(300);
ok(await p.evaluate(()=>!!$('.page [data-a=og-open]')),tag+'Deals view has the leads button');
await p.click('.page [data-a=og-open]');await p.waitForTimeout(300);
const Sx=await p.evaluate(()=>({n:document.querySelectorAll('.og-r').length,first:$('.og-r b').textContent,pitch:$('.og-r .og-p').textContent}));
ok(Sx.n>=5&&Sx.first.includes('Karim')&&Sx.pitch===await p.evaluate(()=>t(OG_PITCH.client)),tag+'sheet: one card per lead, reasons and pitch');
ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe leads sheet '+ax.join());ok(await noOverflow(p),tag+'no overflow leads sheet');
// later + undo, not a lead
await p.click('.og-r:first-child [data-a=og-later]');await p.waitForTimeout(200);
ok(await p.evaluate(()=>person('k1').og.until===agAdd(todayISO(),90)&&!ogLeads().some(o=>o.c.id==='k1')&&!$('.og-r b').textContent.includes('Karim')),tag+'Later hides for 90 days');
await p.evaluate(()=>$('#toast button')?.click());await p.waitForTimeout(200);
ok(await p.evaluate(()=>!person('k1').og&&ogLeads().some(o=>o.c.id==='k1')),tag+'undo brings it back');
await p.evaluate(()=>A['og-off']({dataset:{id:'b4'}}));
ok(await p.evaluate(()=>!!person('b4').og.off&&!ogLeads().some(o=>o.c.id==='b4')),tag+'Not a lead removes it');
// new deal prefilled
await p.evaluate(()=>{const r=[...document.querySelectorAll('.og-r')].find(e=>e.textContent.includes('Bader'));r.querySelector('[data-a=deal-edit]').click()});await p.waitForTimeout(250);
ok(await p.evaluate(()=>$('#d-c')?.value==='b1'),tag+'New deal opens with the person');
// AI draft
const P=await p.evaluate(async()=>{let got='';const old=window.ai;window.ai=async q=>{got=q;return'Hi Sara, coffee?'};await A.draft({dataset:{id:'b2',why:'og'}});window.ai=old;return{got,ai:MSG.ai,og:MSG.og}});
ok(/took part in my process on "Project Palm"/.test(P.got)&&/buy-side search for a similar target/.test(P.got)&&!/Gulf Holdings|Bader|18000000|20000000/.test(P.got.split('\n\n')[0]),tag+'AI prompt: what they did, the pitch, no other party or amount');
ok(P.ai==='Hi Sara, coffee?'&&P.og==='b2',tag+'draft set');
const F=await p.evaluate(async()=>{const old=window.ai;window.ai=async()=>{throw new Error('x')};await A.draft({dataset:{id:'b2',why:'og'}});window.ai=old;return MSG.ai});
ok(F.includes('Sara'),tag+'fallback message without AI');
await p.evaluate(()=>sent('email'));await p.waitForTimeout(150);
ok(await p.evaluate(()=>person('b2').og.until===agAdd(todayISO(),90)&&person('b2').og.at===todayISO()&&!ogLeads().some(o=>o.c.id==='b2')&&(person('b2').ints||[]).some(i=>i.title===t('New mandate lead · reconnected'))),tag+'sending snoozes 90 days and logs');
await p.evaluate(()=>closeSheet());
errs.push(...p.errs);await p.ctx.close()}
// empty, XSS, raise investor, scale
{const p=await open(b,{width:1280,height:900},'en');await p.evaluate(seed);
ok(await p.evaluate(()=>{const td=todayISO();S.clients.push({id:'v1',firstname:'Vera',name:'Inv',ints:[]},{id:'f1',firstname:'Fadi',name:'Founder',ints:[]});S.deals.push({id:'R1',title:'Seed',mandate:'raise',stage:'won',stageAt:agAdd(td,-200)+'T10:00:00Z',value:1,contactId:'f1',hist:[],raise:{target:1},ivs:[{id:'v1',st:'offer',amt:1}]});save();const o=ogLeads().find(o=>o.c.id==='v1');return o&&o.why[0].k==='inv'}),'raise investor: "invested through you"');
await p.evaluate(()=>{const x='<img src=x onerror="window.__x=1">';person('k1').firstname='K'+x;person('k1').company='C'+x;S.deals.find(d=>d.id==='W1').title='P'+x;save();go('today');render(true);A['og-open']()});await p.waitForTimeout(300);
ok(await p.evaluate(()=>!window.__x),'no HTML injection: Today, sheet');
const tm=await p.evaluate(()=>{const T=n=>agAdd(todayISO(),n)+'T10:00:00Z';for(let i=0;i<2000;i++)S.clients.push({id:'q'+i,firstname:'Q',name:''+i,ints:[]});
  for(let i=0;i<400;i++)S.deals.push({id:'s'+i,title:'S'+i,stage:i%3?'lost':'won',stageAt:T(-300),mandate:'sell',value:1e6,contactId:'q'+i,hist:[],ivs:Array.from({length:25},(_,k)=>({id:'q'+((i*7+k)%2000),st:k%3?'offer':'declined',dr:k%3?undefined:{k:'timing'},hist:[{st:'dataroom',at:T(-320)},{st:k%3?'offer':'declined',at:T(-250)}]}))});save();
  let t0=performance.now();const n=ogLeads().length;return{ms:performance.now()-t0,n}});
ok(tm.ms<500,'scale 2000 people × 400 deals: '+Math.round(tm.ms)+' ms, '+tm.n+' leads');
await p.evaluate(()=>{closeSheet();for(const c of S.clients)c.og={off:'2026-01-01'};save();A['og-open']()});await p.waitForTimeout(200);
ok(await p.evaluate(()=>!document.querySelector('.og-r')&&!!$('.og-sh .hint')),'empty state');
errs.push(...p.errs);await p.ctx.close()}
{const p=await open(b,{width:390,height:844},'ar');await p.emulateMedia({colorScheme:'dark'});await p.evaluate(seed);await p.evaluate(()=>A['og-open']());await p.waitForTimeout(300);
const ax=await axe(p,'.sheet');ok(!ax.length,'dark AR axe leads sheet '+ax.join());ok(await noOverflow(p),'dark AR no overflow');
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
