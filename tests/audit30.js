// audit30: gg / gh / gi — backup round trip (cap table, letter of intent, yearly thank-you), contact merge unions the yearly
// thank-yous and holiday greetings, letter of intent whose bidder was deleted or declined, year with deleted people and
// deals won without a date, cap table with a deleted investor, scale
const {chromium}=require('playwright');const {open,ok}=require('./lib');
const seed=()=>{S.deals.length=0;S.clients.length=0;const D=n=>agAdd(todayISO(),n),y=new Date().getFullYear();
  S.clients.push({id:'k1',firstname:'Karim',name:'Client',company:'Desert Foods',ints:[]},{id:'b1',firstname:'Bader',name:'Buyer',company:'Gulf Holdings',ints:[]},{id:'b2',firstname:'Sara',name:'Second',ints:[]},{id:'b3',firstname:'Bader',name:'Buyer',ints:[],yrThx:{[y-1]:D(-300)},greets:{eid:D(-200)}});
  person('b1').yrThx={[y]:D(-1)};person('b1').greets={ny:D(-10)};
  S.deals.push({id:'R1',title:'Raise',mandate:'raise',stage:'negotiation',value:5e6,cur:'USD',contactId:'k1',hist:[],raise:{target:5e6},ivs:[{id:'b1',st:'offer',amt:1e6,terms:{val:4e6}},{id:'b2',st:'offer',amt:2e6}],
    ct:{pre:4e6,sh:[{name:'Founder',pct:100}]},loi:{pid:'b1',parties:'P.',law:'L.'},excl:{id:'b1',from:D(0),until:D(30)}});
  S.deals.push({id:'W1',title:'Won no date',stage:'won',value:1,contactId:'zz',by:'yy',hist:[]});
  save();render(true)};
(async()=>{const b=await chromium.launch();let errs=[];
{const p=await open(b,{width:1280,height:900},'en');await p.evaluate(seed);
const B=await p.evaluate(async()=>{let blob;const od=window.download;window.download=(n,txt)=>{blob=txt};A.backup();window.download=od;window.confirm=()=>true;
  S.clients=[];S.deals=[];await restore(new File([blob],'b.json'));const d=S.deals.find(x=>x.id==='R1');return{ct:d?.ct?.pre,loi:d?.loi?.parties,yr:Object.keys(person('b1')?.yrThx||{}).length}});
ok(B.ct===4e6&&B.loi==='P.'&&B.yr===1,'backup keeps cap table, letter of intent, yearly thank-you '+JSON.stringify(B));
const M=await p.evaluate(()=>{const y=new Date().getFullYear();mergePeople(person('b1'),person('b3'));const c=person('b1');return{yr:Object.keys(c.yrThx||{}).sort().join(),gr:Object.keys(c.greets||{}).sort().join(),exp:[y-1,y].join()}});
ok(M.yr===M.exp&&M.gr==='eid,ny','contact merge unions yearly thank-yous and greetings '+JSON.stringify(M));
// LOI: exclusive bidder declines → best remaining offer; bidder deleted → no crash
const L=await p.evaluate(()=>{const d=S.deals.find(x=>x.id==='R1');ivsOf(d)[0].st='declined';const a=loiParty(d)?.id;S.clients=S.clients.filter(c=>c.id!=='b2');save();let h,err='';try{loiSheet(d);h=loiHtml(d);closeSheet()}catch(e){err=e.message}
  A['fn-open']({dataset:{id:'R1'}});const btn=!!$('[data-a=loi-open]');closeSheet();return{a,err,h:!!h,btn,party:loiParty(d)}});
ok(L.a==='b2'&&!L.err&&L.h&&L.btn&&L.party===null,'letter: declined → next offer; bidder deleted → still opens, button kept while text exists '+JSON.stringify(L));
// cap table with the investor deleted
ok(await p.evaluate(()=>{const d=S.deals.find(x=>x.id==='R1');try{ctSheet(d);const r=ctCalc(d);closeSheet();return Number.isFinite(r.post)}catch(e){return false}}),'cap table without investors');
// year: deal won without a date, people deleted
ok(await p.evaluate(()=>{try{const y=new Date().getFullYear();A.year();const h=yrHtml(y);closeSheet();return!h.includes('Won no date')}catch(e){return false}}),'year: won deal without date, deleted people');
// scale
const tm=await p.evaluate(()=>{const D=n=>agAdd(todayISO(),n);for(let i=0;i<2000;i++)S.clients.push({id:'q'+i,firstname:'Q',name:''+i,ints:Array.from({length:10},(_,k)=>({id:'e'+i+'-'+k,title:'Call',date:D(-k*20)+'T09:00',src:'call'}))});
  for(let i=0;i<400;i++)S.deals.push({id:'s'+i,title:'S'+i,stage:i%3?'negotiation':'won',stageAt:D(-i%300)+'T10:00:00Z',createdAt:D(-i%300)+'T10:00:00Z',value:1e7,cur:'USD',contactId:'q'+i,by:'q'+(i+1),hist:[],raise:{target:1},ivs:Array.from({length:20},(_,k)=>({id:'q'+((i*7+k)%2000),st:'offer',amt:1e5})),loi:{pid:'q'+i,parties:'x'}});save();
  const time=f=>{const t0=performance.now();f();return performance.now()-t0};const y=new Date().getFullYear();const r={year:time(()=>A.year()),pdf:time(()=>yrHtml(y)),loi:time(()=>loiSheet(S.deals.find(x=>x.id==='s1'))),ct:time(()=>ctSheet(S.deals.find(x=>x.id==='s1')))};closeSheet();return r});
ok(tm.year<800&&tm.pdf<800&&tm.loi<200&&tm.ct<200,'scale 2000 × 400: '+JSON.stringify(Object.fromEntries(Object.entries(tm).map(([k,v])=>[k,Math.round(v)]))));
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
// after a yearly thank-you is sent, My year comes back with the person marked as sent
(async()=>{const b=await chromium.launch();const p=await open(b,{width:1280,height:900},'en');await p.evaluate(seed);
await p.evaluate(()=>{S.deals.push({id:'W2',title:'Won',stage:'won',stageAt:new Date().toISOString(),value:1,contactId:'k1',hist:[]});save();A.year();$('#yr-y').value=String(new Date().getFullYear());$('#yr-b').innerHTML=yrBody(new Date().getFullYear())});
await p.click('.yr-l [data-id=k1]');await p.waitForTimeout(1500);
await p.evaluate(()=>{window.open=()=>null;A['draft-wa']({dataset:{p:'971500000000'}})});await p.waitForTimeout(700);
ok(await p.evaluate(()=>!!$('.yr-sh')&&!!$('.yr-l .chip.green')&&!$('.yr-l [data-id=k1][data-a=draft]')),'back to My year after sending, marked as sent');
ok(!p.errs.length,'no JS errors (send flow) '+p.errs.join(' | '));await b.close()})();
