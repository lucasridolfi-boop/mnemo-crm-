// hc: next mandate — block only on won deals, plain ideas by deal type (sell: reinvest, buyer add-ons, other stake;
// buy; raise), AI ideas (JSON, person matched by name, prompt carries the notes), fallback when the AI fails, create the
// lead (linked, mandate, client, sector, button turns into "Open the lead"), remove with undo, keep created ideas on
// refresh, sanitizer, merge remap; anniversary message on "On this day" (AI + fallback); axe, overflow
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
const seed=()=>{S.deals.length=0;S.clients.length=0;const now=new Date(),ago=new Date(now.getFullYear()-2,now.getMonth(),now.getDate()+2,12).toISOString();
  S.clients.push({id:'k1',firstname:'Karim',name:'Haddad',company:'Oasis Foods',ints:[{id:'n1',title:'Lunch',date:agAdd(todayISO(),-1)+'T12:00',src:'note',tr:'Karim wants to buy a bakery chain next year',sum:''}],tasks:[]},{id:'b1',firstname:'Bader',name:'Buyer',company:'Gulf Capital',ints:[],tasks:[]});
  S.deals.push({id:'W1',title:'Project Oasis',mandate:'sell',stage:'won',stageAt:ago,value:2e7,cur:'USD',sector:'Food',contactId:'k1',hist:[],ivs:[{id:'b1',st:'offer',amt:1.9e7}],excl:{id:'b1',from:todayISO(),until:agAdd(todayISO(),10)}});
  S.deals.push({id:'W2',title:'Open one',mandate:'buy',stage:'lead',value:1e6,cur:'USD',contactId:'k1',hist:[]});
  save();render(true)};
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;await p.evaluate(seed);
ok(await p.evaluate(async()=>{A['deal-edit']({dataset:{id:'W2'}});await new Promise(r=>setTimeout(r,300));const a=!$('#pn-W2');closeSheet();A['deal-edit']({dataset:{id:'W1'}});await new Promise(r=>setTimeout(r,300));return a&&!!$('#pn-W1')}),tag+'block only on a won deal');
await p.click('#pn-W1 [data-a=pn-plain]');await p.waitForTimeout(200);
const P=await p.evaluate(()=>({l:pnL(S.deals[0]).map(x=>[x.k,x.who]),rows:document.querySelectorAll('#pn-W1 .pn-r').length,sec:document.querySelectorAll('.sheet h5').length}));
ok(JSON.stringify(P.l)===JSON.stringify([['buy','k1'],['buy','b1'],['sell','k1']])&&P.rows===3,tag+'plain sell-side ideas '+JSON.stringify(P));
let ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe '+ax.join());ok(await noOverflow(p),tag+'no overflow');
// create the lead
await p.click('#pn-W1 .pn-r:nth-child(1) [data-a=pn-new]');await p.waitForTimeout(300);
const N=await p.evaluate(()=>{const x=pnL(S.deals[0])[0],nd=S.deals.find(d=>d.id===x.dl);return{n:S.deals.length,st:nd?.stage,md:nd?.mandate,cl:nd?.contactId,from:nd?.from,sec:nd?.sector,open:!!$('#pn-W1 .pn-r:nth-child(1) [data-a=deal-edit]'),toast:$('#toast button')?.textContent}});
ok(N.n===3&&N.st==='lead'&&N.md==='buy'&&N.cl==='k1'&&N.from==='W1'&&N.sec==='Food'&&N.open&&N.toast===await p.evaluate(()=>t('Open')),tag+'lead created and linked '+JSON.stringify(N));
// remove + undo
await p.click('#pn-W1 .pn-r:nth-child(2) [data-a=pn-off]');await p.waitForTimeout(200);
ok(await p.evaluate(()=>pnL(S.deals[0]).length===2),tag+'remove');
await p.evaluate(()=>$('#toast button').click());await p.waitForTimeout(200);
ok(await p.evaluate(()=>pnL(S.deals[0]).length===3),tag+'undo remove');
// AI ideas: keeps the created one, adds new ones
const A1=await p.evaluate(async()=>{let q='';const old=window.ai;window.ai=async x=>{q=x;return JSON.stringify({ideas:[{k:'buy',ti:'Buy a bakery chain',why:'Karim said he wants to buy a bakery chain.',who:'Karim Haddad'},{k:'raise',ti:'Debt for Gulf Capital',why:'To fund add-ons.',who:'Bader Buyer'},{k:'zzz',ti:'Odd',why:'x',who:'nobody'}]})};
  await A['pn-ai']({dataset:{id:'W1'}});window.ai=old;const l=pnL(S.deals[0]);return{n:l.length,created:l.filter(x=>x.dl).length,b:l.find(x=>x.ti==='Debt for Gulf Capital')?.who,odd:l.find(x=>x.ti==='Odd')?.k,who:l.find(x=>x.ti==='Odd')?.who,notes:q.includes('bakery chain'),other:q.includes('Gulf Capital')}});
ok(A1.n===4&&A1.created===1&&A1.b==='b1'&&A1.odd==='buy'&&A1.who==='k1'&&A1.notes&&A1.other,tag+'AI ideas '+JSON.stringify(A1));
const F=await p.evaluate(async()=>{const old=window.ai;window.ai=async()=>{throw new Error('401')};await A['pn-ai']({dataset:{id:'W1'}});window.ai=old;return{n:pnL(S.deals[0]).length,t:$('#toast')?.textContent,busy:pnOf(S.deals[0]).busy}});
ok(F.n===4&&!F.busy,tag+'AI failure keeps the ideas '+JSON.stringify(F));
const G=await p.evaluate(async()=>{const d=S.deals[0];d.pn={l:[]};const old=window.ai;window.ai=async()=>{throw new Error('401')};await A['pn-ai']({dataset:{id:'W1'}});window.ai=old;return{n:pnL(d).length,t:$('#toast')?.textContent}});
ok(G.n===3&&G.t===await p.evaluate(()=>t('The AI is not available: here are the usual ideas.')),tag+'AI fallback to the usual ideas '+JSON.stringify(G));
// sanitizer + merge remap
ok(await p.evaluate(()=>{const x={id:'z',title:'z',stage:'won',pn:'bad',hist:[]};dealSane(x);return!('pn' in x)}),tag+'sanitizer');
// anniversary on "On this day"
await p.evaluate(()=>{closeSheet();go('today');render()});await p.waitForTimeout(300);
const btn=await p.$('[data-a=draft][data-why=anniv]');ok(!!btn,tag+'anniversary message button');
const M=await p.evaluate(async()=>{let q='';const old=window.ai;window.ai=async x=>{q=x;return'Hi Karim, two years already!'};await A.draft(document.querySelector('[data-a=draft][data-why=anniv]'));await new Promise(r=>setTimeout(r,300));window.ai=old;const a=MSG.ai;
  window.ai=async()=>{throw new Error('x')};await A.draft(document.querySelector('[data-a=draft][data-why=anniv]'));await new Promise(r=>setTimeout(r,300));window.ai=old;return{a,q:/2 year/.test(q),f:MSG.ai}});
ok(M.a==='Hi Karim, two years already!'&&M.q&&M.f===await p.evaluate(()=>t('Hi {first}, {n} years ago we closed {deal}. How have things gone since? Always happy to help with what comes next.',{first:'Karim',n:2,deal:'Project Oasis'})),tag+'anniversary draft '+JSON.stringify(M));
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
