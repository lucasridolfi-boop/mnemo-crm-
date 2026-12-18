// fn: management meetings — who can meet (NDA signed, not declined), Today (upcoming / follow-up to send), tracker button,
// plan with default agenda, notes + questions → DD questions asked by that party (no duplicates), follow-up draft (fallback
// without AI) marks it sent, delete + undo, calendar, compliance register, merge people, XSS
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
const seed=()=>{const td=todayISO(),D=n=>agAdd(td,n),T=n=>D(n)+'T10:00:00Z';
  S.clients.push({id:'p1',firstname:'Pia',name:'One',company:'Alpha Capital',ints:[]},{id:'p2',firstname:'Paul',name:'Two',company:'Beta Partners',ints:[]},{id:'p3',firstname:'Pat',name:'Three',ints:[]},{id:'p4',firstname:'Pam',name:'Four',ints:[]});
  S.deals.push({id:'M1',title:'Project Oasis',stage:'negotiation',value:1,cur:'USD',hist:[],raise:{target:1},qa:[{id:'q0',q:'What is the churn?',by:'p2',st:'open',at:T(-5)}],
    ivs:[{id:'p1',st:'nda',hist:[{st:'nda',at:T(-10)}]},{id:'p2',st:'dataroom',hist:[{st:'nda',at:T(-12)},{st:'dataroom',at:T(-8)}]},{id:'p3',st:'contacted'},{id:'p4',st:'declined',hist:[{st:'nda',at:T(-9)},{st:'declined',at:T(-3)}]}],
    mms:[{id:'m1',pid:'p1',day:D(-2),time:'09:30',att:'<img src=x onerror=window.__x=1>',ag:'Intro',notes:'Keen on <b>growth</b>',qs:[]},{id:'m2',pid:'p2',day:D(1),time:'15:00',att:'CFO',ag:'',notes:'',qs:[]},{id:'bad',pid:'gone',day:D(1)},'x']});
  save();render(true)};
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;
await p.evaluate(seed);
ok(await p.evaluate(()=>mmWho(S.deals.find(d=>d.id==='M1')).map(x=>x.id).join()==='p1,p2'&&mmOf(S.deals.find(d=>d.id==='M1')).length===2),tag+'parties that can meet; corrupt meetings ignored');
await p.evaluate(()=>go('today'));await p.waitForTimeout(400);
const T=await p.evaluate(()=>{const h=[...document.querySelectorAll('.section-h h2')].find(e=>e.textContent===t('Management meetings')),sec=h?.closest('.section');return{rows:sec?[...sec.querySelectorAll('[data-a=mm-open]')].map(e=>e.dataset.m).join():'',txt:sec?.textContent||'',fu:t('follow-up to send'),tm:t('tomorrow')+' · 15:00',draft:!!sec?.querySelector('[data-a=draft][data-why=mm]')}});
ok(T.rows==='m1,m2'&&T.txt.includes(T.fu)&&T.txt.includes(T.tm)&&T.draft,tag+'Today: follow-up to send, then tomorrow 15:00 '+T.rows);
let ax=await axe(p,'.section');ok(!ax.length,tag+'axe Today '+ax.join());
// tracker button and sheet
await p.evaluate(()=>A['fn-open']({dataset:{id:'M1'}}));await p.waitForTimeout(300);
ok(await p.evaluate(()=>($('#rz-M1 [data-a=mm-open]')?.textContent||'').includes(t('Management meetings')+' · 2')),tag+'tracker button with count');
await p.click('#rz-M1 [data-a=mm-open]');await p.waitForTimeout(250);
ok(await p.evaluate(()=>$('.sheet').classList.contains('mm-sh')&&document.querySelectorAll('.mm-c').length===2),tag+'sheet with 2 meetings');
ok(await p.evaluate(()=>!window.__x&&!document.querySelector('.mm-sh img, .mm-sh .mm-n b')),tag+'attendees and notes escaped');
ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe sheet '+ax.join());ok(await noOverflow(p),tag+'no overflow sheet');
// plan a new one
await p.click('.mm-sh [data-a=mm-new]');await p.waitForTimeout(200);
ok(await p.evaluate(()=>$('#mm-ag').value.split('\n').length===5&&$('#mm-ag').value.startsWith(t('Round of introductions'))&&!$('#mm-q')&&[...$('#mm-p').options].map(o=>o.value).join()==='p1,p2'),tag+'form: default agenda, no questions box for a future meeting, only eligible parties');
ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe form '+ax.join());ok(await noOverflow(p),tag+'no overflow form');
await p.fill('#mm-d','');await p.click('#mm-f [data-a=mm-save]');await p.waitForTimeout(150);
ok(await p.evaluate(()=>mmOf(S.deals.find(d=>d.id==='M1')).length===2),tag+'no date → not saved');
await p.selectOption('#mm-p','p2');await p.fill('#mm-d',await p.evaluate(()=>agAdd(todayISO(),5)));await p.fill('#mm-a','CEO, COO');await p.click('#mm-f [data-a=mm-save]');await p.waitForTimeout(200);
ok(await p.evaluate(()=>{const l=mmOf(S.deals.find(d=>d.id==='M1'));const m=l[l.length-1];return l.length===3&&m.pid==='p2'&&m.att==='CEO, COO'&&m.time==='10:00'}),tag+'meeting planned');
// notes and questions on the past one
await p.click('.mm-sh [data-a=mm-edit][data-m=m1]');await p.waitForTimeout(200);
await p.fill('#mm-q','1. What is the churn?\n2. Who are the top 5 customers?\n- Is the CFO staying');await p.fill('#mm-n','Keen on growth, worried about key-person risk');await p.click('#mm-f [data-a=mm-save]');await p.waitForTimeout(200);
const Q=await p.evaluate(()=>{const d=S.deals.find(x=>x.id==='M1'),m=mmOf(d).find(x=>x.id==='m1');return{n:qaOf(d).length,by:qaOf(d).filter(q=>q.mm==='m1').map(q=>q.by).join(),qs:m.qs.length,notes:m.notes}});
ok(Q.n===3&&Q.by==='p1,p1'&&Q.qs===2,tag+'two new DD questions asked by the party, duplicate skipped '+JSON.stringify(Q));
ok(Q.notes.startsWith('Keen on growth'),tag+'notes saved');
// follow-up draft
await p.evaluate(()=>A.draft({dataset:{id:'p1',why:'mm',deal:'M1',m:'m1'}}));await p.waitForTimeout(1500);
const F=await p.evaluate(()=>({mm:MSG.mm,txt:$('#draft-t')?.value||'',exp:t('Hi {first}, thank you for your time with the management on {d}. We have noted your {n} questions and will answer them in the data room shortly.',{first:'Pia',d:fmtDate(agAdd(todayISO(),-2)),n:2})}));
ok(F.mm==='M1:m1'&&F.txt.length>20,tag+'follow-up draft for that meeting');
await p.evaluate(()=>sent('email'));await p.waitForTimeout(150);
ok(await p.evaluate(()=>mmOf(S.deals.find(d=>d.id==='M1')).find(x=>x.id==='m1').fu===todayISO()&&!mmList().some(o=>o.m.id==='m1')),tag+'sending marks the follow-up, gone from Today');
// delete + undo
await p.evaluate(()=>{closeSheet();A['mm-open']({dataset:{id:'M1'}});A['mm-edit']({dataset:{id:'M1',m:'m2'}})});await p.waitForTimeout(200);
await p.click('#mm-f [data-a=mm-del]');await p.waitForTimeout(150);
ok(await p.evaluate(()=>mmOf(S.deals.find(d=>d.id==='M1')).length===2),tag+'deleted');
await p.click('#toast button');await p.waitForTimeout(150);
ok(await p.evaluate(()=>mmOf(S.deals.find(d=>d.id==='M1')).length===3),tag+'undo');
// calendar, register
ok(await p.evaluate(()=>calOf(S.deals.find(d=>d.id==='M1')).filter(x=>x.k==='mm').length===3),tag+'meetings in the process calendar');
ok(await p.evaluate(()=>rgRows(S.deals.find(d=>d.id==='M1')).filter(x=>x.k==='mm').map(x=>x.c.id).join()==='p1'),tag+'past meeting in the compliance register only');
// merge people
ok(await p.evaluate(()=>{S.clients.push({id:'pz',firstname:'Pia',name:'One',ints:[]});mergePeople(person('pz'),person('p1'));return mmOf(S.deals.find(d=>d.id==='M1')).some(m=>m.pid==='pz')}),tag+'merge people moves the meeting');
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
