// ho: offer time slots — Gulf weekends (Riyadh: never Fri/Sat; Dubai: never Sat/Sun), time zone of the other person
// (London → Europe/London), inside my office hours, away from my meetings, one per day first, ready-to-send text in
// EN/FR/AR, tentative holds with Undo, axe, overflow, 0 JS errors
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;
await p.emulateMedia({});
await p.evaluate(()=>{S.clients.push({id:'r1',firstname:'Faisal',name:'Al Saud',city:'Riyadh',ints:[],tasks:[]},{id:'l1',firstname:'James',name:'Hart',city:'London',ints:[],tasks:[]},{id:'d1',firstname:'Mira',name:'Khan',city:'Dubai',ints:[],tasks:[]},{id:'n1',firstname:'Zed',name:'None',ints:[],tasks:[]});S.cfg.me={...(S.cfg.me||{}),city:'Dubai'};save()});
const R=await p.evaluate(()=>{const r=slFind(person('r1'),6),wd=r.slots.map(s=>new Date(s.d+'T12:00:00Z').getUTCDay());return{tz:r.w.tz,n:r.slots.length,wd,days:new Set(r.slots.map(s=>s.d)).size}});
ok(R.tz==='Asia/Riyadh'&&R.n===6&&R.wd.every(d=>d>=1&&d<=4)&&R.days===6,tag+'Riyadh + Dubai: Monday–Thursday only, one per day '+JSON.stringify(R));
const L=await p.evaluate(()=>{const r=slFind(person('l1'));return{tz:r.w.tz,hm:r.slots.map(s=>s.hm),loc:r.slots.map(s=>new Date(s.ms).getHours())}});
ok(L.tz==='Europe/London'&&L.loc.every(h=>h>=9&&h<=17),tag+'London time zone, inside my hours '+JSON.stringify(L));
ok(await p.evaluate(()=>{const ms=slAt('2027-01-12','10:00','Europe/London'),ms2=slAt('2027-07-12','10:00','Europe/London'),ms3=slAt('2027-01-12','10:00','Asia/Dubai');return ms===Date.UTC(2027,0,12,10)&&ms2===Date.UTC(2027,6,12,9)&&ms3===Date.UTC(2027,0,12,6)}),tag+'time zone conversion incl. summer time');
ok(await p.evaluate(()=>{const a=slFind(person('d1')).slots[0];const c=person('k1')||S.clients[0];c.ints.push({id:'busy',title:'Busy',src:'meeting',date:slLocal(a.ms)});DV++;const b=slFind(person('d1')).slots[0];c.ints=c.ints.filter(x=>x.id!=='busy');return b.ms!==a.ms&&Math.abs(b.ms-a.ms)>=90*6e4}),tag+'avoids my meetings');
ok(await p.evaluate(()=>slWhere(person('n1')).guess===1),tag+'no city: my time zone, flagged');
ok(await p.evaluate(()=>{const c=person('r1'),o=c.location;c.location='Office in Dubai';const z=slWhere(c).tz;c.location=o;return z==='Asia/Riyadh'}),tag+'city wins over the address');
await p.evaluate(()=>go('people'));await p.evaluate(()=>A['open-person']?A['open-person']({dataset:{id:'r1'}}):null);
await p.evaluate(()=>A['sl-open']({dataset:{id:'r1'}}));await p.waitForTimeout(250);
const U=await p.evaluate(()=>({li:document.querySelectorAll('.sl-sh .sl-l li').length,tx:$('#sl-tx').value,on:$('.sl-lg .chip.on').dataset.k}));
ok(U.li===3&&U.tx.includes('Faisal')&&U.tx.includes(lang==='ar'?'الرياض':lang==='fr'?'Riyad':'Riyadh')&&U.on===(lang==='ar'?'ar':lang==='fr'?'fr':'en'),tag+'sheet in the UI language '+U.on);
let ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe '+ax.join());ok(await noOverflow(p),tag+'no overflow');
ok(await p.evaluate(()=>{A['sl-lg']({dataset:{k:'ar'}});const a=$('#sl-tx');const r1=a.dir==='rtl'&&a.value.includes('مرحباً');A['sl-lg']({dataset:{k:'fr'}});return r1&&$('#sl-tx').value.startsWith('Bonjour Faisal')&&$('#sl-tx').dir==='ltr'}),tag+'message in AR and FR');
ok(await p.evaluate(()=>{const a=SL.r.slots.at(-1).d;A['sl-more']({dataset:{id:'r1'}});return SL.r.slots.length===3&&SL.r.slots[0].d>a}),tag+'other slots start after the last one');
ok(await p.evaluate(()=>{const c=person('r1'),n=c.ints.length;A['sl-hold']({dataset:{id:'r1'}});const held=c.ints.filter(x=>x.hold).length;const ag=agItems(todayISO(),agAdd(todayISO(),60)).filter(o=>o.c===c&&o.k==='meeting').length;$('#toast button').click();return held===3&&ag===3&&c.ints.length===n}),tag+'holds in the agenda, Undo removes them');
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
