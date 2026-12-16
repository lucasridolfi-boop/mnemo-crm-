// audit24: fb / fc / fd / fe — injection, dark axe, 320 px, scale, merges, client report stays anonymous
const {chromium}=require('playwright');const {open,axe,ok}=require('./lib');
(async()=>{const b=await chromium.launch();let errs=[];const p=await open(b,{width:1280,height:900},'en');
const X='<img src=x onerror="window.__x=1">';
await p.evaluate(X=>{window.__x=0;const D=n=>agAdd(todayISO(),n),T=n=>D(n)+'T10:00:00Z';
  S.clients.push({id:'u1',firstname:'Party'+X,name:'One',company:'Co'+X,ints:[]},{id:'u2',firstname:'Law',name:'Yer'+X,company:'Firm'+X,ints:[]});
  S.deals.push({id:'up',title:'Past'+X,stage:'won',value:1,cur:'USD',createdAt:T(-200),stageAt:T(-20),hist:[],ivs:[{id:'u1',st:'offer',adv:[{id:'u2',k:'law'}],hist:[{st:'nda',at:T(-190)},{st:'dataroom',at:T(-180)},{st:'offer',at:T(-100)}]}]});
  S.deals.push({id:'uq',title:'Past2',stage:'won',value:1,cur:'USD',createdAt:T(-300),stageAt:T(-30),hist:[],ivs:[{id:'u1',st:'offer',hist:[{st:'nda',at:T(-290)},{st:'dataroom',at:T(-282)}]}]});
  S.deals.push({id:'ud',title:'Deal'+X,stage:'negotiation',value:1e7,cur:'USD',mandate:'sell',contactId:'u1',createdAt:T(-60),stageAt:T(-60),hist:[],raise:{target:1e7},
    ivs:[{id:'u1',st:'nda',at:T(-50),hist:[{st:'nda',at:T(-50)}],adv:[{id:'u2',k:'law'}]}],docs:[{id:1,cat:'legal',txt:'Doc'+X,who:'Who'+X,due:D(-1),st:'req'}]});
  save();render(true)},X);
for(const v of ['today','deals']){await p.evaluate(v=>go(v),v);await p.waitForTimeout(250)}
for(const [a,ds] of [['deal-edit',{id:'ud'}],['dc-open',{id:'ud'}],['av-all',{id:'ud'}],['av-open',{id:'ud',p:'u1'}]]){await p.evaluate(([a,ds])=>A[a]({dataset:ds}),[a,ds]);await p.waitForTimeout(250)}
for(const id of ['u1','u2']){await p.evaluate(id=>{closeSheet();go('people',id)},id);await p.waitForTimeout(300)}
await p.evaluate(()=>{for(const h of [wkHtml(),prHtml(S.deals.find(d=>d.id==='ud'))]){const f=document.createElement('iframe');f.srcdoc=h;document.body.appendChild(f)}});await p.waitForTimeout(700);
ok(await p.evaluate(()=>!window.__x&&[...document.querySelectorAll('iframe')].every(f=>!f.contentWindow.__x)),'no HTML injection: documents, advisers, profiles, pace, weekly review, report');
// the client report never names advisers or parties
const h=await p.evaluate(()=>prHtml(S.deals.find(d=>d.id==='ud')));ok(!/Yer|Firm|Party/.test(h.replace(/Prepared for[^<]*/,'')),'client report: no adviser or party names');
// dark mode axe on the new sheets and the profile block
await p.emulateMedia({colorScheme:'dark'});
for(const [a,ds] of [['dc-open',{id:'ud'}],['av-all',{id:'ud'}],['av-open',{id:'ud',p:'u1'}],['deal-edit',{id:'ud'}]]){await p.evaluate(([a,ds])=>A[a]({dataset:ds}),[a,ds]);const v=await axe(p,'.sheet');ok(!v.length,'dark axe '+a+' '+v.join())}
await p.evaluate(()=>{closeSheet();go('people','u2')});const vp=await axe(p,'main');ok(!vp.length,'dark axe adviser profile '+vp.join());
await p.emulateMedia({colorScheme:'light'});
// merge deals keeps docs and advisers on tracker rows
const m=await p.evaluate(()=>{const a={id:'ma',title:'A',stage:'lead',hist:[],ivs:[{id:'u1',st:'nda'}]},c={id:'mb',title:'B',stage:'lead',hist:[],docs:[{id:1,txt:'K',st:'req'}],ivs:[{id:'u1',st:'offer',adv:[{id:'u2',k:'law'}]}]};S.deals.push(a,c);mergeDeals(a,c);return{docs:dcOf(a).length,adv:avOf(ivsOf(a).find(x=>x.id==='u1')).length}});
ok(m.docs===1,'merge deals keeps documents');ok(m.adv===1,'merge deals keeps advisers of a party present on both ('+m.adv+')');
// scale: 400 deals × 25 parties, 20 docs, advisers
const tm=await p.evaluate(()=>{const now=new Date().toISOString(),T=n=>agAdd(todayISO(),n)+'T10:00:00Z';for(let i=0;i<400;i++)S.deals.push({id:'s'+i,title:'S'+i,stage:i%3?'qualified':'won',stageAt:T(-5),mandate:'sell',value:1,cur:'USD',createdAt:T(-100),hist:[],raise:{target:1},
  ivs:S.clients.slice(0,25).map((c,k)=>({id:c.id,st:'nda',at:T(-k),hist:[{st:'nda',at:T(-40-k)},{st:'dataroom',at:T(-20)}],adv:[{id:S.clients[(k+1)%S.clients.length].id,k:'law'}]})),docs:Array.from({length:20},(_,k)=>({id:k,txt:'d'+k,st:'req',due:agAdd(todayISO(),k-10)}))});save();
  let t0=performance.now();go('today');render(true);const today=performance.now()-t0;t0=performance.now();wkHtml();const wk=performance.now()-t0;t0=performance.now();go('people',S.clients[3].id);render(true);const prof=performance.now()-t0;
  return{today:Math.round(today),wk:Math.round(wk),prof:Math.round(prof)}});
ok(tm.today<2000,'Today with 400 processes '+tm.today+' ms');ok(tm.wk<2500,'weekly review '+tm.wk+' ms');ok(tm.prof<800,'profile with advisers across 400 deals '+tm.prof+' ms');
errs=errs.concat(p.errs);await p.ctx.close();
// 320 px FR / AR
for(const lang of ['fr','ar']){const q=await open(b,{width:320,height:640},lang);
  await q.evaluate(()=>{const now=new Date().toISOString();S.clients.push({id:'n1',firstname:'Abdulrahman',name:'Al Mansouri-Khalifa',company:'Very Long Legal Partners International LLP',ints:[]},{id:'n2',firstname:'Fatima',name:'Z',ints:[]});
    S.deals.push({id:'nd',title:'A very long deal title for a narrow phone screen',stage:'qualified',value:1,cur:'USD',createdAt:now,hist:[],raise:{target:1},ivs:[{id:'n2',st:'nda',at:now,adv:[{id:'n1',k:'acc'}]}],docs:[{id:1,cat:'fin',txt:'Audited consolidated financial statements for the last three financial years',who:'Chief Financial Officer',due:todayISO(),st:'req'}]});save();render(true)});
  for(const [a,ds] of [['deal-edit',{id:'nd'}],['dc-open',{id:'nd'}],['av-all',{id:'nd'}],['av-open',{id:'nd',p:'n2'}]]){await q.evaluate(([a,ds])=>A[a]({dataset:ds}),[a,ds]);await q.waitForTimeout(250);
    ok(await q.evaluate(()=>{const s=document.querySelector('.sheet');return document.documentElement.scrollWidth<=innerWidth+1&&s.scrollWidth<=s.clientWidth+1}),`[320 ${lang}] no overflow in ${a}`)}
  await q.evaluate(()=>{closeSheet();go('people','n1')});await q.waitForTimeout(300);ok(await q.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),`[320 ${lang}] adviser profile no overflow`);
  errs=errs.concat(q.errs);await q.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
