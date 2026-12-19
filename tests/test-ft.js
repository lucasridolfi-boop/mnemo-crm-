// ft: call prep — points to raise (NDA ending, offer expiring, offers due, open DD questions, meeting, no news, next step
// as a client, overdue invoice, promises), live processes, history, appetite, advisers, notes, brief; profile + Today
// entry points; PDF; empty person; XSS, axe, overflow
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
const seed=()=>{const td=todayISO(),D=n=>agAdd(td,n),T=n=>D(n)+'T10:00:00Z';
  S.clients.push({id:'p1',firstname:'Bader',name:'Buyer',company:'Gulf Holdings',role:'CIO',ints:[{id:'n1',src:'call',title:'Call on Project Palm',sum:'Keen on the logistics arm',date:T(-20)},{id:'n2',src:'meeting',title:'Lunch',date:T(-60)}],tasks:[{id:'t1',title:'Send the IM',due:D(2),done:false}],
    meetings:[{id:'m9',title:'Call with Bader',type:'call',date:D(1)+'T09:00:00Z'}]},{id:'a1',firstname:'Lea',name:'Lawyer',company:'Law & Co',ints:[]},{id:'k1',firstname:'Karim',name:'Client',ints:[]},{id:'e1',firstname:'Empty',name:'Person',ints:[]});
  S.deals.push({id:'O1',title:'Project Palm',mandate:'sell',stage:'negotiation',value:1e7,cur:'USD',contactId:'k1',hist:[],raise:{target:1},ndaTerm:24,plDue:D(10),
    ivs:[{id:'p1',st:'dataroom',at:T(-20),adv:[{id:'a1',k:'law'}],hist:[{st:'contacted',at:T(-720)},{st:'nda',at:D(-715)+'T10:00:00Z'},{st:'dataroom',at:T(-20)}]}],
    qa:[{id:'q1',q:'Customer churn?',by:'p1',st:'open'},{id:'q2',q:'Capex plan?',by:'p1',st:'open'},{id:'q3',q:'Done one',by:'p1',st:'done'}],mms:[{id:'m1',pid:'p1',day:D(3),time:'10:00',qs:[]}]});
  S.deals.push({id:'O2',title:'Project Oak',mandate:'sell',stage:'negotiation',value:1e7,cur:'USD',contactId:'k1',hist:[],raise:{target:1},ivs:[{id:'p1',st:'offer',amt:9000000,at:T(-2),terms:{until:D(5)}}]});
  S.deals.push({id:'W1',title:'Old Cedar',mandate:'sell',stage:'won',stageAt:T(-400),value:1,contactId:'k1',hist:[],raise:{target:1},ivs:[{id:'p1',st:'declined',dr:{k:'price'},hist:[{st:'dataroom',at:T(-450)},{st:'declined',at:T(-420)}]}]});
  S.deals.push({id:'C1',title:'Gulf buy-side',mandate:'buy',stage:'qualified',value:1,contactId:'p1',hist:[],check:[{id:1,title:'Long list',done:false,due:D(4)}]});
  S.deals.push({id:'C2',title:'Gulf old mandate',mandate:'buy',stage:'won',stageAt:T(-90),value:1,contactId:'p1',hist:[],fee:{kind:'fixed',fixed:1,inv:[{id:'i1',label:'Success fee',amt:50000,date:D(-60),paid:false}]}});
  save();render(true)};
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;
await p.evaluate(seed);
const X=await p.evaluate(()=>{const x=cxData(person('p1'));return{pts:x.pts,live:x.live.map(o=>o.d.id).sort().join(),past:x.past.map(o=>o.d.id).sort().join(),adv:x.adv.map(a=>a.c.id).join(),notes:x.notes.length}});
const has=async(k,v)=>X.pts.includes(await p.evaluate(([k,v])=>t(k,v).replace(/\.\.$/,'.'),[k,v]));
ok(await has('Their NDA on {deal} ends on {d}: renew it or stop sharing.',{deal:'Project Palm',d:await p.evaluate(()=>fmtDate(nxEnd(S.deals.find(d=>d.id==='O1'),ivsOf(S.deals.find(d=>d.id==='O1'))[0])))}),tag+'point: NDA ending');
ok(await has('Their offer on {deal} expires on {d}.',{deal:'Project Oak',d:await p.evaluate(()=>fmtDate(agAdd(todayISO(),5)))}),tag+'point: offer expiring');
ok(await has('Indicative offers on {deal} are due on {d}: are they on track?',{deal:'Project Palm',d:await p.evaluate(()=>fmtDate(agAdd(todayISO(),10)))}),tag+'point: offers due');
ok(await has('{n} of their due diligence questions are still open on {deal}.',{n:2,deal:'Project Palm'}),tag+'point: 2 open DD questions (done one skipped)');
ok(X.pts.some(x=>x.includes('Project Palm')&&x.includes(':'))&&await has('No news from them on {deal} for {n} days.',{deal:'Project Palm',n:20}),tag+'point: no news for 20 days');
ok(X.pts.length<=7,tag+'at most 7 points '+X.pts.length);
ok(X.live==='C1,O1,O2'&&X.past==='C2,W1',tag+'live and past deals, as party and as client '+X.live+' / '+X.past);
ok(X.adv==='a1'&&X.notes===2,tag+'advisers and latest notes (past only)');
// profile entry
await p.evaluate(()=>go('people','p1'));await p.waitForTimeout(300);
ok(await p.evaluate(()=>!!$('.pd-actions [data-a=cx-open]')),tag+'profile has Call prep');
await p.click('.pd-actions [data-a=cx-open]');await p.waitForTimeout(300);
const Sh=await p.evaluate(()=>({title:$('.sheet-h h2').textContent,pts:document.querySelectorAll('.cx-pts li').length,rows:document.querySelectorAll('.cx-r').length,ap:!!$('.cx-sh .cx-h')}));
ok(Sh.title.includes('Bader')&&Sh.pts===X.pts.length&&Sh.rows===5,tag+'sheet: points, live and past rows '+JSON.stringify(Sh));
let ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe call prep '+ax.join());ok(await noOverflow(p),tag+'no overflow call prep');
await p.click('.cx-sh .cx-r');await p.waitForTimeout(200);ok(await p.evaluate(()=>!!$('#d-title')),tag+'clicking a deal opens it');
// Today entry
await p.evaluate(()=>{closeSheet();go('today')});await p.waitForTimeout(300);
ok(await p.evaluate(()=>!!$('main [data-a=cx-open][data-id=p1]')),tag+'Today upcoming call has Call prep');
// empty person
await p.evaluate(()=>A['cx-open']({dataset:{id:'e1'}}));await p.waitForTimeout(200);
ok(await p.evaluate(()=>!!$('.cx-sh .hint')&&!document.querySelector('.cx-r')),tag+'empty person: nothing pressing');
await p.evaluate(()=>closeSheet());
errs.push(...p.errs);await p.ctx.close()}
{const p=await open(b,{width:1280,height:900},'en');await p.evaluate(seed);
// lower-priority points appear once the earlier ones are gone
await p.evaluate(()=>{const g=id=>S.deals.find(d=>d.id===id);g('O1').stage='lost';g('O2').stage='lost';save()});
ok(await p.evaluate(()=>{const N=v=>v.replace(/\.\.$/,'.'),p=cxData(person('p1')).pts;return p.includes(N(t('Next step on {deal}: {x} ({d}).',{deal:'Gulf buy-side',x:'Long list',d:fmtDate(agAdd(todayISO(),4))})))&&p.includes(N(t('Invoice “{label}” on {deal} is {n} days overdue.',{label:'Success fee',deal:'Gulf old mandate',n:30})))&&p.includes(N(t('You promised: {x}',{x:'Send the IM'})))}),'points: next step as a client, overdue invoice, promise');
const H=await p.evaluate(()=>cxHtml(person('p1')));
ok(H.includes('Bader Buyer')&&H.includes('Old Cedar')&&H.includes('Lea Lawyer')&&H.includes('Keen on the logistics arm'),'PDF has the sections');
await p.evaluate(()=>{const x='<img src=x onerror="window.__x=1">';const c=person('p1');c.firstname='B'+x;c.company='G'+x;c.role='R'+x;c.ints[0].sum='S'+x;c.ints[0].title='T'+x;c.tasks[0].title='K'+x;
  S.deals.find(d=>d.id==='C1').title='D'+x;person('a1').firstname='A'+x;c.brief={text:'Br'+x,at:new Date().toISOString()};save();A['cx-open']({dataset:{id:'p1'}});const f=document.createElement('iframe');f.srcdoc=cxHtml(c);document.body.appendChild(f)});await p.waitForTimeout(700);
ok(await p.evaluate(()=>!window.__x&&!document.querySelector('iframe').contentWindow.__x),'no HTML injection in the sheet and PDF');
errs.push(...p.errs);await p.ctx.close()}
{const p=await open(b,{width:390,height:844},'ar');await p.emulateMedia({colorScheme:'dark'});await p.evaluate(seed);await p.evaluate(()=>A['cx-open']({dataset:{id:'p1'}}));await p.waitForTimeout(300);
const ax=await axe(p,'.sheet');ok(!ax.length,'dark AR axe call prep '+ax.join());ok(await noOverflow(p),'dark AR no overflow');
await p.setViewportSize({width:320,height:700});await p.waitForTimeout(200);ok(await p.evaluate(()=>[...document.querySelectorAll('.sheet *')].every(e=>e.getBoundingClientRect().right<=innerWidth+2)),'320 px AR no overflow');
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
