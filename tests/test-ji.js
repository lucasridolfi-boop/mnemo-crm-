// ji: events I host — new event (dinner, tomorrow-ish at 20:00), kind chips (iftar moves the time to 18:15 and renames),
// fields saved (title, when, place, seats), guests added from suggestions (iftar: people who celebrate it first; do-not-
// contact left out) or a search, answers, counts and "more guests than seats", remove + Undo; invitation text and Bcc
// e-mail to those not yet invited, "Mark as invited" + Undo; seating plan (tables of N, host at table 1, no two people
// of one company at a table); Today: reminder the day before, thank-you after, "Note it on their profiles" adds a meeting
// with the note to each guest who came (+ Undo) and hides the card; delete + Undo; stored in S.cos (syncs), broken
// entries ignored; palette; injection, axe, overflow, 0 JS errors
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;
await p.evaluate(()=>{S.clients.length=0;S.deals.length=0;for(const k of Object.keys(S.cos))if(k.startsWith('~h:'))delete S.cos[k];const td=todayISO(),X='<img src=x onerror="window.__x=1">';
  const iv=n=>Array.from({length:n},(_,i)=>({id:'i'+Math.random(),title:'Call',date:agAdd(td,-i*6)+'T09:00',src:'call'}));
  const P=(id,f,city,co,n,x={})=>({id,firstname:f,name:'G',city,company:co,email:id+'@x.com',ints:iv(n),tasks:[],cadence:14,...x});
  S.clients.push(P('a','Amal','Dubai','Falcon',12),P('b','Basil','Dubai','Falcon',11),P('c','Chris','London','Thames',14),P('d','Dina','Riyadh','Orca '+X,10),P('e','Eli','Riyadh','Kite',9,{dnc:{why:'asked',at:td}}),P('f','Fadi','Doha','Pearl',8));
  S.cos['~h:bad']={name:'x',h:'nope'};save();go('today')});
