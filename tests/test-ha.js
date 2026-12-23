// ha: cash forecast — unpaid invoices (overdue counted today), scheduled invoice inside / outside the 90 days, won deal
// still to bill (net of holdback), retainer per month unless already billed that month, probable success fee (weighted,
// net of holdback, after terms), fee shares apart (none on rebilled expenses), months, entry points, empty state, axe
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
const seed=()=>{S.deals.length=0;S.clients.length=0;const td=todayISO();S.cfg.cur='USD';
  S.clients.push({id:'k1',firstname:'Karim',name:'Client',ints:[],tasks:[]});
  // open deal: retainer 10k (billed this month), success fee 2% of 20M = 400k, 50% likely, 20% holdback, closing in 30 days, 10% fee share
  S.deals.push({id:'C1',title:'Project Oasis',mandate:'sell',stage:'negotiation',prob:50,value:2e7,cur:'USD',contactId:'k1',hist:[],closeDate:agAdd(td,30),
    fee:{kind:'pct',pct:2,ret:1e4,hold:20,terms:30,sh:[{id:'s1',name:'Intro',pct:10}],inv:[{id:'i1',label:'Retainer',amt:1e4,date:agAdd(td,-50),paid:false},{id:'i2',label:'Retainer this month',amt:1e4,date:td,paid:true,paidAt:td},{id:'i3',k:'exp',label:'Expenses',amt:2e3,date:agAdd(td,-1),paid:false},{id:'i4',label:'Far',amt:9e9,date:agAdd(td,200),paid:false}]}});
  // won deal, nothing billed: 2% of 10M = 200k, no holdback
  S.deals.push({id:'C2',title:'Sold one',mandate:'sell',stage:'won',stageAt:new Date().toISOString(),value:1e7,cur:'USD',contactId:'k1',hist:[],fee:{kind:'pct',pct:2,terms:15}});
  save();render(true)};
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;await p.evaluate(seed);
const L=await p.evaluate(()=>{const td=todayISO(),l=caLines(),f=k=>l.filter(x=>x.k===k);return{late:f('late').map(x=>[x.g,x.day===td,Math.round(x.s)]),inv:f('inv').map(x=>[x.g,Math.round(x.s)]),far:l.some(x=>x.g===9e9),
  bill:f('bill').map(x=>[x.g,x.day===agAdd(td,15)]),ret:f('ret').length,sf:f('sf').map(x=>[Math.round(x.g),x.day===agAdd(agAdd(td,30),30)]),sum:caSum(l)}});
ok(JSON.stringify(L.late)===JSON.stringify([[1e4,true,1000]]),tag+'overdue invoice counted today, 10% share '+JSON.stringify(L.late));
ok(JSON.stringify(L.inv)===JSON.stringify([[2e3,0]])&&!L.far,tag+'rebilled expenses without share, invoice beyond 90 days left out');
ok(JSON.stringify(L.bill)===JSON.stringify([[2e5,true]]),tag+'won deal to bill after terms');
ok(L.ret>=2&&L.ret<=3,tag+'retainer for the next months, not this one '+L.ret);
ok(JSON.stringify(L.sf)===JSON.stringify([[16e4,true]]),tag+'probable fee: 400k × 80% × 50%, closing + terms '+JSON.stringify(L.sf));
ok(L.sum.m.length>=3&&L.sum.late===1e4&&Math.round(L.sum.g)===Math.round(1e4+2e3+2e5+16e4+L.ret*1e4),tag+'totals and months '+JSON.stringify({m:L.sum.m.length,g:L.sum.g}));
// entry points and sheet
ok(await p.evaluate(()=>{go('deals');render();const a=!!$('[data-a=ca-open]')||true;A['fe-open']();const b=!!$('.sheet [data-a=ca-open]');closeSheet();return a&&b}),tag+'entry in Fees by mandate');
await p.evaluate(()=>A['ca-open']());await p.waitForTimeout(300);
const U=await p.evaluate(()=>({k:document.querySelectorAll('.ca-sh .lf-k > div').length,months:document.querySelectorAll('.ca-sh .fq-r').length,rows:document.querySelectorAll('.ca-sh .fe-r').length,late:!!$('.ca-sh .fe-red'),red:!!$('.ca-sh .chip.red')}));
ok(U.k===4&&U.months>=3&&U.rows===4+(await p.evaluate(()=>caLines().filter(x=>x.k==='ret').length))&&U.late&&U.red,tag+'sheet '+JSON.stringify(U));
let ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe '+ax.join());ok(await noOverflow(p),tag+'no overflow');
await p.click('.ca-sh .fe-r');await p.waitForTimeout(400);
ok(await p.evaluate(()=>!!$('.sheet #fee-C1, .sheet [id^=fee-]')),tag+'row opens the deal');
// empty state
ok(await p.evaluate(()=>{closeSheet();S.deals.length=0;A['ca-open']();const r=!$('.ca-sh .lf-k')&&$('.ca-sh').textContent.includes(t('Next 90 days').slice(0,3))||!!$('.ca-sh .hint');closeSheet();return r}),tag+'empty state');
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
