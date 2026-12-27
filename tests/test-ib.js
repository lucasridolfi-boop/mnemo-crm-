// ib: process review — button on won/lost deals only, facts (length, planned vs actual, slips from the change log,
// funnel with max status reached, offers range, most serious parties, why), three notes saved / cleared, copy, the lesson
// shown in the Comparables of a similar open mandate, sanitizer and merge, axe, overflow, 0 JS errors
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;
await p.context().grantPermissions(['clipboard-read','clipboard-write']).catch(()=>{});
await p.evaluate(()=>{S.deals.length=0;S.clients.length=0;
  for(const [id,n] of [['p1','Alia'],['p2','Badr'],['p3','Cyrus'],['p4','Dana']])S.clients.push({id,firstname:n,name:'Party',ints:[],tasks:[]});
  const H=st=>[{st:'contacted',at:'2026-03-01T00:00:00Z'},{st,at:'2026-05-01T00:00:00Z'}];
  S.deals.push({id:'W1',title:'Won Sale',mandate:'sell',stage:'won',sector:'Healthcare',value:3e7,cur:'USD',closeDate:'2026-09-15',stageAt:'2026-10-01T00:00:00Z',createdAt:'2026-02-01T00:00:00Z',
    hist:[{s:'lead',at:'2026-02-01T00:00:00Z'},{s:'won',at:'2026-10-01T00:00:00Z'}],jl:[{at:'2026-05-01',k:'close',a:'2026-07-31',b:'2026-08-31'},{at:'2026-08-01',k:'close',a:'2026-08-31',b:'2026-09-15'}],
    why:{s:'won',k:'price',note:'Best price'},
    ivs:[{id:'p1',st:'offer',amt:28e6,hist:H('offer')},{id:'p2',st:'declined',amt:31e6,hist:[...H('dataroom'),{st:'offer',at:'2026-06-01T00:00:00Z'},{st:'declined',at:'2026-07-01T00:00:00Z'}]},{id:'p3',st:'dataroom',hist:H('dataroom')},{id:'p4',st:'contacted',hist:H('contacted')}]},
    {id:'O1',title:'Open Sale',mandate:'sell',stage:'proposal',sector:'Healthcare',value:3e7,cur:'USD',hist:[]});save();render(true)});
const F=await p.evaluate(()=>{const f=blFacts(S.deals[0]);return{days:f.days,plan:f.plan,late:f.late,slips:f.slips,n:f.n,nda:f.nda,dr:f.dr,off:f.off,am:f.am.join(),top:f.top.map(x=>x.id).join()}});
ok(F.days===242&&F.plan==='2026-07-31'&&F.late===62&&F.slips===2,tag+'length, planned vs actual, slips '+JSON.stringify(F));
ok(F.n===4&&F.nda===3&&F.dr===3&&F.off===2&&F.am==='28000000,31000000'&&F.top==='p2,p1,p3',tag+'funnel with highest status reached, offers, most serious');
await p.evaluate(()=>A['deal-edit']({dataset:{id:'O1'}}));await p.waitForTimeout(200);
ok(await p.evaluate(()=>!$('.sheet [data-a=bl-open]')),tag+'no review button on an open deal');
await p.evaluate(()=>A['deal-edit']({dataset:{id:'W1'}}));await p.waitForTimeout(200);
ok(await p.evaluate(()=>$('.sheet [data-a=bl-open]')?.textContent.includes(t('Write the process review'))),tag+'won deal: write the review');
await p.evaluate(()=>$('.sheet [data-a=bl-open]').click());await p.waitForTimeout(250);
const U=await p.evaluate(()=>({li:document.querySelectorAll('.bl-sh .bl-f li').length,txt:$('.bl-sh').textContent}));
ok(U.li===8&&U.txt.includes(await p.evaluate(()=>t('Closing date pushed back {n} times',{n:2}))),tag+'facts shown '+U.li);
let ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe '+ax.join());ok(await noOverflow(p),tag+'no overflow');
await p.evaluate(()=>{$('#bl-g').value='Tight buyer list';$('#bl-n').value='Open the data room earlier';A['bl-save']({dataset:{id:'W1'}})});await p.waitForTimeout(200);
ok(await p.evaluate(()=>S.deals[0].bl?.good==='Tight buyer list'&&!!S.deals[0].bl.at&&$('.sheet [data-a=bl-open]')?.textContent.includes(t('Process review'))),tag+'saved, button updated');
// lesson in comparables of the open mandate
await p.evaluate(()=>A['deal-edit']({dataset:{id:'O1'}}));await p.waitForTimeout(200);
ok(await p.evaluate(()=>$('#cp-O1 .cp-l')?.textContent.includes('Open the data room earlier')),tag+'lesson in the Comparables of a similar mandate');
// copy
await p.evaluate(()=>A['bl-open']({dataset:{id:'W1'}}));await p.waitForTimeout(150);
ok(await p.evaluate(async()=>{let got='';const w=navigator.clipboard.writeText;navigator.clipboard.writeText=async x=>{got=x};await A['bl-copy']({dataset:{id:'W1'}});navigator.clipboard.writeText=w;return got.includes('Won Sale')&&got.includes('Tight buyer list')&&got.split('\n').length>=9}),tag+'copy as text');
ok(await p.evaluate(()=>{$('#bl-g').value='';$('#bl-n').value='';A['bl-save']({dataset:{id:'W1'}});return!('bl' in S.deals[0])}),tag+'empty notes clear the review');
ok(await p.evaluate(()=>{const a=dealSane({id:'z',title:'x',bl:'bad'});const k={id:'1',title:'a',hist:[]},dr={id:'1',title:'a',hist:[],bl:{good:'x'}};mergeDeals(k,dr);return!('bl' in a)&&k.bl?.good==='x'}),tag+'sanitizer and merge');
await p.evaluate(()=>closeSheet());
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
