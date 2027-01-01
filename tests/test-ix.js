// ix: year in review in "My year" — fee goal (collected of goal, %), offers received (count, deals), most active sectors
// (won first), lessons of the process reviews of deals closed that year (Next time / What worked / What did not), each
// figure against the year before (only when that year has activity), the PDF carries it all, the AI prompt gets the new
// facts, Today highlights "Your {y} in review" from 15 December to January until the PDF is made, injection, axe,
// overflow, 0 JS errors. Tested on the last full year (YF) and the one before (YP), so it does not depend on today's date.
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;
await p.evaluate(()=>{S.clients.length=0;S.deals.length=0;const X='<img src=x onerror="window.__x=1">',Y=new Date().getFullYear()-1,P=Y-1,at=(y,md)=>new Date(y+'-'+md+'T10:00:00').toISOString();
  S.clients.push({id:'cl',firstname:'Cleo',name:'Client',ints:[],tasks:[]},{id:'b1',firstname:'Basil',name:'One',ints:[],tasks:[]},{id:'b2',firstname:'Bruno',name:'Two',ints:[],tasks:[]});
  S.deals.push(
    {id:'W1',title:'Project Lynx',stage:'won',sector:'Healthcare',value:1e7,cur:'USD',contactId:'cl',createdAt:at(Y,'01-05'),stageAt:at(Y,'03-10'),hist:[],
      fee:{kind:'fixed',fixed:3e5,inv:[{id:1,label:'Success',amt:2e5,date:at(Y,'04-01'),paid:true,paidAt:at(Y,'04-02')}]},
      ivs:[{id:'b1',st:'declined',hist:[{st:'offer',at:at(Y,'02-01')}]},{id:'b2',st:'offer',at:at(Y,'02-10'),hist:[]}],bl:{good:'Early data room '+X,bad:'',next:'Start the buyer list sooner',at:at(Y,'03-12')}},
    {id:'L1',title:'Project Orca',stage:'lost',sector:'healthcare ',value:5e6,cur:'USD',contactId:'cl',createdAt:at(Y,'02-01'),stageAt:at(Y,'06-01'),hist:[],bl:{good:'',bad:'Valuation gap',next:''}},
    {id:'N1',title:'Project Kite',stage:'lead',sector:'Logistics',value:1e6,cur:'USD',contactId:'cl',createdAt:at(Y,'05-01'),hist:[]},
    {id:'O1',title:'Old',stage:'won',sector:'Retail',value:1e6,cur:'USD',contactId:'cl',createdAt:at(P,'01-01'),stageAt:at(P,'05-01'),hist:[],fee:{kind:'fixed',fixed:1e5,inv:[{id:2,amt:1e5,date:at(P,'06-01'),paid:true,paidAt:at(P,'06-01')}]},bl:{next:'Old lesson'}});
  S.cfg.feeGoal=4e5;delete S.cfg.yrPdf;save();go('today')});
