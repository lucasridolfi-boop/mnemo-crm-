// hf: decline analysis — button in the tracker only once someone declined, stats (reasons %, not recorded, stage reached
// before declining from the history, notes), plain summary (counts, main reasons, tips), edit kept, AI summary with an
// anonymous prompt (no party name), AI failure keeps the text, copy, sanitizer, XSS, axe, overflow
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
const seed=()=>{S.deals.length=0;S.clients.length=0;const at=new Date().toISOString();
  const P=(id,f,co)=>({id,firstname:f,name:'X',company:co,ints:[],tasks:[]});
  S.clients.push(P('k1','Karim','Oasis'),P('b1','Bader','Gulf Capital'),P('b2','Omar','Desert Partners'),P('b3','Lina','<img src=x>'),P('b4','Sami','Live Co'));
  S.deals.push({id:'D1',title:'Project Oasis',mandate:'sell',stage:'negotiation',value:2e7,cur:'USD',sector:'Food',contactId:'k1',hist:[],raise:{target:1},
    ivs:[{id:'b1',st:'declined',at,hist:[{st:'contacted',at},{st:'nda',at},{st:'declined',at}],dr:{k:'price',note:'Too expensive at 10x',at}},
      {id:'b2',st:'declined',at,hist:[{st:'contacted',at},{st:'dataroom',at},{st:'declined',at}],dr:{k:'price',note:'Valuation gap',at}},
      {id:'b3',st:'declined',at,hist:[{st:'contacted',at},{st:'declined',at}],dr:{k:'sector',note:'<b>Not our space</b>',at}},
      {id:'b4',st:'nda',at}]});
  S.deals.push({id:'D2',title:'No decline',mandate:'sell',stage:'lead',value:1e6,cur:'USD',contactId:'k1',hist:[],raise:{target:1},ivs:[{id:'b4',st:'contacted',at:new Date().toISOString()}]});
  save();render(true)};
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;await p.evaluate(seed);
ok(await p.evaluate(async()=>{A['fn-open']({dataset:{id:'D2'}});await new Promise(r=>setTimeout(r,250));const a=!$('[data-a=da-open]');closeSheet();A['fn-open']({dataset:{id:'D1'}});await new Promise(r=>setTimeout(r,250));const r=a&&!!$('.sheet [data-a=da-open]');closeSheet();return r}),tag+'button only once someone declined');
const S1=await p.evaluate(()=>{const s=daStats(S.deals[0]);return{n:s.n,dec:s.dec,live:s.live,rs:s.rs,st:s.st.map(x=>x[0]+':'+x[2]),notes:s.notes.length}});
ok(S1.n===4&&S1.dec===3&&S1.live===1&&JSON.stringify(S1.rs)===JSON.stringify([['price',2],['sector',1]])&&S1.st.join()==='contacted:1,nda:1,dataroom:1'&&S1.notes===3,tag+'stats '+JSON.stringify(S1));
await p.evaluate(()=>A['da-open']({dataset:{id:'D1'}}));await p.waitForTimeout(250);
const U=await p.evaluate(()=>({bars:document.querySelectorAll('.da-sh .fq-r').length,pct:$('.da-sh .fq-v bdi')?.textContent,notes:document.querySelectorAll('.da-sh .card .hov').length,xss:!$('.da-sh img')&&!$('.da-sh .card b b'),txt:$('#da-t-D1').value}));
ok(U.bars===2&&U.pct==='67%'&&U.notes===3&&U.xss,tag+'sheet '+JSON.stringify(U).slice(0,160));
ok(await p.evaluate(txt=>txt.includes(t('{a} of the {b} parties approached have declined so far; {c} are still in the process.',{a:3,b:4,c:1}))&&txt.includes(t(DA_TIP.price))&&txt.includes(t(DA_TIP.sector))&&!/Gulf|Desert/.test(txt),U.txt),tag+'plain summary, anonymous');
let ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe '+ax.join());ok(await noOverflow(p),tag+'no overflow');
// edit kept
await p.fill('#da-t-D1','My own words');await p.press('#da-t-D1','Tab');await p.waitForTimeout(150);
ok(await p.evaluate(()=>S.deals[0].da.txt==='My own words'),tag+'edit saved');
// AI
const A1=await p.evaluate(async()=>{let q='';const old=window.ai;window.ai=async x=>{q=x;return'• Price was the main issue.'};await A['da-ai']({dataset:{id:'D1'}});window.ai=old;return{q,txt:S.deals[0].da.txt,ui:$('#da-t-D1').value,btn:!$('[data-a=da-ai]').disabled}});
ok(A1.txt==='• Price was the main issue.'&&A1.ui===A1.txt&&A1.btn&&!/Gulf|Desert|Bader|Omar|Lina/.test(A1.q)&&/declined: 3/.test(A1.q)&&/Too expensive/.test(A1.q),tag+'AI summary, anonymous prompt');
const F=await p.evaluate(async()=>{const old=window.ai;window.ai=async()=>{throw new Error('401')};await A['da-ai']({dataset:{id:'D1'}});window.ai=old;return S.deals[0].da.txt});
ok(F==='• Price was the main issue.',tag+'AI failure keeps the text');
await p.click('.da-sh [data-a=da-plain]');await p.waitForTimeout(150);
ok(await p.evaluate(()=>S.deals[0].da.txt===daPlain(S.deals[0])),tag+'plain summary again');
// copy
ok(await p.evaluate(async()=>{let got='';const o=navigator.clipboard.writeText;navigator.clipboard.writeText=async x=>{got=x};A['da-copy']({dataset:{id:'D1'}});await new Promise(r=>setTimeout(r,50));navigator.clipboard.writeText=o;return got===daPlain(S.deals[0])}),tag+'copy');
ok(await p.evaluate(()=>{const x={id:'z',title:'z',stage:'lead',da:'bad',hist:[]};dealSane(x);return!('da' in x)}),tag+'sanitizer');
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
