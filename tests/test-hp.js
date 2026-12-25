// hp: deal change log — loading writes nothing; stage, value, closing date, exclusivity, fees, parties added /
// removed / status are logged on save with before → after; filters, CSV, merge keeps both sides, axe, overflow, AR
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;
ok(await p.evaluate(()=>S.deals.every(d=>!jlOf(d).length)),tag+'loading writes nothing');
const d0=await p.evaluate(()=>{const d=S.deals.find(x=>!['won','lost'].includes(x.stage));save();return{id:String(d.id),n:jlOf(d).length}});
ok(d0.n===0,tag+'save without change writes nothing');
const L=await p.evaluate(id=>{const d=S.deals.find(x=>String(x.id)===id),pp=S.clients.filter(c=>String(c.id)!==String(d.contactId)).slice(0,2);
  setStage(d,d.stage==='negotiation'?'proposal':'negotiation');d.value=12345678;d.closeDate=agAdd(todayISO(),61);save();
  d.ivs=[{id:pp[0].id,st:'contacted',at:new Date().toISOString()}];save();ivSet(d,pp[0].id,'nda');d.excl={id:pp[0].id,until:agAdd(todayISO(),30)};d.fee={...(feeOf(d)||{}),pct:2.5};save();
  d.ivs=[];save();return jlOf(d).map(x=>x.k).join()},d0.id);
ok(L.split(',').sort().join()==='close,excl,fee,party+,party-,stage,status,value'.split(',').sort().join(),tag+'all kinds logged '+L);
await p.evaluate(id=>A['deal-edit']({dataset:{id}}),d0.id);await p.waitForTimeout(250);
ok(await p.evaluate(()=>!!$('.sheet [data-a=jl-open]')&&$('.sheet [data-a=jl-open]').textContent.includes('8')),tag+'button with count');
await p.evaluate(id=>A['jl-open']({dataset:{id}}),d0.id);await p.waitForTimeout(250);
const U=await p.evaluate(()=>({n:document.querySelectorAll('.jl-sh .jl-l li').length,first:$('.jl-sh .jl-l li b').textContent===t('Party removed'),st:[...document.querySelectorAll('.jl-sh .jl-l li span')].map(x=>x.textContent).find(x=>(x.includes('→')||x.includes('←'))&&x.includes(stageName(S.deals.find(d=>String(d.id)===String($('.jl-sh [data-a=jl-g]').dataset.id)).stage)))}));
ok(U.n===8&&U.first&&!!U.st,tag+'newest first, before → after '+JSON.stringify(U));
let ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe '+ax.join());ok(await noOverflow(p),tag+'no overflow');
ok(await p.evaluate(id=>{A['jl-g']({dataset:{id,k:'parties'}});const a=document.querySelectorAll('.jl-sh .jl-l li').length;A['jl-g']({dataset:{id,k:'value'}});const b=document.querySelectorAll('.jl-sh .jl-l li').length;A['jl-g']({dataset:{id,k:'stage'}});return a===4&&b===2&&document.querySelectorAll('.jl-sh .jl-l li').length===1},d0.id),tag+'filters');
const csv=await p.evaluate(id=>{let o='';const dl=window.download;window.download=(n,c)=>{o=c};A['jl-csv']({dataset:{id}});window.download=dl;return o.includes(t('What changed'))?o:''},d0.id);
ok(csv.split('\n').length===9,tag+'CSV');
ok(await p.evaluate(id=>{const d=S.deals.find(x=>String(x.id)===id),a=JSON.parse(JSON.stringify(d)),b=JSON.parse(JSON.stringify(d));b.jl=[...b.jl,{at:new Date(Date.now()+1e3).toISOString(),k:'title',a:'x',b:'y'}];mergeDeals(a,b);return a.jl.length===9},d0.id),tag+'merge keeps both sides');
ok(await p.evaluate(()=>{const d={id:'Z',title:'t',jl:'bad'};return!('jl' in dealSane(d))}),tag+'sanitizer');
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
