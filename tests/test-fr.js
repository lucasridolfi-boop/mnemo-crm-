// fr: fees after closing — due dates from payment terms, overdue only after the due date, scheduled invoices not counted as
// billed, success fee invoiced in one click net of the holdback + holdback scheduled on its release day, reminders through
// the draft (AI prompt, plain fallback, logged on send), Today "Invoices to chase" (7-day quiet period), fees by mandate
// sheet + CSV, legacy invoices, XSS, axe, overflow
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
const seed=()=>{const td=todayISO(),D=n=>agAdd(td,n);
  S.clients.push({id:'k1',firstname:'Kamal',name:'Client',company:'Desert Foods',email:'k@x.com',ints:[]},{id:'k2',firstname:'Lina',name:'Owner',company:'Fin Start',ints:[]});
  S.deals.push({id:'F1',title:'Project Palm',mandate:'sell',stage:'won',stageAt:D(-3)+'T10:00:00Z',value:40000000,cur:'USD',contactId:'k1',hist:[],fee:{kind:'pct',pct:2,ret:20000,hold:25,holdUntil:D(200),terms:15,inv:[]}});
  S.deals.push({id:'F2',title:'Seed Lina',mandate:'raise',stage:'negotiation',value:5000000,cur:'USD',contactId:'k2',hist:[],raise:{target:1},
    fee:{kind:'fixed',fixed:100000,inv:[{id:'i1',label:'Retainer — Sept',amt:20000,date:D(-50),paid:false},{id:'i2',label:'Retainer — Nov',amt:20000,date:D(-10),paid:false},{id:'i3',label:'Retainer — Aug',amt:20000,date:D(-80),paid:true,paidAt:D(-60)},{id:'i4',label:'Old',amt:5000,date:D(-40),paid:false,rem:[D(-2)]}]}});
  save();render(true)};
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;
await p.evaluate(seed);
const L=await p.evaluate(()=>{const d=S.deals.find(x=>x.id==='F2'),g=id=>feeInv(d).find(x=>x.id===id);return{d1:feeDue(g('i1'),d)===agAdd(isoDay(g('i1').date),30),l1:feeLate(g('i1'),d),l2:feeLate(g('i2'),d),l3:feeLate(g('i3'),d),n1:feeLateN(g('i1'),d)}});
ok(L.d1&&L.l1&&!L.l2&&!L.l3&&L.n1===20,tag+'due after 30 days by default, overdue counted from the due date '+JSON.stringify(L));
// deal sheet, won deal
await p.evaluate(()=>A['deal-edit']({dataset:{id:'F1'}}));await p.waitForTimeout(300);
const B=await p.evaluate(()=>$('#fee-F1 [data-a=fee-sf]')?.textContent||'');
ok(B.includes(await p.evaluate(()=>money(600000,'USD')))&&B.includes(await p.evaluate(()=>money(200000,'USD'))),tag+'success fee button: net now, holdback on release '+B);
let ax=await axe(p,'#fee-F1');ok(!ax.length,tag+'axe fee block '+ax.join());ok(await noOverflow(p),tag+'no overflow fee block');
await p.click('#fee-F1 [data-a=fee-sf]');await p.waitForTimeout(250);
const I=await p.evaluate(()=>{const d=S.deals.find(x=>x.id==='F1'),l=feeInv(d);return{n:l.length,sf:l.find(x=>x.k==='sf'),h:l.find(x=>x.k==='hold'),again:!!$('#fee-F1 [data-a=fee-sf]'),sum:feeSum([d]),due:feeDue(l[0],d)}});
ok(I.n===2&&I.sf.amt===600000&&I.h.amt===200000&&I.h.date===await p.evaluate(()=>agAdd(todayISO(),200)),tag+'two invoices: net success fee today, holdback on the release day');
ok(I.due===await p.evaluate(()=>agAdd(todayISO(),15)),tag+'payment terms of the mandate used for the due date');
ok(!I.again,tag+'success fee cannot be invoiced twice');
ok(I.sum.billed===600000&&I.sum.sched===200000,tag+'scheduled holdback not counted as billed '+JSON.stringify(I.sum));
ok(await p.evaluate(()=>$('#fee-F1').textContent.includes(t('scheduled for {d}',{d:fmtDate(agAdd(todayISO(),200))}))),tag+'holdback shown as scheduled');
// fields: hold clamp, terms
await p.evaluate(()=>{const e=$('#fee-F1 [data-k=hold]');e.value='150';e.dispatchEvent(new Event('change',{bubbles:true}))});await p.waitForTimeout(150);
await p.evaluate(()=>{const e=$('#fee-F1 [data-k=terms]');e.value='45';e.dispatchEvent(new Event('change',{bubbles:true}))});await p.waitForTimeout(150);
ok(await p.evaluate(()=>{const f=S.deals.find(x=>x.id==='F1').fee;return f.hold===100&&f.terms===45}),tag+'holdback capped at 100 %, terms saved');
// raise deal (not won): no success fee button; overdue row has Remind
await p.evaluate(()=>A['deal-edit']({dataset:{id:'F2'}}));await p.waitForTimeout(300);
const R=await p.evaluate(()=>({sf:!!$('#fee-F2 [data-a=fee-sf]'),rem:[...document.querySelectorAll('#fee-F2 [data-a=draft][data-why=fee]')].map(e=>e.dataset.x).join(),txt:$('#fee-F2').textContent}));
ok(!R.sf&&R.rem==='i1,i4',tag+'remind only on overdue invoices, no success fee before the win '+R.rem);
ok(R.txt.includes(await p.evaluate(()=>t('{n} days overdue',{n:20})))&&R.txt.includes(await p.evaluate(()=>t('due {d}',{d:fmtDate(agAdd(todayISO(),20))}))),tag+'overdue days and due date shown');
// Today
await p.evaluate(()=>{closeSheet();go('today')});await p.waitForTimeout(300);
const T=await p.evaluate(()=>{const h=[...document.querySelectorAll('.section-h h2')].find(e=>e.textContent===t('Invoices to chase'));const sec=h?.closest('section');return{on:!!sec,n:sec?sec.querySelectorAll('[data-why=fee]').length:0,ids:feeChase().map(o=>o.x.id).join()}});
ok(T.on&&T.n===1&&T.ids==='i1',tag+'Today lists overdue invoices not reminded this week '+JSON.stringify(T));
ax=await axe(p,'main');ok(!ax.length,tag+'axe Today '+ax.join());ok(await noOverflow(p),tag+'no overflow Today');
// reminder: AI prompt facts, fallback, logged on send
const P=await p.evaluate(async()=>{let got='';const old=window.ai;window.ai=async q=>{got=q;return'Hello Lina, reminder.'};await A.draft({dataset:{id:'k2',why:'fee',deal:'F2',x:'i1'}});window.ai=old;return{got,m:money(20000,'USD'),ai:MSG.ai,fe:MSG.fe,subj:MSG.subj}});
ok(/Retainer — Sept/.test(P.got)&&P.got.includes(P.m)&&/20 days overdue/.test(P.got)&&/Lina/.test(P.got)&&P.fe==='F2:i1',tag+'AI prompt has the invoice, amount, overdue days');
ok(P.ai==='Hello Lina, reminder.'&&P.subj.includes('Retainer — Sept'),tag+'draft and subject set');
const F=await p.evaluate(async()=>{const old=window.ai;window.ai=async()=>{throw new Error('x')};await A.draft({dataset:{id:'k2',why:'fee',deal:'F2',x:'i1'}});window.ai=old;return MSG.ai});
ok(F.includes('Retainer — Sept')&&F.includes('Lina'),tag+'plain reminder without AI');
await p.evaluate(()=>sent('email'));await p.waitForTimeout(200);
const S2=await p.evaluate(()=>{const x=feeInv(S.deals.find(d=>d.id==='F2')).find(y=>y.id==='i1');return{rem:feeRem(x),chase:feeChase().length,log:(person('k2').ints||[]).some(i=>i.title===t('Payment reminder · {deal}',{deal:'Seed Lina'}))}});
ok(S2.rem.length===1&&S2.rem[0]===await p.evaluate(()=>todayISO())&&S2.chase===0,tag+'sending logs the reminder and quiets Today for a week '+JSON.stringify(S2));
ok(S2.log,tag+'reminder logged on the client');
await p.evaluate(()=>closeSheet());
// fees by mandate
await p.evaluate(()=>{go('deals')});await p.waitForTimeout(300);
ok(await p.evaluate(()=>!!$('[data-a=fe-open]')),tag+'Deals fees block links to fees by mandate');
await p.click('[data-a=fe-open]');await p.waitForTimeout(300);
const M=await p.evaluate(()=>({rows:[...document.querySelectorAll('.fe-r b')].map(e=>e.textContent),red:!!$('.fe-r .chip.red')}));
ok(M.rows[0]==='Seed Lina'&&M.rows.includes('Project Palm')&&M.red,tag+'mandates with overdue first '+M.rows.join());
ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe fees sheet '+ax.join());ok(await noOverflow(p),tag+'no overflow fees sheet');
const [dl]=await Promise.all([p.waitForEvent('download'),p.click('[data-a=fe-csv]')]);const csv=require('fs').readFileSync(await dl.path(),'utf8');
ok(csv.split('\r\n').length===7&&csv.includes('Retainer — Sept')&&csv.includes(await p.evaluate(()=>agAdd(todayISO(),200))),tag+'CSV: one line per invoice with dates');
errs.push(...p.errs);await p.ctx.close()}
// edge cases + XSS
{const p=await open(b,{width:1280,height:900},'en');await p.evaluate(seed);
const E=await p.evaluate(()=>{const d=S.deals.find(x=>x.id==='F1');d.fee.hold=100;A['fee-sf']({dataset:{id:'F1'}});const a=feeInv(d).map(x=>x.k).join();
  const e=S.deals.find(x=>x.id==='F2');e.stage='won';e.fee.hold='';A['fee-sf']({dataset:{id:'F2'}});const b2=feeInv(e).filter(x=>x.k==='sf').map(x=>x.amt).join();
  const g={id:'F9',title:'Zero',stage:'won',value:0,hist:[],fee:{kind:'pct',pct:2,inv:[]}};S.deals.push(g);A['fee-sf']({dataset:{id:'F9'}});return{a,b2,g:feeInv(g).length}});
ok(E.a==='hold'&&E.b2==='100000'&&E.g===0,'100 % holdback: one scheduled invoice; no holdback: one invoice; no fee: nothing '+JSON.stringify(E));
await p.evaluate(()=>{const x='<img src=x onerror="window.__x=1">';const d=S.deals.find(y=>y.id==='F2');d.title='T'+x;feeInv(d)[0].label='L'+x;save();go('today');render(true);A['deal-edit']({dataset:{id:'F2'}})});await p.waitForTimeout(300);
await p.evaluate(()=>{closeSheet();A['fe-open']()});await p.waitForTimeout(300);
ok(await p.evaluate(()=>!window.__x),'no HTML injection: Today, fee block, fees sheet');
await p.evaluate(()=>{for(const d of S.deals)delete d.fee;save();closeSheet();A['fe-open']()});await p.waitForTimeout(200);
ok(await p.evaluate(()=>!document.querySelector('.fe-r')&&!!$('.fe-sh .hint')),'empty fees sheet');
errs.push(...p.errs);await p.ctx.close()}
{const p=await open(b,{width:390,height:844},'ar');await p.emulateMedia({colorScheme:'dark'});await p.evaluate(seed);await p.evaluate(()=>A['deal-edit']({dataset:{id:'F1'}}));await p.waitForTimeout(300);
let ax=await axe(p,'#fee-F1');ok(!ax.length,'dark AR axe fee block '+ax.join());await p.evaluate(()=>{closeSheet();A['fe-open']()});await p.waitForTimeout(300);ax=await axe(p,'.sheet');ok(!ax.length,'dark AR axe fees sheet '+ax.join());
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
