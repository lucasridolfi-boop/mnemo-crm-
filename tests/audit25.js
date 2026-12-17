// audit25: fg / fh / fi / fj — injection, dark axe, 320 px AR, scale, merging people (check-ins, NDA dates, histories),
// company history state between companies, NDA sheet opened from Today goes back to Today
const {chromium}=require('playwright');const {open,axe,ok}=require('./lib');
const X='<img src=x onerror="window.__x=1">';
const seed=X=>{window.__x=0;const td=todayISO(),D=n=>agAdd(td,n),T=n=>D(n)+'T10:00:00Z';
  S.clients.push({id:'k1',firstname:'Buy'+X,name:'Er',company:'House'+X,ints:[],inv:{min:1,max:2,cur:'USD',sectors:['Real estate']}},{id:'k2',firstname:'Cli'+X,name:'Ent',company:'Cl Co',ints:[]},{id:'k3',firstname:'Adv'+X,name:'X',company:'Law'+X,ints:[]});
  S.deals.push({id:'kA',title:'Won'+X,mandate:'sell',sector:'Fintech'+X,geo:'UAE',stage:'won',stageAt:T(-35),value:1e7,cur:'USD',contactId:'k2',hist:[],raise:{target:1},excl:{id:'k1',from:D(-80),until:D(-40)},
    ivs:[{id:'k1',st:'offer',amt:9e6,adv:[{id:'k3',k:'law'}],hist:[{st:'contacted',at:T(-120)},{st:'nda',at:T(-115)},{st:'dataroom',at:T(-100)},{st:'offer',at:T(-60)}]}]});
  S.deals.push({id:'kB',title:'Open'+X,mandate:'sell',sector:'Fintech'+X,stage:'qualified',value:1e7,cur:'USD',contactId:'k2',hist:[],raise:{target:1},ndaTerm:3,
    ivs:[{id:'k1',st:'nda',at:T(-100),hist:[{st:'contacted',at:T(-105)},{st:'nda',at:T(-100)}]}]});
  save();render(true)};
