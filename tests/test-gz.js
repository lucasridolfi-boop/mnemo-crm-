// gz: key dates — the agenda shows earn-out measurements, exclusivity ends, invoices to issue and invoices due (overdue
// on today); "Key dates (.ics)" exports all deal deadlines of the next 12 months in one valid calendar file with stable
// UIDs (same file twice = same UIDs, a moved date keeps its UID), escaping, folding; nothing to export = toast; axe
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
const seed=()=>{S.deals.length=0;S.clients.length=0;const td=todayISO();
  S.clients.push({id:'k1',firstname:'Karim',name:'Client',ints:[],tasks:[]},{id:'b1',firstname:'Bader',name:'Buyer',ints:[],tasks:[]});
  S.deals.push({id:'K1',title:'Project Oasis, Phase; 2',mandate:'sell',stage:'negotiation',value:2e7,cur:'USD',contactId:'k1',hist:[],closeDate:agAdd(td,40),
    ivs:[{id:'b1',st:'offer',amt:1.9e7}],excl:{id:'b1',from:td,until:agAdd(td,20)},
    fee:{kind:'pct',pct:2,terms:30,inv:[{id:'i1',label:'Retainer',amt:1e4,date:agAdd(td,-40),paid:false},{id:'i2',label:'Holdback',amt:8e4,date:agAdd(td,5),paid:false},{id:'i3',amt:5e3,date:agAdd(td,-5),paid:true}]}});
  S.deals.push({id:'K2',title:'Sold one',mandate:'sell',stage:'won',value:1e7,cur:'USD',contactId:'k1',hist:[],eo:{l:[{id:'m1',kpi:'EBITDA 2027',amt:1e6,date:agAdd(td,3),st:'wait'},{id:'m2',kpi:'Old',amt:1,date:agAdd(td,500),st:'wait'},{id:'m3',kpi:'Done',date:agAdd(td,2),st:'met'}]}});
  save();render(true)};
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;await p.evaluate(seed);
const K=await p.evaluate(()=>{const td=todayISO(),l=agItems(td,agAdd(td,365));const f=k=>l.filter(o=>o.k===k);return{eo:f('eo').length,eoAt:f('eo')[0]?.d===agAdd(td,3),ex:f('ex')[0]?.d===agAdd(td,20),inv:f('inv')[0]?.d===agAdd(td,5),due:f('due').length,dueLate:f('due')[0]?.late&&f('due')[0]?.d===td}});
ok(K.eo===1&&K.eoAt&&K.ex&&K.inv&&K.due===1&&K.dueLate,tag+'agenda items '+JSON.stringify(K));
// month view of the agenda shows them; button there
await p.evaluate(()=>{A.agenda();AG.mode='month';AG.sel=agAdd(todayISO(),3);agSheet()});await p.waitForTimeout(300);
ok(await p.evaluate(()=>!!$('.ag-d.sel .k-eo')&&!!$('.sheet [data-a=kd-ics]')),tag+'earn-out in the agenda, export button');
let ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe '+ax.join());ok(await noOverflow(p),tag+'no overflow');
// export
const E=await p.evaluate(()=>{let out=[];const od=window.download;window.download=(n,txt,ty)=>out.push({n,txt,ty});A['kd-ics']();A['kd-ics']();
  const d=S.deals[0];d.closeDate=agAdd(todayISO(),60);A['kd-ics']();window.download=od;
  const uids=x=>[...x.txt.matchAll(/^UID:(.+)$/gm)].map(m=>m[1]);const a=out[0].txt,u1=uids(out[0]),u2=uids(out[1]),u3=uids(out[2]);
  return{n:(a.match(/BEGIN:VEVENT/g)||[]).length,name:out[0].n,type:out[0].ty,crlf:!/[^\r]\n/.test(a),fold:a.split('\r\n').every(l=>l.length<=75),esc:a.includes('Project Oasis\\, Phase\\; 2'),
    same:u1.join()===u2.join(),moved:u1.join()===u3.join()&&out[2].txt.includes('DTSTART;VALUE=DATE:'+agAdd(todayISO(),60).replace(/-/g,'')),uniq:new Set(u1).size===u1.length,old:!a.includes('Old'),met:!a.includes('Done'),cal:a.startsWith('BEGIN:VCALENDAR')&&a.trim().endsWith('END:VCALENDAR'),toast:$('#toast')?.textContent||''}});
ok(E.n===5&&/\.ics$/.test(E.name)&&/text\/calendar/.test(E.type)&&E.crlf&&E.fold&&E.esc&&E.cal,tag+'valid ics with 5 events '+JSON.stringify(E).slice(0,300));
ok(E.same&&E.moved&&E.uniq,tag+'stable UIDs '+JSON.stringify({same:E.same,moved:E.moved,uniq:E.uniq}));
ok(E.old&&E.met&&E.toast.includes('5'),tag+'beyond 12 months and achieved milestones left out, toast');
// nothing to export
ok(await p.evaluate(()=>{S.deals.length=0;let called=false;const od=window.download;window.download=()=>called=true;A['kd-ics']();window.download=od;return!called&&($('#toast')?.textContent||'').includes(t('No deal deadline in the next 12 months.'))}),tag+'nothing to export');
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
