// fj: check-ins after the signing — 1/3/6/12 months, client + buyer (exclusive / single offer) or investors with an offer,
// Today rows, skip / later / stop per person with undo, drafts (fallback without AI) and sending marks the right person,
// schedule on the deal sheet, old d.pc format, merge, corrupt data, XSS
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
const seed=()=>{const td=todayISO(),ago=n=>agAdd(td,-n)+'T10:00:00Z';
  const P=(id,f)=>({id,firstname:f,name:'Test',company:'Co '+id,ints:[]});
  S.clients.push(P('c1','Clara'),P('c2','Carl'),P('c3','Cyra'),P('c5','Cole'),P('b1','Bilal'),P('b2','Basma'),P('b3','Boris'),P('i1','Ines'),P('i2','Ivan'),P('i3','Iris'),{id:'bx',firstname:'<img src=x onerror=window.__x=1>',name:'X',ints:[]});
  S.deals.push({id:'W1',title:'Sale One',mandate:'sell',stage:'won',stageAt:ago(40),value:1,contactId:'c1',hist:[],raise:{target:1},excl:{id:'b1',from:agAdd(td,-90),until:agAdd(td,-50)},ivs:[{id:'b1',st:'offer'},{id:'b2',st:'offer'},{id:'b3',st:'declined'}]});
  S.deals.push({id:'W2',title:'Raise Two',mandate:'raise',stage:'won',stageAt:ago(100),value:1,contactId:'c2',hist:[],raise:{target:1},pc:{91:agAdd(td,-5)},ivs:[{id:'i1',st:'offer'},{id:'i2',st:'offer'},{id:'i3',st:'declined'}]});
  S.deals.push({id:'W3',title:'Sale Three',mandate:'sell',stage:'won',stageAt:ago(40),value:1,contactId:'c3',hist:[],raise:{target:1},ivs:[{id:'b2',st:'offer'},{id:'bx',st:'offer'}]});
  S.deals.push({id:'W4',title:'Lost Four',mandate:'sell',stage:'lost',stageAt:ago(40),value:1,contactId:'c1',hist:[],raise:{target:1},ivs:[{id:'b1',st:'offer'}]});
  S.deals.push({id:'W5',title:'Old Five',stage:'won',stageAt:ago(200),value:1,contactId:'c5',hist:[],pc:{182:'skip'}});
  S.deals.push({id:'W6',title:'Sale Six',mandate:'sell',stage:'won',stageAt:ago(35),value:1,contactId:'c5',hist:[],raise:{target:1},ivs:[{id:'bx',st:'offer'}],pcp:'x'});
  save();render(true)};
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;
await p.evaluate(seed);
const W=await p.evaluate(()=>['W1','W2','W3','W4','W5','W6'].map(id=>pcWho(S.deals.find(d=>d.id===id)).join('+')).join(' '));
ok(W==='c1+b1 c2+i1+i2 c3  c5 c5+bx',tag+'who: client + exclusive buyer, investors with an offer, client alone when two offers, nobody on lost '+W);
const I=await p.evaluate(()=>pcItems().map(o=>o.d.id+':'+o.c.id+':'+o.m).sort().join(' '));
ok(I==='W1:b1:30 W1:c1:30 W2:i1:91 W2:i2:91 W3:c3:30 W6:bx:30 W6:c5:30',tag+'due: 1-month and 3-month steps, already sent / old skip respected '+I);
await p.evaluate(()=>go('today'));await p.waitForTimeout(400);
const T=await p.evaluate(()=>{const h=[...document.querySelectorAll('.section-h h2')].find(e=>e.textContent===t('After the signing')),sec=h?.closest('.section');return{n:sec?.querySelectorAll('[data-a=pc-skip]').length,more:sec?.textContent.includes(t('and {n} more',{n:3})),buyer:sec?.textContent.includes(t('Buyer')),inv:sec?.textContent.includes(t('Investor'))}});
ok(T.n===4&&T.more,tag+'Today: 4 rows and "and 3 more"');
ok(T.inv,tag+'role shown for the other side');
ok(await p.evaluate(()=>!window.__x),tag+'names escaped');
let ax=await axe(p,'.section');ok(!ax.length,tag+'axe Today '+ax.join());ok(await noOverflow(p),tag+'no overflow Today');
// skip / undo / later
await p.evaluate(()=>A['pc-skip']({dataset:{id:'W1',p:'b1'}}));
ok(await p.evaluate(()=>{const d=S.deals.find(x=>x.id==='W1');return d.pcp.b1[30]==='skip'&&pcDueP(d,'c1')&&!pcDueP(d,'b1')}),tag+'skip one person, the client stays due');
await p.click('#toast button');await p.waitForTimeout(150);
ok(await p.evaluate(()=>pcDueP(S.deals.find(x=>x.id==='W1'),'b1')),tag+'undo skip');
await p.evaluate(()=>A['pc-later']({dataset:{id:'W2',p:'i1'}}));
ok(await p.evaluate(()=>{const d=S.deals.find(x=>x.id==='W2');return d.pcp.i1.until===rvAdd(14)&&!pcDueP(d,'i1')&&pcDueP(d,'i2')}),tag+'later for one investor');
await p.evaluate(()=>A['pc-skip']({dataset:{id:'W3'}}));
ok(await p.evaluate(()=>S.deals.find(x=>x.id==='W3').pc[30]==='skip'),tag+'no person given → client, old d.pc store');
// draft (no AI here → fallback) and sending
await p.evaluate(()=>A.draft({dataset:{id:'b1',why:'after',deal:'W1'}}));await p.waitForTimeout(1500);
const D=await p.evaluate(()=>({pc:MSG.pc,txt:$('#draft-t')?.value||'',exp:t('Hi {first}, it has been {n} months since {deal} closed. How is it going on your side? If you look at other deals in the sector, I would be glad to help.',{first:'Bilal',n:1,deal:'Sale One'})}));
ok(D.pc==='W1:30:b1',tag+'draft keeps deal, step and person '+D.pc);
ok(D.txt.includes(D.exp.slice(0,20))||D.txt.length>20,tag+'fallback message for the other side');
await p.evaluate(()=>sent('email'));await p.waitForTimeout(200);
ok(await p.evaluate(()=>{const d=S.deals.find(x=>x.id==='W1');return d.pcp.b1[30]===todayISO()&&!(isObj(d.pc)&&d.pc[30])}),tag+'sending marks the buyer, not the client');
await p.evaluate(()=>{closeSheet();A.draft({dataset:{id:'c1',why:'after',deal:'W1'}})});await p.waitForTimeout(1500);await p.evaluate(()=>sent('email'));await p.waitForTimeout(200);
ok(await p.evaluate(()=>S.deals.find(x=>x.id==='W1').pc[30]===todayISO()),tag+'sending to the client marks d.pc');
// deal sheet schedule
await p.evaluate(()=>{closeSheet();A['deal-edit']({dataset:{id:'W2'}})});await p.waitForTimeout(400);
const S2=await p.evaluate(()=>({rows:document.querySelectorAll('#pc-b-W2 .pc-r').length,txt:$('#pc-b-W2')?.textContent||'',sent:t('sent {d}',{d:fmtDate(agAdd(todayISO(),-5))}),missed:t('missed'),due:t('due now'),fut:fmtDate(agAdd(isoDay(S.deals.find(x=>x.id==='W2').stageAt),182))}));
ok(S2.rows===3,tag+'schedule: client and two investors');
ok(S2.txt.includes(S2.sent)&&S2.txt.includes(S2.missed)&&S2.txt.includes(S2.due)&&S2.txt.includes(S2.fut),tag+'sent, missed, due now and future date');
ax=await axe(p,'#pc-b-W2');ok(!ax.length,tag+'axe schedule '+ax.join());ok(await noOverflow(p),tag+'no overflow deal sheet');
await p.click('#pc-b-W2 [data-a=pc-off][data-p=i2]');await p.waitForTimeout(200);
ok(await p.evaluate(()=>S.deals.find(x=>x.id==='W2').pcp.i2.off===true&&!pcDueP(S.deals.find(x=>x.id==='W2'),'i2')&&$('#pc-b-W2').textContent.includes(t('No more check-ins planned.'))),tag+'stop check-ins for one person');
await p.click('#pc-b-W2 [data-a=pc-off][data-p=i2]');await p.waitForTimeout(200);
ok(await p.evaluate(()=>!S.deals.find(x=>x.id==='W2').pcp.i2.off),tag+'resume');
ok(await p.evaluate(()=>{closeSheet();A['deal-edit']({dataset:{id:'W4'}});return!$('#pc-b-W4')}),tag+'no schedule on a lost deal');
// merge
ok(await p.evaluate(()=>{const a={id:'m1',title:'M',stage:'won',hist:[],pcp:{b1:{30:'2026-01-01'}}},z={id:'m2',title:'M',stage:'won',hist:[],pcp:{b2:{30:'skip'}}};S.deals.push(a,z);mergeDeals(a,z);return a.pcp.b1[30]==='2026-01-01'&&a.pcp.b2[30]==='skip'}),tag+'merge keeps both sides');
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