(async()=>{const b=await chromium.launch();let errs=[];
{const p=await open(b,{width:1280,height:900},'en');
await p.evaluate(seed,X);
await p.evaluate(()=>go('today'));await p.waitForTimeout(300);
for(const [a,ds] of [['company',{k:'House'+X}],['nx-open',{id:'kB',p:'k1'}],['deal-edit',{id:'kA'}],['who-inv',{id:'kB'}]]){await p.evaluate(([a,ds])=>A[a]({dataset:ds}),[a,ds]);await p.waitForTimeout(250)}
await p.evaluate(()=>{closeSheet();go('people','k1')});await p.waitForTimeout(300);
await p.evaluate(()=>{closeSheet();A.draft({dataset:{id:'k1',why:'after',deal:'kA'}})});await p.waitForTimeout(1200);
await p.evaluate(()=>{for(const h of [wkHtml(),prHtml(S.deals.find(d=>d.id==='kB'))]){const f=document.createElement('iframe');f.srcdoc=h;document.body.appendChild(f)}});await p.waitForTimeout(700);
ok(await p.evaluate(()=>!window.__x&&[...document.querySelectorAll('iframe')].every(f=>!f.contentWindow.__x)),'no HTML injection: company history, NDA sheet, check-in schedule, who to invite, learned appetite, draft, weekly review, report');
ok(await p.evaluate(()=>!/NDA expires|Buy/.test(prHtml(S.deals.find(d=>d.id==='kB')).replace(/Prepared for[^<]*/,''))),'client report: no NDA dates per party, no party names');
// dark mode
await p.evaluate(()=>closeSheet());await p.emulateMedia({colorScheme:'dark'});
for(const [a,ds] of [['company',{k:'House'+X}],['nx-open',{id:'kB',p:'k1'}],['deal-edit',{id:'kA'}]]){await p.evaluate(([a,ds])=>A[a]({dataset:ds}),[a,ds]);const v=await axe(p,'.sheet');ok(!v.length,'dark axe '+a+' '+v.join())}
await p.evaluate(()=>{closeSheet();go('people','k1')});let v=await axe(p,'main');ok(!v.length,'dark axe profile with learned appetite '+v.join());
await p.evaluate(()=>go('today'));v=await axe(p,'main');ok(!v.length,'dark axe Today (NDAs, check-ins) '+v.join());
await p.emulateMedia({colorScheme:'light'});
// company history: "show all" must not stick to the next company
await p.evaluate(()=>{for(let i=0;i<10;i++){S.clients.push({id:'h'+i,firstname:'H',name:''+i,company:'Big Fund',ints:[]});S.deals.push({id:'hd'+i,title:'H'+i,stage:'lost',value:1,hist:[],ivs:[{id:'h'+i,st:'contacted',at:'2026-01-0'+((i%9)+1)+'T10:00:00Z'},{id:'k1',st:'contacted'}]})}save();A.company({dataset:{k:'Big Fund'}})});await p.waitForTimeout(200);
await p.click('#co-hist [data-a=hy-all]');await p.waitForTimeout(200);
await p.evaluate(()=>{closeSheet();A.company({dataset:{k:'House'+'<img src=x onerror="window.__x=1">'}})});await p.waitForTimeout(200);
ok(await p.evaluate(()=>document.querySelectorAll('#co-hist .hy-r').length===8),'company history starts collapsed on the next company');
// NDA sheet from Today returns to Today, not to the deal
await p.evaluate(()=>{closeSheet();go('today')});await p.waitForTimeout(300);
await p.click('.section [data-a=nx-open][data-p=k1]');await p.waitForTimeout(200);await p.click('.sheet [data-a=nx-back]');await p.waitForTimeout(250);
ok(await p.evaluate(()=>!$('#scrim').classList.contains('on')||!$('#rz-kB')),'NDA sheet opened from Today: cancel goes back to Today');
// merging people: check-ins, NDA own date and histories follow the kept record
const m=await p.evaluate(()=>{const td=todayISO();S.clients.push({id:'m1',firstname:'Dup',name:'One',ints:[]},{id:'m2',firstname:'Dup',name:'One',ints:[]});
  const d={id:'mw',title:'MW',mandate:'raise',stage:'won',stageAt:agAdd(td,-40)+'T10:00:00Z',value:1,contactId:'k2',hist:[],raise:{target:1},pcp:{m2:{30:td}},ivs:[{id:'m2',st:'offer',amt:5}]};
  const e={id:'mn',title:'MN',stage:'qualified',value:1,hist:[],raise:{target:1},ndaTerm:12,ivs:[{id:'m1',st:'dataroom',hist:[{st:'dataroom',at:'2026-06-01T10:00:00Z'}]},{id:'m2',st:'nda',ndaEnd:'2027-03-01',hist:[{st:'nda',at:'2026-05-01T10:00:00Z'}]}]};
  S.deals.push(d,e);mergePeople(person('m1'),person('m2'));const x=e.ivs.find(y=>y.id==='m1');
  return{due:pcDueP(d,'m1'),pcp:JSON.stringify(d.pcp),nda:x.ndaEnd,sign:nxSign(x),n:e.ivs.length}});
ok(!m.due&&/"m1"/.test(m.pcp)&&!/"m2"/.test(m.pcp),'merge people: check-in already sent stays sent '+m.pcp);
ok(m.n===1&&m.nda==='2027-03-01'&&m.sign==='2026-05-01','merge people in the same tracker: own NDA date and signature kept '+JSON.stringify(m));
// scale
const tm=await p.evaluate(()=>{const T=n=>agAdd(todayISO(),n)+'T10:00:00Z';for(let i=0;i<2000;i++)S.clients.push({id:'q'+i,firstname:'Q',name:''+i,company:'Co'+(i%300),ints:[]});
  for(let i=0;i<400;i++)S.deals.push({id:'s'+i,title:'S'+i,stage:i%3?'qualified':'won',stageAt:T(-40),mandate:i%2?'raise':'sell',sector:'Fintech',geo:'UAE',value:1e7,cur:'USD',contactId:'q'+i,hist:[],raise:{target:1},ndaTerm:12,
    ivs:Array.from({length:25},(_,k)=>({id:'q'+((i*7+k)%2000),st:k%3?'offer':'nda',amt:1e6,at:T(-300),hist:[{st:'contacted',at:T(-360)},{st:'nda',at:T(-355)}]}))});save();
  let t0=performance.now();go('today');render(true);const today=performance.now()-t0;t0=performance.now();A.company({dataset:{k:'Co7'}});const co=performance.now()-t0;closeSheet();
  t0=performance.now();go('people','q7');render(true);const prof=performance.now()-t0;t0=performance.now();A['deal-edit']({dataset:{id:'s0'}});const deal=performance.now()-t0;closeSheet();
  t0=performance.now();inviteFor(S.deals.find(d=>d.id==='s1'));const inv=performance.now()-t0;return{today,co,prof,deal,inv}});
ok(tm.today<2000&&tm.co<800&&tm.prof<800&&tm.deal<800&&tm.inv<800,'scale 2000 people × 400 deals: '+JSON.stringify(Object.fromEntries(Object.entries(tm).map(([k,v])=>[k,Math.round(v)]))));
errs.push(...p.errs);await p.ctx.close()}
// 320 px Arabic
{const p=await open(b,{width:320,height:700},'ar');await p.evaluate(seed,X);
for(const [a,ds] of [['company',{k:'House'+X}],['nx-open',{id:'kB',p:'k1'}],['deal-edit',{id:'kA'}],['who-inv',{id:'kB'}]]){await p.evaluate(([a,ds])=>A[a]({dataset:ds}),[a,ds]);await p.waitForTimeout(250);
  ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&[...document.querySelectorAll('.sheet *')].every(e=>e.getBoundingClientRect().right<=innerWidth+2)),'320 px AR, no overflow: '+a)}
await p.evaluate(()=>{closeSheet();go('people','k1')});await p.waitForTimeout(300);ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'320 px AR profile');
await p.evaluate(()=>go('today'));await p.waitForTimeout(300);ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'320 px AR Today');
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
