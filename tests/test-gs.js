// gs: acquisition financing — button in the deal (buy-side), debt needed, lenders (person matched by name or company),
// amount / margin / conditions / status, committed vs needed, leverage on EBITDA, remove with undo, lenders without news
// on Today with "Chased" (undo), people merge and delete, sanitizer, deal merge, XSS, axe, overflow
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
const seed=()=>{S.deals.length=0;S.clients.length=0;const D=n=>agAdd(todayISO(),n);
  S.clients.push({id:'k1',firstname:'Karim',name:'Client',company:'Desert Foods',ints:[]},{id:'l1',firstname:'Lina',name:'Banker',company:'Emirates Bank',ints:[]},{id:'l2',firstname:'Lina',name:'Banker',ints:[]});
  S.deals.push({id:'F1',title:'Buy Oasis',mandate:'buy',stage:'negotiation',value:5e7,cur:'USD',contactId:'k1',hist:[],fin:{ebitda:1e7}});
  S.deals.push({id:'F2',title:'Old buy',mandate:'buy',stage:'won',value:1,cur:'USD',contactId:'k1',hist:[]});
  S.deals.push({id:'F3',title:'Chase me',mandate:'buy',stage:'lead',value:1,cur:'USD',contactId:'k1',hist:[],lf:{l:[{id:'c1',name:'<img src=x onerror=alert(1)>',st:'term',at:D(-20)},{id:'c2',name:'Fresh',st:'ask',at:D(-2)},{id:'c3',name:'No',st:'no',at:D(-30)}]}});
  save();render(true)};
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;await p.evaluate(seed);
await p.evaluate(()=>A['deal-edit']({dataset:{id:'F1'}}));await p.waitForTimeout(300);
ok(await p.evaluate(()=>$('[data-a=lf-open][data-id=F1]')?.textContent.trim()===t('Acquisition financing')),tag+'button on a buy-side deal');
await p.click('[data-a=lf-open][data-id=F1]');await p.waitForTimeout(300);
ok(await p.evaluate(()=>!!$('.lf-sh')&&!$('.lf-k')),tag+'sheet, no figures yet');
let ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe empty '+ax.join());
await p.fill('.lf-sh [data-c=lf-need]','30000000');await p.dispatchEvent('.lf-sh [data-c=lf-need]','change');await p.waitForTimeout(300);
await p.click('.lf-sh [data-a=lf-add]');await p.waitForTimeout(200);
ok(await p.evaluate(()=>!lfL(S.deals[0]).length&&document.activeElement?.id==='lf-n-F1'),tag+'name required');
await p.fill('#lf-n-F1','Emirates Bank');await p.fill('#lf-a-F1','20000000');await p.click('.lf-sh [data-a=lf-add]');await p.waitForTimeout(300);
await p.fill('#lf-n-F1','Gulf Credit Fund');await p.fill('#lf-a-F1','15000000');await p.click('.lf-sh [data-a=lf-add]');await p.waitForTimeout(300);
const A1=await p.evaluate(()=>{const l=lfL(S.deals[0]);return{n:l.length,pid:l[0].pid,name:l[1].name,amt:l[0].amt,st:l[0].st,need:S.deals[0].lf.need,cards:document.querySelectorAll('.lf-c').length,focus:document.activeElement?.id}});
ok(A1.n===2&&A1.pid==='l1'&&A1.name==='Gulf Credit Fund'&&A1.amt===2e7&&A1.st==='ask'&&A1.need===3e7&&A1.cards===2&&A1.focus==='lf-n-F1',tag+'lenders added, person matched by company '+JSON.stringify(A1));
// status, margin, conditions
await p.selectOption('.lf-c >> nth=0 >> [data-k=st]','commit');await p.waitForTimeout(300);
await p.selectOption('.lf-c >> nth=1 >> [data-k=st]','term');await p.waitForTimeout(300);
await p.fill('.lf-c >> nth=0 >> [data-k=mg]','SOFR + 350, 5y');await p.dispatchEvent('.lf-c >> nth=0 >> [data-k=mg]','change');await p.waitForTimeout(300);
await p.fill('.lf-c >> nth=0 >> [data-k=cond]','Leverage < 3x');await p.dispatchEvent('.lf-c >> nth=0 >> [data-k=cond]','change');await p.waitForTimeout(300);
const A2=await p.evaluate(()=>{const d=S.deals[0],s=lfSum(d),x=lfL(d)[0];return{s,mg:x.mg,cond:x.cond,upd:x.upd===todayISO(),kpi:document.querySelectorAll('.lf-k > div').length,lev:$('.lf-k').textContent.includes(mxX(2)),bar:!!$('.lf-bar i')}});
ok(A2.s.ok===2e7&&A2.s.talk===1.5e7&&A2.s.gap===1e7&&A2.mg==='SOFR + 350, 5y'&&A2.cond==='Leverage < 3x'&&A2.upd&&A2.kpi===3&&A2.lev&&A2.bar,tag+'committed, in term sheets, still to find, leverage '+JSON.stringify(A2).slice(0,220));
ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe '+ax.join());ok(await noOverflow(p),tag+'no overflow');
// remove with undo
await p.click('.lf-c >> nth=1 >> [data-a=lf-del]');await p.waitForTimeout(300);
ok(await p.evaluate(()=>lfL(S.deals[0]).length===1),tag+'remove');
await p.evaluate(()=>$('#toast button')?.click());await p.waitForTimeout(300);
ok(await p.evaluate(()=>lfL(S.deals[0]).length===2&&lfL(S.deals[0])[1].name==='Gulf Credit Fund'),tag+'undo');
// deal button summary; won deal without financing: no section
await p.evaluate(()=>{closeSheet();A['deal-edit']({dataset:{id:'F1'}})});await p.waitForTimeout(300);
ok(await p.evaluate(()=>$('[data-a=lf-open][data-id=F1]').textContent.includes(money(2e7,'USD'))),tag+'deal button shows committed of needed');
ok(await p.evaluate(()=>{closeSheet();A['deal-edit']({dataset:{id:'F2'}});const r=!$('.sheet [data-a=lf-open]');closeSheet();return r}),tag+'won deal without financing: nothing');
// Today
await p.evaluate(()=>{closeSheet();go('today');render(true)});await p.waitForTimeout(400);
const T=await p.evaluate(()=>({rows:[...document.querySelectorAll('main [data-a=lf-chased]')].map(b=>b.dataset.x),xss:!$('main img[src=x]')}));
ok(T.rows.join()==='c1'&&T.xss,tag+'Today: only lenders without news for 10 days, escaped '+JSON.stringify(T));
ax=await axe(p,'main');ok(!ax.length,tag+'axe today '+ax.join());
await p.click('main [data-a=lf-chased]');await p.waitForTimeout(300);
ok(await p.evaluate(()=>!$('main [data-a=lf-chased]')&&lfL(S.deals[2])[0].upd===todayISO()),tag+'chased');
await p.evaluate(()=>$('#toast button')?.click());await p.waitForTimeout(300);
ok(await p.evaluate(()=>!!$('main [data-a=lf-chased]')&&!lfL(S.deals[2])[0].upd),tag+'chased undo');
errs.push(...p.errs);await p.ctx.close()}
{const p=await open(b,{width:1280,height:900},'en');await p.evaluate(seed);
const M=await p.evaluate(()=>{const d=S.deals[0];d.lf={need:1,l:[{id:'a',pid:'l2',amt:5},{id:'b',pid:'k1'}]};mergePeople(person('l1'),person('l2'));const pid=lfL(d)[0].pid;
  A['del-person']({dataset:{id:'l1'}});const nm=lfL(S.deals.find(x=>x.id==='F1')||{})[0];
  const bad=dealSane({id:'z',title:'Z',lf:'x'}),k={id:'K',title:'Oasis',stage:'lead',hist:[]},z={id:'Z',title:'Oasis',stage:'lead',hist:[],lf:{need:9}};S.deals.push(k,z);mergeDeals(k,z);
  let err='';try{const e={id:'E',title:'E',mandate:'buy',stage:'lead',hist:[],lf:{need:'abc',l:[null,'x',{id:'w',st:'??',amt:'zz'}]}};S.deals.push(e);lfSheet(e);lfSum(e);lfChase();closeSheet()}catch(x){err=x.message}
  return{pid,name:nm?.name,bad:!('lf'in bad),merged:k.lf?.need,err}});
ok(M.pid==='l1'&&M.name==='Emirates Bank'&&M.bad&&M.merged===9&&!M.err,'people merge and delete, sanitizer, deal merge, malformed '+JSON.stringify(M));errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
