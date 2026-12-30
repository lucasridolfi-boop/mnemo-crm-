// it: management meeting preparation — place, our side, sensitive points saved; preparation sheet from the meeting card
// (date, place, both sides, agenda, their status and own offer only, their DD questions grouped by theme with open first,
// sensitive points, last exchanges; never another bidder), language chips (en / fr / ar, app language unchanged), print
// in the chosen language and direction; after the meeting: next step + date → one task on the party, kept in step when
// edited, removed when cleared; injection, axe, overflow, 0 JS errors
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;
await p.evaluate(()=>{S.clients.length=0;S.deals.length=0;const X='<img src=x onerror="window.__x=1">',D=n=>agAdd(todayISO(),n),now=new Date().toISOString();
  S.clients.push({id:'cl',firstname:'Cleo',name:'Client',ints:[],tasks:[]},{id:'p1',firstname:'Paul',name:'Partyone',company:'Gulf Capital',ints:[{id:'i1',date:D(-5),title:'Call about the IM '+X}],tasks:[]},{id:'p2',firstname:'Rita',name:'Rivalbidder',company:'Rival Co',ints:[],tasks:[]});
  S.deals.push({id:'D1',title:'Project Oryx',mandate:'sell',stage:'dd',value:5e7,cur:'USD',contactId:'cl',hist:[],
    ivs:[{id:'p1',st:'offer',terms:{val:4.6e7},hist:[{st:'nda',at:D(-30)}]},{id:'p2',st:'offer',terms:{val:4.9e7},hist:[{st:'nda',at:D(-30)}]}],
    qa:[{id:1,q:'Any pending litigation claims?',a:'',st:'open',by:'p1',at:now},{id:2,q:'What is the EBITDA margin in 2025?',a:'18%',st:'done',by:'p1',at:now},{id:3,q:'Customer concentration of top ten customers?',a:'',st:'open',by:'p2',at:now}],
    mms:[{id:'m1',pid:'p1',day:D(3),time:'10:00',att:'CEO, CFO',ag:'Intro\nFinancials',notes:'',qs:[]},{id:'m2',pid:'p1',day:D(-1),time:'09:00',att:'CEO',ag:'Intro',notes:'',qs:[]}]});save();go('deals');A['mm-open']({dataset:{id:'D1'}})});
await p.waitForTimeout(300);
// edit: place, our side, sensitive points
await p.evaluate(()=>A['mm-edit']({dataset:{id:'D1',m:'m1'}}));
ok(await p.evaluate(()=>!!$('#mm-l')&&!!$('#mm-u')&&!!$('#mm-s')&&!$('#mm-x')),tag+'new fields; no next step before the meeting');
await p.fill('#mm-l','DIFC office <b>x</b>');await p.fill('#mm-u','Founder, me');await p.fill('#mm-s','Pending tax audit\nKey client renegotiating');await p.click('#mm-f [data-a=mm-save]');await p.waitForTimeout(200);
ok(await p.evaluate(()=>{const m=S.deals[0].mms.find(x=>x.id==='m1');return m.loc==='DIFC office <b>x</b>'&&m.us==='Founder, me'&&m.sens.split('\n').length===2}),tag+'place, our side, sensitive points saved');
// preparation sheet
ok(await p.evaluate(()=>document.querySelectorAll('.mm-c [data-a=mmp-open]').length===2),tag+'preparation button on each meeting');
await p.evaluate(()=>A['mmp-open']({dataset:{id:'D1',m:'m1'}}));await p.waitForTimeout(200);
const P=await p.evaluate(()=>{const b=$('.mmp-b').textContent,h5=[...document.querySelectorAll('.mmp-b .mmp-th b')].map(x=>x.textContent);return{b,h5,lis:[...document.querySelectorAll('.mmp-b li')].map(x=>x.textContent)}});
ok(P.b.includes('DIFC office')&&P.b.includes('Founder, me')&&P.b.includes('CEO, CFO')&&P.b.includes('Financials')&&P.b.includes('Pending tax audit'),tag+'place, both sides, agenda, sensitive points');
ok(/46/.test(P.b)&&!/49|Rival/.test(P.b),tag+'their own offer only, never the other bidder');
ok(P.lis.some(x=>x.includes('litigation'))&&P.lis.some(x=>x.includes('EBITDA'))&&!P.lis.some(x=>x.includes('Customer concentration'))&&P.h5.length===2,tag+'their DD questions grouped by theme '+JSON.stringify(P.h5));
ok(P.lis.some(x=>x.includes('Call about the IM')),tag+'last exchanges');
ok(await p.evaluate(()=>!window.__x&&!document.querySelector('img[src=x]')&&!document.querySelector('.mmp-b b b')),tag+'no injection');
let ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe preparation '+ax.join());ok(await noOverflow(p),tag+'no overflow preparation');
// Arabic, print
const AR=await p.evaluate(()=>{document.querySelector('[data-a=mmp-lg][data-k=ar]').click();const dir=$('.mmp-b').dir,ar=/[\u0600-\u06FF]/.test($('.mmp-b').textContent);let h='';const pr=printHtml;printHtml=x=>{h=x};$('[data-a=mmp-print]').click();printHtml=pr;return{dir,ar,lang:S.cfg.lang,h}});
ok(AR.dir==='rtl'&&AR.ar&&AR.lang===lang,tag+'Arabic sheet, app language unchanged');
ok(AR.h.includes('dir="rtl"')&&AR.h.includes('lang="ar"')&&AR.h.includes('DIFC office')&&!AR.h.includes('<b>x</b>')&&!/Rival|49/.test(AR.h),tag+'print in Arabic, escaped, no other bidder');
await p.evaluate(()=>{MMP.lg='';document.querySelector('[data-a=mm-open]').click()});
ok(await p.evaluate(()=>!!$('.mm-l')),tag+'back to the meetings');
// next step after the meeting → one task
await p.evaluate(()=>A['mm-edit']({dataset:{id:'D1',m:'m2'}}));
ok(await p.evaluate(()=>!!$('#mm-x')),tag+'next step field after the meeting');
const day=await p.evaluate(()=>agAdd(todayISO(),4));await p.fill('#mm-x','Site visit');await p.fill('#mm-xd',day);await p.click('#mm-f [data-a=mm-save]');await p.waitForTimeout(200);
const T1=await p.evaluate(()=>({tk:S.clients[1].tasks.map(x=>x.title+'|'+x.due),card:[...document.querySelectorAll('.mm-x')].map(x=>x.textContent).join()}));
ok(T1.tk.length===1&&T1.tk[0]==='Site visit · Project Oryx|'+day&&T1.card.includes('Site visit'),tag+'next step becomes a task, shown on the card '+JSON.stringify(T1));
await p.evaluate(()=>A['mm-edit']({dataset:{id:'D1',m:'m2'}}));await p.fill('#mm-x','Revised offer');await p.click('#mm-f [data-a=mm-save]');await p.waitForTimeout(150);
ok(await p.evaluate(()=>S.clients[1].tasks.length===1&&S.clients[1].tasks[0].title.startsWith('Revised offer')),tag+'edited, still one task');
await p.evaluate(()=>A['mm-edit']({dataset:{id:'D1',m:'m2'}}));await p.fill('#mm-x','');await p.click('#mm-f [data-a=mm-save]');await p.waitForTimeout(150);
ok(await p.evaluate(()=>S.clients[1].tasks.length===0&&!S.deals[0].mms.find(x=>x.id==='m2').nextTk),tag+'cleared, task removed');
ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe meetings '+ax.join());ok(await noOverflow(p),tag+'no overflow meetings');
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
