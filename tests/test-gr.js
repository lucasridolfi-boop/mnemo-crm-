// gr: negotiation points — tracker button, start from the offer (price, conditions, exclusivity, timetable), edit our side /
// their side / room, their earlier position kept, status agreed / dropped, add preset or other point, remove with undo,
// party switch, AI call plan (facts, only this party) and plain plan without AI, copy, sanitizer, merges, XSS, axe, overflow
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
const seed=()=>{S.deals.length=0;S.clients.length=0;const D=n=>agAdd(todayISO(),n);
  S.clients.push({id:'k1',firstname:'Karim',name:'Client',company:'Desert Foods',ints:[]},{id:'b1',firstname:'Bader',name:'Buyer',company:'Gulf Holdings',ints:[]},{id:'b2',firstname:'Sara',name:'Second',company:'<img src=x onerror=alert(1)>',ints:[]},{id:'b3',firstname:'Bader',name:'Buyer',ints:[]});
  S.deals.push({id:'N1',title:'Project Oasis',mandate:'sell',stage:'negotiation',value:3e7,cur:'USD',contactId:'k1',hist:[],raise:{target:1},
    ivs:[{id:'b1',st:'offer',amt:2.5e7,terms:{val:2.8e7,cond:'Board approval',until:D(20)}},{id:'b2',st:'offer',amt:2.9e7}],excl:{id:'b1',from:todayISO(),until:D(30)}});
  S.deals.push({id:'N2',title:'No offer',mandate:'sell',stage:'lead',value:1,cur:'USD',contactId:'k1',hist:[],raise:{target:1},ivs:[{id:'b1',st:'nda'}]});
  save();render(true)};
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;await p.evaluate(seed);
await p.evaluate(()=>A['fn-open']({dataset:{id:'N1'}}));await p.waitForTimeout(400);
ok(await p.evaluate(()=>$('[data-a=np-open]')?.textContent.trim()===t('Negotiation points')),tag+'tracker button');
await p.click('[data-a=np-open]');await p.waitForTimeout(300);
ok(await p.evaluate(()=>!!$('.np-sh [data-a=np-seed]')&&$('.np-sh [data-c=np-p]').value==='b1'&&!$('.np-sh [data-a=np-ai]')),tag+'empty: start from the offer, exclusive party chosen');
let ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe empty '+ax.join());
await p.click('.np-sh [data-a=np-seed]');await p.waitForTimeout(300);
const A1=await p.evaluate(()=>{const l=npL(S.deals[0]);return{n:l.length,k:l.map(x=>x.k),price:l[0].them,cond:l[1].them,ex:l[2].them,pid:S.deals[0].np.pid,cards:document.querySelectorAll('.np-c').length,chips:document.querySelectorAll('.np-add .chip').length}});
ok(A1.n===4&&A1.k[0]===await p.evaluate(()=>t('Price'))&&/25[\s,.  ]?000[\s,.  ]?000/.test(A1.price)&&A1.cond==='Board approval'&&A1.ex.length>5&&A1.pid==='b1'&&A1.cards===4&&A1.chips===5,tag+'points from the offer '+JSON.stringify(A1).slice(0,240));
ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe '+ax.join());ok(await noOverflow(p),tag+'no overflow');
// edit, their side moves → earlier position kept
const sel=k=>`.np-c:first-of-type [data-k=${k}]`;
await p.fill('.np-sh .np-c >> nth=0 >> [data-k=me]','USD 30m');await p.fill('.np-sh .np-c >> nth=0 >> [data-k=room]','Accept 10% deferred');
await p.fill('.np-sh .np-c >> nth=0 >> [data-k=them]','USD 27m');await p.dispatchEvent('.np-sh .np-c >> nth=0 >> [data-k=them]','change');await p.waitForTimeout(300);
const A2=await p.evaluate(()=>{const x=npL(S.deals[0])[0];return{me:x.me,room:x.room,them:x.them,was:x.was?.length,shown:!!$('.np-c .np-was')}});
ok(A2.me==='USD 30m'&&A2.room==='Accept 10% deferred'&&A2.them==='USD 27m'&&A2.was===1&&A2.shown,tag+'edits saved, earlier position kept '+JSON.stringify(A2));
// status
await p.selectOption('.np-sh .np-c >> nth=1 >> [data-c=np-s]','ok');await p.waitForTimeout(300);
await p.selectOption('.np-sh .np-c >> nth=3 >> [data-c=np-s]','drop');await p.waitForTimeout(300);
ok(await p.evaluate(()=>npOpen(S.deals[0]).length===2&&!!$('.np-c.np-ok')&&!!$('.np-c.np-drop')),tag+'agreed and dropped');
// add preset + other point (focus), remove with undo
await p.click('.np-add .chip >> nth=0');await p.waitForTimeout(300);
ok(await p.evaluate(()=>npL(S.deals[0]).length===5&&document.activeElement?.dataset?.k==='me'),tag+'add a preset point, focus on our side');
await p.click('.np-add .chip >> nth=-1');await p.waitForTimeout(300);
ok(await p.evaluate(()=>npL(S.deals[0]).length===6&&document.activeElement?.dataset?.k==='k'),tag+'add another point, focus on its name');
await p.evaluate(()=>A['np-del']({dataset:{id:'N1',x:npL(S.deals[0])[5].id}}));await p.waitForTimeout(200);
ok(await p.evaluate(()=>npL(S.deals[0]).length===5),tag+'remove');
await p.evaluate(()=>$('#toast button')?.click());await p.waitForTimeout(200);
ok(await p.evaluate(()=>npL(S.deals[0]).length===6),tag+'undo');
// AI plan: facts, never the other bidder
const R=await p.evaluate(async()=>{let q='';const old=window.ai;window.ai=async x=>{q=x;return'**Hold**\nPrice at 30m'};await A['np-ai']($('[data-a=np-ai]'));window.ai=old;
  return{prep:S.deals[0].np.prep,shown:$('.np-prep')?.textContent,facts:q.includes('USD 30m')&&q.includes('they moved from')&&q.includes('Gulf Holdings')&&q.includes('[agreed]'),other:/\b29\s*m\b|29,?000,?000|29e6/i.test(q)||q.includes('Second')}});
