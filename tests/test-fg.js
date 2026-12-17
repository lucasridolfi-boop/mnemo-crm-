// fg: company history as a buyer / investor — rows per process, reach, offer, decline reason, advisers, response time,
// KPIs, won-it chip, show all, open the tracker, company with no history, corrupt data, XSS
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
const seed=()=>{const h=(...a)=>a.map(([st,at])=>({st,at}));
  S.clients.push({id:'g1',firstname:'Karim',name:'Saab',company:'Gulf Capital',ints:[]},{id:'g2',firstname:'Leila',name:'Haddad',company:'Gulf Capital LLC',ints:[]},{id:'a1',firstname:'Dana',name:'Hill',company:'Al Tamimi',ints:[]},{id:'o1',firstname:'Omar',name:'Nasser',company:'Quiet House',ints:[]});
  S.deals.push({id:'gA',title:'Project Falcon',stage:'won',value:1,cur:'USD',hist:[],raise:{target:1},excl:{id:'g1',from:'2026-02-01',until:'2026-03-01'},
    ivs:[{id:'g1',st:'offer',amt:50000000,at:'2026-01-25T10:00:00Z',adv:[{id:'a1',k:'law'}],hist:h(['contacted','2026-01-10T10:00:00Z'],['nda','2026-01-13T10:00:00Z'],['dataroom','2026-01-15T10:00:00Z'],['offer','2026-01-25T10:00:00Z'])}]});
  S.deals.push({id:'gB',title:'Project Dune',stage:'lost',value:1,cur:'USD',hist:[],raise:{target:1},
    ivs:[{id:'g2',st:'declined',at:'2026-02-06T10:00:00Z',dr:{k:'price'},adv:[{id:'a1',k:'law'}],hist:h(['contacted','2026-02-01T10:00:00Z'],['declined','2026-02-06T10:00:00Z'])}]});
  S.deals.push({id:'gC',title:'Project Reef',stage:'qualified',value:1,cur:'USD',hist:[],raise:{target:1},
    ivs:[{id:'g1',st:'nda',at:'2026-03-08T10:00:00Z',hist:h(['contacted','2026-03-01T10:00:00Z'],['ndasent','2026-03-02T10:00:00Z'],['nda','2026-03-08T10:00:00Z'])},{id:'g2',st:'contacted',at:'2026-03-01T10:00:00Z'}]});
  S.deals.push({id:'gX',title:'Corrupt',stage:'lead',value:1,hist:[],excl:'x',ivs:[{id:'g1',st:'weird',hist:'x',adv:'x'},null,{id:'gone',st:'offer'}]});
  save();render(true)};
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;
await p.evaluate(seed);
await p.evaluate(()=>A.company({dataset:{k:'Gulf Capital'}}));await p.waitForTimeout(300);
const r=await p.evaluate(()=>({rows:[...document.querySelectorAll('#co-hist .hy-r')].map(e=>({id:e.dataset.id,t:e.textContent,chip:e.querySelector('.chip').textContent})),k:[...document.querySelectorAll('#co-hist .hy-k b')].map(e=>e.textContent),txt:$('#co-hist').textContent}));
ok(r.rows.length===4,tag+'one row per process, both people counted under the company '+r.rows.length);
ok(r.rows.map(x=>x.id).join()==='gC,gB,gA,gX',tag+'newest first, undated last '+r.rows.map(x=>x.id).join());
ok(r.k.join()==='4,1,1',tag+'KPIs processes / data room / offers '+r.k.join());
const T=await p.evaluate(()=>({won:t('Won it'),dec:t('Declined')+' · '+drName('price'),nda:t('NDA signed'),avd:fn(person('a1')),resp:t('Usually answers a first approach in {n} days',{n:5}),dc:t('Declined 1 process'),off:t('offered {x}',{x:money(50000000,'USD')}),r3:t('answered in {n} days',{n:3}),gone:t('Contacted')}));
ok(r.rows[2].chip===T.won,tag+'won it on the deal it won with exclusivity');
ok(r.rows[1].chip===T.dec,tag+'declined with the reason');
ok(r.rows[0].chip===T.nda,tag+'open process shows the furthest step');
ok(r.rows[2].t.includes(T.off)&&r.rows[2].t.includes(T.r3),tag+'offer amount and response time on the row');
ok(/Karim/.test(r.rows[0].t)&&/Leila/.test(r.rows[0].t),tag+'who from the company sat in the process');
ok(r.rows[3].chip===T.gone,tag+'corrupt row tolerated');
ok(r.txt.includes(T.resp),tag+'median first-response time (3, 5, 7 → 5)');
ok(r.txt.includes(T.dc)&&r.txt.includes(T.dec.split(' · ')[1]),tag+'declines with reasons');
ok(r.txt.includes(T.avd)&&r.txt.includes(await p.evaluate(()=>t('{n} processes',{n:2}))),tag+'usual adviser with count');
let ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe '+ax.join());
ok(await noOverflow(p),tag+'no horizontal overflow');
await p.click('#co-hist .hy-r[data-id=gC]');await p.waitForTimeout(300);
ok(await p.evaluate(()=>!!$('#rz-gC')),tag+'row opens the tracker');
// show all
await p.evaluate(()=>{for(let i=0;i<9;i++)S.deals.push({id:'gm'+i,title:'More '+i,stage:'lost',value:1,hist:[],ivs:[{id:'g2',st:'contacted',at:'2025-0'+(i+1)+'-01T10:00:00Z'}]});save();closeSheet();A.company({dataset:{k:'Gulf Capital'}})});await p.waitForTimeout(300);
ok(await p.evaluate(()=>document.querySelectorAll('#co-hist .hy-r').length===8&&!!$('#co-hist [data-a=hy-all]')),tag+'8 rows then Show all');
await p.click('#co-hist [data-a=hy-all]');await p.waitForTimeout(200);
ok(await p.evaluate(()=>document.querySelectorAll('#co-hist .hy-r').length===13&&document.querySelectorAll('.sheet h5').length===[...document.querySelectorAll('.sheet h5')].filter((e,i,a)=>a.findIndex(y=>y.textContent===e.textContent)===i).length),tag+'all rows, heading not duplicated');
await p.click('#co-hist [data-a=hy-all]');await p.waitForTimeout(200);
ok(await p.evaluate(()=>document.querySelectorAll('#co-hist .hy-r').length===8),tag+'show less');
// company without any process
await p.evaluate(()=>{closeSheet();A.company({dataset:{k:'Quiet House'}})});await p.waitForTimeout(200);
ok(await p.evaluate(()=>!$('#co-hist')),tag+'no block without history');
// XSS
await p.evaluate(()=>{closeSheet();S.deals.push({id:'gZ',title:'<img src=x onerror=window.__x=1>',stage:'lead',value:1,hist:[],ivs:[{id:'g1',st:'contacted',at:'2027-01-01T10:00:00Z',adv:[{id:'a1',k:'<b>'}]}]});save();A.company({dataset:{k:'Gulf Capital'}})});await p.waitForTimeout(300);
ok(await p.evaluate(()=>!window.__x&&!document.querySelector('#co-hist img')),tag+'titles escaped');
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
