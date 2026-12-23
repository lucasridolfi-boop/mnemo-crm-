// gx: earn-out tracking — entry in deal-edit of a won deal, add milestone (indicator required), fields, statuses
// (achieved = full amount unless another paid amount, partly = paid amount, missed), KPIs, Today reminder 14 days before
// (and overdue), "In 7 days", holdback link (align with next measurement, bill now + toast on achieved), remove + undo,
// sanitizer, XSS, axe, overflow
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
const seed=()=>{S.deals.length=0;S.clients.length=0;const td=todayISO();
  S.clients.push({id:'k1',firstname:'Karim',name:'Client',ints:[]});
  S.deals.push({id:'E1',title:'Project Oasis',mandate:'sell',stage:'won',stageAt:new Date().toISOString(),value:2e7,cur:'USD',contactId:'k1',hist:[],
    fee:{kind:'pct',pct:2,terms:30,hold:20,inv:[{id:'s',k:'sf',amt:32e4,date:td,paid:true,paidAt:td},{id:'h',k:'hold',amt:8e4,date:agAdd(td,365),due:agAdd(td,395),paid:false}]}});
  S.deals.push({id:'E2',title:'Open deal',mandate:'sell',stage:'negotiation',value:1e6,cur:'USD',contactId:'k1',hist:[]});
  save();render(true)};
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;await p.evaluate(seed);
ok(await p.evaluate(async()=>{A['deal-edit']({dataset:{id:'E2'}});await new Promise(r=>setTimeout(r,300));const a=!$('[data-a=eo-open]');closeSheet();A['deal-edit']({dataset:{id:'E1'}});await new Promise(r=>setTimeout(r,300));const r=a&&!!$('.sheet [data-a=eo-open]');closeSheet();return r}),tag+'entry only on a won deal');
await p.evaluate(()=>A['eo-open']({dataset:{id:'E1'}}));await p.waitForTimeout(200);
await p.click('.eo-sh [data-a=eo-add]');await p.waitForTimeout(150);
ok(await p.evaluate(()=>!eoL(S.deals[0]).length&&document.activeElement?.id==='eo-k-E1'),tag+'indicator required');
const d1=await p.evaluate(()=>agAdd(todayISO(),10)),d2=await p.evaluate(()=>agAdd(todayISO(),400)),d0=await p.evaluate(()=>agAdd(todayISO(),-3));
await p.fill('#eo-k-E1','EBITDA 2027 <img src=x>');await p.fill('#eo-a-E1','2000000');await p.fill('#eo-d-E1',d1);await p.click('.eo-sh [data-a=eo-add]');await p.waitForTimeout(250);
await p.fill('#eo-k-E1','Revenue 2028');await p.fill('#eo-a-E1','3000000');await p.fill('#eo-d-E1',d2);await p.click('.eo-sh [data-a=eo-add]');await p.waitForTimeout(250);
await p.fill('#eo-k-E1','Key client retained');await p.fill('#eo-a-E1','1000000');await p.fill('#eo-d-E1',d0);await p.click('.eo-sh [data-a=eo-add]');await p.waitForTimeout(250);
const A1=await p.evaluate(()=>{const s=eoSum(S.deals[0]);return{n:s.n,max:s.max,left:s.left,cards:document.querySelectorAll('.eo-c').length,first:$('.eo-c .lf-n')?.textContent,xss:!$('.eo-sh img'),late:!!$('.eo-c .fe-red'),focus:document.activeElement?.id,align:!!$('[data-a=eo-align]'),bill:!!$('[data-a=eo-bill]')}});
ok(A1.n===3&&A1.max===6e6&&A1.left===6e6&&A1.cards===3&&A1.first==='Key client retained'&&A1.xss&&A1.late&&A1.focus==='eo-k-E1'&&A1.align&&!A1.bill,tag+'3 milestones, sorted by date, overdue flagged '+JSON.stringify(A1));
let ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe '+ax.join());ok(await noOverflow(p),tag+'no overflow');
// align holdback with the next measurement (the overdue one is first)
await p.click('[data-a=eo-align]');await p.waitForTimeout(200);
ok(await p.evaluate(d=>{const h=eoHold(S.deals[0]);return h.date===d&&h.due===agAdd(d,30)},d0),tag+'holdback aligned');
await p.evaluate(()=>$('#toast button')?.click());await p.waitForTimeout(200);
ok(await p.evaluate(()=>eoHold(S.deals[0]).date===agAdd(todayISO(),365)),tag+'undo align');
// Today: overdue + within 14 days, not the 400-day one
const T=await p.evaluate(()=>{closeSheet();go('today');render();const sec=[...document.querySelectorAll('.section')].find(s=>s.querySelector('h2')?.textContent===t('Earn-out measurements'));return{n:sec?sec.querySelectorAll('[data-a=eo-later]').length:0,first:sec?.querySelector('.row-main b')?.textContent||''}});
ok(T.n===2&&T.first.startsWith('Key client retained'),tag+'Today reminders '+JSON.stringify(T));
await p.evaluate(()=>document.querySelector('[data-a=eo-later]').click());await p.waitForTimeout(200);
ok(await p.evaluate(()=>{const x=eoL(S.deals[0]).find(y=>y.kpi==='Key client retained');return x.date===agAdd(todayISO(),-3)&&x.snz===agAdd(todayISO(),7)&&document.querySelectorAll('[data-a=eo-later]').length===1}),tag+'In 7 days snoozes the reminder, keeps the date');
// statuses
await p.evaluate(()=>A['eo-open']({dataset:{id:'E1'}}));await p.waitForTimeout(200);
const sel=k=>`.eo-c:has(.lf-n:text-is("${k}")) select`;
await p.selectOption(sel('Key client retained'),'met');await p.waitForTimeout(300);
const B=await p.evaluate(()=>({got:eoSum(S.deals[0]).got,toast:$('#toast')?.textContent||'',paidField:!!$('.eo-met [data-k=got]'),bill:!!$('[data-a=eo-bill]')}));
ok(B.got===1e6&&B.paidField&&B.bill&&B.toast.includes(await p.evaluate(()=>t('Bill the holdback now'))),tag+'achieved = full amount, bill offered '+JSON.stringify(B));
await p.click('[data-a=eo-bill]');await p.waitForTimeout(200);
ok(await p.evaluate(()=>{const h=eoHold(S.deals[0]);return h.date===todayISO()&&h.due===agAdd(todayISO(),30)&&!$('[data-a=eo-bill]')}),tag+'holdback billed today');
await p.selectOption(sel('EBITDA 2027 <img src=x>'),'part');await p.waitForTimeout(300);
await p.fill('.eo-part [data-k=got]','500000');await p.press('.eo-part [data-k=got]','Tab');await p.waitForTimeout(300);
await p.selectOption(sel('Revenue 2028'),'miss');await p.waitForTimeout(300);
const C=await p.evaluate(()=>eoSum(S.deals[0]));
ok(C.got===15e5&&C.left===0&&C.lost===45e5,tag+'partly + missed '+JSON.stringify(C));
ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe statuses '+ax.join());ok(await noOverflow(p),tag+'no overflow statuses');
// remove + undo
await p.evaluate(()=>document.querySelector('.eo-sh [data-a=eo-del]').click());await p.waitForTimeout(200);
ok(await p.evaluate(()=>eoL(S.deals[0]).length===2),tag+'remove');
await p.evaluate(()=>$('#toast button')?.click());await p.waitForTimeout(200);
ok(await p.evaluate(()=>eoL(S.deals[0]).length===3),tag+'undo remove');
// button summary + sanitizer
ok(await p.evaluate(()=>{closeSheet();const t1=eoBtn(S.deals[0]).includes(money(15e5,'USD'));const x={id:'z',title:'z',stage:'won',eo:'bad',hist:[]};dealSane(x);return t1&&!('eo' in x)}),tag+'button summary and sanitizer');
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