ok(R.prep==='Hold\nPrice at 30m'&&R.shown.includes('Price at 30m')&&R.facts&&!R.other,tag+'AI call plan from this party only '+JSON.stringify(R).slice(0,200));
// plain plan without AI
const P=await p.evaluate(async()=>{const old=window.ai;window.ai=async()=>{throw new Error('401')};await A['np-ai']($('[data-a=np-ai]'));window.ai=old;return S.deals[0].np.prep});
ok(P.includes(await p.evaluate(()=>t('Can give')))&&P.includes('Accept 10% deferred')&&P.includes(await p.evaluate(()=>t('Hold'))),tag+'plain plan without AI');
ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe with plan '+ax.join());ok(await noOverflow(p),tag+'no overflow with plan');
// party switch, XSS in the select
await p.selectOption('.np-sh [data-c=np-p]','b2');await p.waitForTimeout(300);
ok(await p.evaluate(()=>S.deals[0].np.pid==='b2'&&npParty(S.deals[0]).id==='b2'&&!$('.sheet img[src=x]')),tag+'switch party, escaped');
// tracker count; no button without offer
await p.evaluate(()=>{closeSheet();A['fn-open']({dataset:{id:'N1'}})});await p.waitForTimeout(300);
ok(await p.evaluate(()=>$('[data-a=np-open]').textContent.includes(t('{n} open',{n:4}))),tag+'tracker shows open points');
ok(await p.evaluate(()=>{closeSheet();A['fn-open']({dataset:{id:'N2'}});const r=!$('[data-a=np-open]');closeSheet();return r}),tag+'no offer: no button');
errs.push(...p.errs);await p.ctx.close()}
{const p=await open(b,{width:1280,height:900},'en');await p.evaluate(seed);
const M=await p.evaluate(()=>{const d=S.deals[0];d.np={pid:'b3',items:[{id:'a',k:'Price',them:'x'}]};const bad=dealSane({id:'z',title:'Z',np:[1]});mergePeople(person('b1'),person('b3'));
  const k={id:'K',title:'Oasis',stage:'lead',hist:[]},z={id:'Z',title:'Oasis',stage:'lead',hist:[],np:{items:[{id:'q',k:'Price'}]}};S.deals.push(k,z);mergeDeals(k,z);
  let err='';try{d.np.items.push(null,'x',{id:'w',st:'weird'});npSheet(d);npPlain(d);npFacts(d,npParty(d));closeSheet()}catch(e){err=e.message}
  return{pid:d.np.pid,bad:!('np'in bad),merged:npL(k).length,err}});
ok(M.pid==='b1'&&M.bad&&M.merged===1&&!M.err,'people merge, sanitizer, deal merge, malformed points '+JSON.stringify(M));errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
