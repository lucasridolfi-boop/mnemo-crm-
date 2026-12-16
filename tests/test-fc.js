// fc: pace benchmarks — medians of each phase over the other deals, the deal's own phases, current phase running slow
// → tracker block + "Deals to watch"; skipped steps, outliers, deal excluded from its own median, cache refreshed on save
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;
await p.evaluate(()=>{const D=n=>agAdd(todayISO(),n),T=n=>D(n)+'T10:00:00Z';S.clients.push({id:'g1',firstname:'Sami',name:'R',ints:[]},{id:'g2',firstname:'Lea',name:'M',ints:[]});
  S.deals.forEach(d=>{d.ivs=[];d.stage=d.stage==='won'?'lost':d.stage});// clean slate from the demo
  // past deals: launch→NDA 10/20/30, NDA→DR 10/12/14, DR→offer 30/30/40, offer→close 60/90/(open)
  const past=(id,s,go,nda,dr,of,cl)=>S.deals.push({id,title:'Past '+id,stage:s,value:1,cur:'USD',createdAt:T(go),stageAt:cl!=null?T(cl):T(go),hist:[],raise:{target:1},
    ivs:[{id:'g1',st:'offer',at:T(of),hist:[{st:'nda',at:T(nda)},{st:'dataroom',at:T(dr)},{st:'offer',at:T(of)}]}]});
  past('p1','won',-300,-290,-280,-250,-190);past('p2','won',-400,-380,-368,-338,-248);past('p3','lost',-200,-170,-156,-116,null);
  // current: NDA 40 days ago, still no data room
  S.deals.push({id:'gc',title:'Current sale',stage:'qualified',value:1,cur:'USD',createdAt:T(-55),stageAt:T(-55),hist:[],raise:{target:1},tzSent:{g1:D(-50)},
    ivs:[{id:'g1',st:'nda',at:T(-40),hist:[{st:'nda',at:T(-40)}]},{id:'g2',st:'nda',at:T(-35),hist:[{st:'nda',at:T(-35)}]}]});
  // skipped step: offer straight after NDA, and an outlier > 2 years ignored
  S.deals.push({id:'gs',title:'Skip',stage:'lost',value:1,cur:'USD',createdAt:T(-100),stageAt:T(-100),hist:[],ivs:[{id:'g1',st:'offer',at:T(-60),hist:[{st:'nda',at:T(-90)},{st:'offer',at:T(-60)}]}]});
  S.deals.push({id:'go',title:'Old',stage:'lost',value:1,cur:'USD',createdAt:'2020-01-01T00:00:00Z',stageAt:'2020-01-01T00:00:00Z',hist:[],ivs:[{id:'g1',st:'nda',at:T(-5),hist:[{st:'nda',at:T(-5)}]}]});
  save();render(true)});
const r=await p.evaluate(()=>{const d=S.deals.find(x=>x.id==='gc');return{m:bmOf(d),now:bmNow(d),rows:bmRows(d).map(o=>o.a+':'+o.v+'/'+o.med+'/'+o.k),go:bmBench().ph.go.map(o=>o.n).sort((a,b)=>a-b)}});
ok(r.m.go===await p.evaluate(()=>agAdd(todayISO(),-55))&&r.m.nda===await p.evaluate(()=>agAdd(todayISO(),-40)),tag+'launch = earliest of mandate start and teasers; first NDA');
ok(r.now&&r.now.a==='nda'&&r.now.n===40&&r.now.med===12&&r.now.k===3&&r.now.slow,tag+'current phase NDA → data room: 40 d vs usual 12 (3 deals) → slow');
ok(r.rows[0]==='go:15/20/3'||r.rows[0].startsWith('go:15/'),tag+'own launch→NDA 15 d next to median ('+r.rows[0]+')');
ok(await p.evaluate(()=>{const d=S.deals.find(x=>x.id==='gc');return bmMedFor(d,'go').n===bmBench().ph.go.length-1&&bmBench().ph.go.some(o=>o.id==='gc')}),tag+'own deal excluded from its own median');
ok(r.go.every(n=>n<=730),tag+'outliers over 2 years ignored ('+r.go.join()+')');
const sk=await p.evaluate(()=>bmBench().ph.nda.filter(o=>o.id==='gs').length);ok(sk===0,tag+'skipped step: no fake NDA → data room duration');
// tracker block + Deals to watch
await p.evaluate(()=>A['deal-edit']({dataset:{id:'gc'}}));await p.waitForTimeout(300);
const bl=await p.evaluate(()=>({rows:document.querySelectorAll('#rz-gc .bm-r').length,slow:document.querySelectorAll('#rz-gc .bm-r.slow').length,txt:$('#rz-gc .bm-b')?.textContent||''}));
ok(bl.rows===4&&bl.slow===1,tag+'tracker: 4 phases, 1 slow ('+bl.rows+'/'+bl.slow+')');
ok(/40/.test(bl.txt)&&/12/.test(bl.txt),tag+'tracker shows 40 d vs 12');
let ax=await axe(p,'#rz-gc');ok(!ax.length,tag+'axe tracker '+ax.join());
ok(await noOverflow(p),tag+'no horizontal overflow');
await p.evaluate(()=>{closeSheet();go('today')});await p.waitForTimeout(300);
const w=await p.evaluate(()=>dealsToWatch().find(o=>o.d.id==='gc')?.why.map(x=>x[0]).join('|')||'');ok(/40/.test(w)&&/12/.test(w),tag+'Deals to watch: '+w);
ok(await p.evaluate(()=>/40/.test([...document.querySelectorAll('.section')].map(s=>s.textContent).join())),tag+'shown on Today');
// cache refreshed on save: data room reached → not slow any more
await p.evaluate(()=>{const d=S.deals.find(x=>x.id==='gc');ivSet(d,'g1','dataroom');save()});
ok(await p.evaluate(()=>{const n=bmNow(S.deals.find(x=>x.id==='gc'));return n.a==='dr'&&!n.slow}),tag+'after save: new phase, not slow');
// nothing to compare → no block; corrupt data
const e=await p.evaluate(()=>{S.deals=S.deals.filter(d=>d.id==='gc');save();return bmBlock(S.deals[0])});ok(e==='',tag+'no other deal → no block');
const z=await p.evaluate(()=>{try{return JSON.stringify(bmOf({ivs:[null,{id:1,hist:'x'},{id:2,hist:[null,{st:'nda',at:'bad'}]}],tzSent:[5],createdAt:'nope'}))}catch(e){return e.message}});ok(/"go":""/.test(z),tag+'corrupt data → empty milestones '+z);
errs=errs.concat(p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
