// gy audit: deleting an expenses invoice frees its expenses; orphan invoice link no longer blocks rebilling; merging two
// deals keeps both sides' expenses, time entries and earn-out milestones; earn-out "In 7 days" snoozes without moving
// the measurement date, editing the date clears the snooze
const {chromium}=require('playwright');const {VPS,open,ok}=require('./lib');
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS.slice(0,2)){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;
const r=await p.evaluate(()=>{S.deals.length=0;const td=todayISO();
  const d={id:'A1',title:'Oasis',stage:'won',stageAt:new Date().toISOString(),cur:'USD',hist:[],fee:{kind:'pct',pct:2,inv:[],exp:[{id:'e1',label:'Flight',amt:100,date:td},{id:'e2',label:'Hotel',amt:50,date:td}],hrs:[{id:'h1',h:2,date:td}]},eo:{l:[{id:'m1',kpi:'EBITDA',amt:1e6,date:agAdd(td,-2),st:'wait'}]}};
  S.deals.push(d);save();
  A['xp-bill']({dataset:{id:'A1'}});const v=feeInv(d)[0];const billed=xpToBill(d).length===0;
  A['fee-del']({dataset:{id:'A1',x:String(v.id)}});const freed=xpToBill(d).length===2&&!xpOf(d).some(x=>x.inv);
  d.fee.exp[0].inv='ghost';const orphan=xpToBill(d).length===2;delete d.fee.exp[0].inv;
  // merge
  const e={id:'A2',title:'Oasis',stage:'won',cur:'USD',hist:[],fee:{kind:'pct',pct:2,inv:[],exp:[{id:'e3',label:'Translation',amt:70,date:td}],hrs:[{id:'h2',h:5,date:td}]},eo:{l:[{id:'m2',kpi:'Revenue',amt:2e6,date:agAdd(td,90),st:'wait'},{id:'m1',kpi:'EBITDA',amt:1e6,date:agAdd(td,-2),st:'met'}]}};
  S.deals.push(e);mergeDeals(d,e);const m=S.deals.find(x=>x.id==='A1');
  const merged={exp:xpOf(m).length,hrs:pfOf(m).h,eo:eoL(m).length,met:eoSt(eoL(m).find(x=>x.id==='m1'))};
  // snooze
  eoL(m).find(x=>x.id==='m1').st='wait';const before=eoDue().length;A['eo-later']({dataset:{id:'A1',x:'m1'}});const x=eoL(m).find(y=>y.id==='m1');
  const snz={before,after:eoDue().length,date:x.date===agAdd(td,-2),snz:x.snz===agAdd(td,7)};
  return{billed,freed,orphan,merged,snz}});
ok(r.billed&&r.freed,tag+'deleting the expenses invoice frees them '+JSON.stringify(r));
ok(r.orphan,tag+'orphan link does not block rebilling');
ok(r.merged.exp===3&&r.merged.hrs===7&&r.merged.eo===2&&r.merged.met==='met',tag+'merge keeps expenses, time and milestones '+JSON.stringify(r.merged));
ok(r.snz.before===1&&r.snz.after===0&&r.snz.date&&r.snz.snz,tag+'snooze keeps the date '+JSON.stringify(r.snz));
// date edit clears the snooze (through the UI)
await p.evaluate(()=>A['eo-open']({dataset:{id:'A1'}}));await p.waitForTimeout(200);
const nd=await p.evaluate(()=>agAdd(todayISO(),3));await p.fill('.eo-c:has(.lf-n:text-is("EBITDA")) [data-k=date]',nd);await p.press('.eo-c:has(.lf-n:text-is("EBITDA")) [data-k=date]','Tab');await p.waitForTimeout(300);
ok(await p.evaluate(()=>{const x=eoL(S.deals.find(d=>d.id==='A1')).find(y=>y.id==='m1');return!x.snz&&eoDue().length===1}),tag+'new date clears the snooze');
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
