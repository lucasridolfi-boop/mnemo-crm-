// gw: profitability per mandate — time entries (hours required 0.25–24, note), net = paid invoices (rebilled expenses
// excluded) − fee shares paid − expenses I keep, effective hourly rate, remove with undo, ranking in "Fees by mandate"
// (best rate first, my currency), line in My year and its PDF (year-dated only), axe, overflow
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
const seed=()=>{S.deals.length=0;S.clients.length=0;const td=todayISO(),y=new Date().getFullYear();
  S.clients.push({id:'k1',firstname:'Karim',name:'Client',ints:[]});
  S.deals.push({id:'P1',title:'Project Oasis',mandate:'sell',stage:'won',stageAt:new Date().toISOString(),value:2e7,cur:'USD',contactId:'k1',hist:[],
    fee:{kind:'pct',pct:2,inv:[{id:'v1',amt:4e5,date:td,paid:true,paidAt:td},{id:'v2',k:'exp',amt:5e3,date:td,paid:true,paidAt:td},{id:'v3',amt:1e5,date:td}],
      sh:[{id:'h1',name:'Intro',pct:10,paid:4e4,paidAt:td}],exp:[{id:'e1',label:'Dinner',amt:1e4,date:td,re:false},{id:'e2',label:'Flight',amt:5e3,date:td,inv:'v2'}],
      hrs:[{id:'t0',h:50,date:(y-1)+'-06-01'}]}});
  S.deals.push({id:'P2',title:'Small one',mandate:'sell',stage:'negotiation',value:1e6,cur:'USD',contactId:'k1',hist:[],fee:{kind:'pct',pct:2,inv:[{id:'w',amt:1e4,date:td,paid:true,paidAt:td}],hrs:[{id:'t1',h:100,date:td}]}});
  save();render(true)};
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;await p.evaluate(seed);
await p.evaluate(()=>A['deal-edit']({dataset:{id:'P1'}}));await p.waitForTimeout(300);
ok(await p.evaluate(()=>!!$('#fee-P1 .pf-add')&&document.querySelectorAll('#fee-P1 [data-a=pf-del]').length===1),tag+'time section with the earlier entry');
await p.fill('#pf-h-P1','30');await p.click('#fee-P1 [data-a=pf-add]');await p.waitForTimeout(200);
ok(await p.evaluate(()=>pfHrs(S.deals[0]).length===1&&document.activeElement?.id==='pf-h-P1'),tag+'more than 24 h refused');
await p.fill('#pf-h-P1','6.5');await p.fill('#pf-n-P1','Buyer calls');await p.click('#fee-P1 [data-a=pf-add]');await p.waitForTimeout(300);
await p.fill('#pf-h-P1','3.5');await p.click('#fee-P1 [data-a=pf-add]');await p.waitForTimeout(300);
const A1=await p.evaluate(()=>{const d=S.deals[0],o=pfOf(d),l=pfHrs(d);return{h:o.h,got:o.got,sh:o.sh,cost:o.cost,net:o.net,rate:o.rate,note:l[1].note,sum:$('#fee-P1 .fee-sum:not(.xp)')?.textContent||'',rows:document.querySelectorAll('#fee-P1 [data-a=pf-del]').length,focus:document.activeElement?.id}});
ok(A1.h===60&&A1.got===4e5&&A1.sh===4e4&&A1.cost===1e4&&A1.net===35e4&&Math.round(A1.rate)===5833&&A1.note==='Buyer calls'&&A1.rows===3&&A1.focus==='pf-h-P1',tag+'net and rate '+JSON.stringify(A1).slice(0,200));
ok(await p.evaluate(()=>[...document.querySelectorAll('#fee-P1 .fee-sum')].some(e=>e.textContent.includes(t('{x} per hour',{x:money(35e4/60,'USD')})))),tag+'rate shown in the fees block');
let ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe '+ax.join());ok(await noOverflow(p),tag+'no overflow');
// remove + undo
await p.evaluate(()=>{const x=pfHrs(S.deals[0])[2];A['pf-del']({dataset:{id:'P1',x:x.id}})});await p.waitForTimeout(200);
ok(await p.evaluate(()=>pfOf(S.deals[0]).h===56.5),tag+'remove');
await p.evaluate(()=>$('#toast button')?.click());await p.waitForTimeout(200);
ok(await p.evaluate(()=>pfOf(S.deals[0]).h===60),tag+'undo');
// ranking
await p.evaluate(()=>{closeSheet();A['fe-open']()});await p.waitForTimeout(300);
const R=await p.evaluate(()=>[...document.querySelectorAll('.fe-sh .fe-r')].slice(-2).map(e=>e.dataset.id));
ok(R.join()==='P1,P2',tag+'ranking: best rate first '+R.join());
ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe ranking '+ax.join());ok(await noOverflow(p),tag+'no overflow ranking');
// my year: only this year's hours (10 + 100), net this year
const Y=await p.evaluate(()=>{closeSheet();const y=new Date().getFullYear(),o=pfYear(y);A.year();$('#yr-y').value=String(y);$('#yr-b').innerHTML=yrBody(y);const ui=$('#yr-b').textContent.includes(pfYearTxt(y));const h=yrHtml(y).includes(esc(pfYearTxt(y)));closeSheet();return{h:o.h,n:o.n,ui,pdf:h}});
ok(Y.h===110&&Y.n===36e4&&Y.ui&&Y.pdf,tag+'My year line and PDF '+JSON.stringify(Y));
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