await p.waitForTimeout(300);
ok(await p.evaluate(()=>palMore().some(x=>x[0]==='Events I host')&&hvAll().length===0),tag+'palette, broken entry ignored');
await p.evaluate(()=>{A['hv-list']();$('[data-a=hv-new]').click()});await p.waitForTimeout(150);
const N=await p.evaluate(()=>{const x=hvOf(HV.k);return{k:x.kind,t:x.at.slice(11),name:x.name,sheet:!!$('.hv-sh')}});
ok(N.k==='dinner'&&N.t==='20:00'&&N.sheet,tag+'new dinner at 20:00 '+JSON.stringify(N));
await p.evaluate(()=>$('.hv-k [data-k=iftar]').click());await p.waitForTimeout(100);
const I=await p.evaluate(()=>{const x=hvOf(HV.k);return{k:x.kind,t:x.at.slice(11),name:x.name,sug:[...document.querySelectorAll('#hv-s [data-a=hv-add]')].map(b=>b.dataset.id)}});
ok(I.k==='iftar'&&I.t==='18:15'&&I.name===await p.evaluate(()=>t('Iftar')),tag+'iftar: time 18:15, renamed '+JSON.stringify(I));
ok(I.sug[I.sug.length-1]==='c'&&!I.sug.includes('e'),tag+'suggestions: who celebrates it first, do-not-contact left out '+I.sug);
// fields
await p.fill('.hv-f [data-f=place]','Zuma, DIFC');await p.press('.hv-f [data-f=place]','Tab');await p.waitForTimeout(100);
await p.fill('.hv-f [data-f=seats]','3');await p.press('.hv-f [data-f=seats]','Tab');await p.waitForTimeout(100);
ok(await p.evaluate(()=>{const x=hvOf(HV.k);return x.place==='Zuma, DIFC'&&x.seats===3}),tag+'place and seats saved');
// add guests
for(const id of ['a','b','c','d','f'])await p.evaluate(id=>$(`#hv-s [data-a=hv-add][data-id="${id}"]`)?.click()||A['hv-add']({dataset:{id}}),id);
await p.fill('#hv-q','kite');await p.waitForTimeout(100);
ok(await p.evaluate(()=>!$('#hv-s [data-id=e]')),tag+'search: do-not-contact not offered');
await p.fill('#hv-q','thames');await p.waitForTimeout(100);
ok(await p.evaluate(()=>hvOf(HV.k).g.length===5&&!$('#hv-s [data-a=hv-add]')),tag+'5 guests, already invited not offered again');
ok(!(await axe(p,'.sheet')).length,tag+'axe event '+(await axe(p,'.sheet')).join());
ok(await noOverflow(p),tag+'no overflow event');
// invitation
await p.evaluate(()=>$('[data-a=hv-inv]').click());await p.waitForTimeout(150);
const V=await p.evaluate(()=>({m:$('#hv-m').value,mail:decodeURIComponent($('#hv-mail')?.getAttribute('href')||''),inj:!!$('.hv-msh img')}));
ok(V.m.includes('Zuma, DIFC')&&V.mail.includes('a@x.com')&&V.mail.includes('f@x.com')&&!V.inj,tag+'invitation text and Bcc e-mail');
ok(!(await axe(p,'.sheet')).length,tag+'axe invitation');
await p.evaluate(()=>$('[data-a=hv-invd]').click());await p.waitForTimeout(100);
ok(await p.evaluate(()=>hvOf(HV.k).g.every(g=>g.st==='inv')&&!!$('.hv-sh')),tag+'marked as invited, back to the event');
await p.evaluate(()=>$('#toast button').click());await p.waitForTimeout(100);
ok(await p.evaluate(()=>hvOf(HV.k).g.every(g=>g.st==='')),tag+'Undo');
// answers
for(const [id,st] of [['a','yes'],['b','yes'],['c','yes'],['d','yes'],['f','no']])await p.selectOption(`.hv-sh [data-c=hv-st][data-id="${id}"]`,st);
await p.waitForTimeout(100);
const A1=await p.evaluate(()=>({sum:$('.hv-sum').textContent,red:$('.hv-sum').classList.contains('fe-red')}));
ok(A1.red&&/4/.test(A1.sum),tag+'4 coming for 3 seats flagged '+A1.sum);
// seating
const T=await p.evaluate(()=>{$('.hv-sh [data-c=hv-tbl]').value='6';$('.hv-sh [data-c=hv-tbl]').dispatchEvent(new Event('change',{bubbles:true}));const x=hvOf(HV.k);x.tbl=6;const pl=hvPlan({...x,tbl:3});return{n:pl.length,host:pl[0].l[0]==='me',sep:pl.every(tb=>{const cos=tb.l.filter(y=>y!=='me').map(y=>y.company);return new Set(cos).size===cos.length}),cards:document.querySelectorAll('.hv-t').length}});
ok(T.n===2&&T.host&&T.sep&&T.cards===1,tag+'seating: host at table 1, Falcon split at tables of 3, one table of 6 shown '+JSON.stringify(T));
// remove + undo
await p.evaluate(()=>$('.hv-sh [data-a=hv-rm][data-id=f]').click());await p.waitForTimeout(100);
ok(await p.evaluate(()=>hvOf(HV.k).g.length===4),tag+'guest removed');
await p.evaluate(()=>$('#toast button').click());await p.waitForTimeout(100);
ok(await p.evaluate(()=>hvOf(HV.k).g.length===5),tag+'remove undone');
// Today: tomorrow → reminder
const R1=await p.evaluate(()=>{const x=hvOf(HV.k);hvSave(x,{at:agAdd(todayISO(),1)+'T18:15'});closeSheet();render(true);return{row:$('.hv-td')?.textContent||'',btn:$('.hv-td [data-a=hv-rem]')?.dataset.k}});
ok(R1.btn&&/4/.test(R1.row),tag+'Today: reminder the day before '+R1.row);
ok(!(await axe(p,'main, .page')).length,tag+'axe Today');
await p.evaluate(()=>$('.hv-td [data-a=hv-rem]').click());await p.waitForTimeout(100);
ok(await p.evaluate(()=>{const m=decodeURIComponent($('#hv-mail')?.getAttribute('href')||'');return m.includes('a@x.com')&&!m.includes('f@x.com')}),tag+'reminder to those coming only');
// after: thank-you + note
const R2=await p.evaluate(()=>{closeSheet();const x=hvOf(HV.k);hvSave(x,{at:agAdd(todayISO(),-1)+'T18:15'});render(true);return!!$('.hv-td [data-a=hv-after]')});
ok(R2,tag+'Today: thank-you after');
await p.evaluate(()=>$('.hv-td [data-a=hv-after]').click());await p.waitForTimeout(100);
await p.fill('#hv-n','Talked about the Riyadh expansion');await p.evaluate(()=>$('[data-a=hv-log]').click());await p.waitForTimeout(150);
const L=await p.evaluate(()=>({a:person('a').ints.filter(i=>i.sum==='Talked about the Riyadh expansion').length,f:person('f').ints.filter(i=>i.sum&&i.sum.includes('Riyadh')).length,done:hvOf(HV.k).done}));
ok(L.a===1&&L.f===0&&L.done,tag+'noted on the profiles of those who came '+JSON.stringify(L));
ok(await p.evaluate(()=>{closeSheet();render(true);return!$('.hv-td')}),tag+'card gone once noted');
await p.evaluate(()=>$('#toast button')?.click());
// delete + undo
const D=await p.evaluate(()=>{const k=HV.k;A['hv-open']({dataset:{k}});$('[data-a=hv-del]').click();const gone=!hvOf(k);$('#toast button').click();return{gone,back:!!hvOf(k)}});
ok(D.gone&&D.back,tag+'delete and Undo');
ok(!(await p.evaluate(()=>window.__x)),tag+'no injection');
await p.evaluate(()=>closeSheet());
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