await p.waitForTimeout(400);
const YF=await p.evaluate(()=>new Date().getFullYear()-1);
const M=await p.evaluate(YF=>{const m=yrMore(YF);return{pct:m.pct,off:m.offers,od:m.offDeals,sec:m.sec.map(o=>o.k+o.won+'/'+o.n),les:m.les.map(o=>o.k),prev:m.prev,pw:m.pw}},YF);
ok(M.pct===50,tag+'fee goal: 200k of 400k = 50% '+M.pct);
ok(M.off===2&&M.od===1,tag+'offers received counted, declined bidder\'s earlier offer included '+JSON.stringify(M));
ok(M.sec[0]==='Healthcare1/2'&&M.sec[1]==='Logistics0/1'&&M.sec.length===2,tag+'sectors grouped (case, spaces), won first, last year\'s Retail left out '+M.sec);
ok(JSON.stringify(M.les)==='["next","good","bad"]',tag+'lessons of the deals closed this year, in order, empty ones skipped '+M.les);
ok(M.prev&&M.pw===1,tag+'previous year detected');
// Today button
const T=await p.evaluate(()=>{const n=new Date(),m=n.getMonth(),y=m===11&&n.getDate()>=15?n.getFullYear():m===0?n.getFullYear()-1:0;const btn=[...document.querySelectorAll('[data-a=year]')].map(x=>({t:x.textContent,ghost:x.classList.contains('ghost')}));return{y,btn,due:yrDue()}});
ok(T.due===T.y&&T.btn.length&&(T.y?!T.btn[0].ghost&&T.btn[0].t.includes(String(T.y)):T.btn[0].ghost),tag+'Today: year highlighted only in its window '+JSON.stringify(T));
await p.evaluate(YF=>{document.querySelector('[data-a=year]')?.click()||A.year();const s=$('#yr-y');s.value=String(YF);s.dispatchEvent(new Event('change',{bubbles:true}))},YF);await p.waitForTimeout(300);
const Y=await p.evaluate(()=>{const s=$('.yr-sh');return{vs:s.querySelector('.yr-vs')?.textContent||'',g:s.querySelector('.yr-g')?.textContent||'',bar:s.querySelector('.yr-g [role=progressbar]')?.getAttribute('aria-valuenow'),x:s.querySelector('.yr-x')?.textContent||'',les:[...s.querySelectorAll('.yr-les li')].map(l=>l.textContent),inj:!!s.querySelector('.yr-les img')}});
ok(/↑/.test(Y.vs)&&Y.vs.includes(String(YF-1)),tag+'compared with the year before '+Y.vs);
ok(Y.bar==='50'&&/50/.test(Y.g),tag+'fee goal bar '+Y.g);
ok(/2/.test(Y.x)&&Y.x.includes('Healthcare')&&Y.x.includes('Logistics'),tag+'offers and sectors in the sheet '+Y.x);
ok(Y.les.length===3&&Y.les[0].includes('Project Lynx')&&Y.les[0].includes('Start the buyer list sooner')&&!Y.les.some(l=>l.includes('Old lesson'))&&!Y.inj,tag+'lessons listed, escaped, last year\'s left out');
ok(!(await axe(p,'.sheet')).length,tag+'axe year sheet '+(await axe(p,'.sheet')).join());
ok(await noOverflow(p),tag+'no overflow');
// switching to last year: no comparison (nothing in the year before), Retail sector, old lesson
const L=await p.evaluate(YF=>{$('#yr-b').innerHTML=yrBody(YF-1);const r=$('.yr-sh');return{vs:!!r.querySelector('.yr-vs'),x:r.querySelector('.yr-x')?.textContent||'',les:[...r.querySelectorAll('.yr-les li')].map(l=>l.textContent)}},YF);
ok(!L.vs&&L.x.includes('Retail')&&L.les.length===1&&L.les[0].includes('Old lesson'),tag+'last year: its own sectors and lessons, no comparison '+JSON.stringify(L));
// PDF + AI
const R=await p.evaluate(async YF=>{const s=$('#yr-y');s.value=String(YF);s.dispatchEvent(new Event('change',{bubbles:true}));let h='',q='';const pr=printHtml,w=window.ai;printHtml=x=>{h=x};window.ai=async x=>{q=x;return 'A **good** year.'};
  await A['year-go']();printHtml=pr;window.ai=w;return{h,q,done:S.cfg.yrPdf&&S.cfg.yrPdf[YF],btn:yrBtn(),due:yrDue()}},YF);
ok(/Fee goal 400,000|Fee goal .*50% collected/.test(R.q)&&R.q.includes('Offers received: 2 on 1 deals')&&R.q.includes('Healthcare')&&R.q.includes('Start the buyer list sooner')&&R.q.includes('Previous year: 1 deals won'),tag+'AI prompt gets the new facts');
ok(R.h.includes('A good year.')&&R.h.includes('Start the buyer list sooner')&&R.h.includes('Healthcare')&&/50/.test(R.h)&&R.h.includes('class="yr-les"')&&!R.h.includes('<img src=x'),tag+'PDF: summary, goal, sectors, lessons, escaped');
ok(/↑|↓|=/.test(R.h),tag+'PDF compares with the year before');
ok(!!R.done&&(R.due!==YF||R.btn.includes('ghost'))&&R.due!==YF,tag+'once the PDF is made, Today no longer highlights it');
// no goal, no fees: nothing new shown, no error
const E=await p.evaluate(()=>{delete S.cfg.feeGoal;S.deals.length=0;closeSheet();A.year();const s=$('.yr-sh');return{g:!!s.querySelector('.yr-g'),x:!!s.querySelector('.yr-x'),l:!!s.querySelector('.yr-les'),vs:!!s.querySelector('.yr-vs'),h:yrHtml(new Date().getFullYear()-1)}});
ok(!E.g&&!E.x&&!E.l&&!E.vs&&!E.h.includes('class="yr-les"'),tag+'empty year: nothing extra '+JSON.stringify({g:E.g,x:E.x,l:E.l,vs:E.vs,h:E.h.includes('class="yr-les"')}));
ok(!(await p.evaluate(()=>window.__x)),tag+'no injection');
await p.evaluate(()=>closeSheet());
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
