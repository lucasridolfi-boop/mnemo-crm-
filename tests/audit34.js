// hd audit: key-dates UIDs stay the same when a deal is renamed (closing, mandate end) or when the number of questions
// due changes; cash forecast ignores lost deals and paid invoices; time reminder ignores won deals; next-mandate lead
// falls back to the client when the suggested person was deleted
const {chromium}=require('playwright');const {VPS,open,ok}=require('./lib');
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS.slice(0,2)){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;
const r=await p.evaluate(()=>{S.deals.length=0;S.clients.length=0;const td=todayISO();S.clients.push({id:'k1',firstname:'Karim',name:'C',ints:[],tasks:[]},{id:'x1',firstname:'Gone',name:'P',ints:[],tasks:[]});
  const d={id:'U1',title:'Oasis',stage:'negotiation',contactId:'k1',cur:'USD',hist:[],closeDate:agAdd(td,30),mdEnd:agAdd(td,60),fee:{kind:'pct',pct:2,inv:[]}};S.deals.push(d);save();
  const u=()=>kdEvents().map(e=>e.uid).sort().join();const a=u();d.title='Oasis renamed';const b2=u();
  const L=S.deals.push({id:'L1',title:'Lost',stage:'lost',contactId:'k1',cur:'USD',value:1e7,closeDate:agAdd(td,10),hist:[],fee:{kind:'pct',pct:2,ret:5000,inv:[{id:'p',amt:100,date:td,paid:true}]}});
  const ca=caLines().filter(x=>x.d.id==='L1').length;
  const W={id:'W1',title:'Won',stage:'won',stageAt:new Date().toISOString(),contactId:'k1',cur:'USD',hist:[],fee:{kind:'pct',pct:2,ret:1000,inv:[],hrs:[{id:'h',h:1,date:agAdd(td,-20)}]},pn:{l:[{id:'i1',k:'buy',ti:'Idea',why:'w',who:'x1'}]}};S.deals.push(W);
  const tq=tqDue().some(x=>x.id==='W1');
  S.clients=S.clients.filter(c=>c.id!=='x1');A['pn-new']({dataset:{id:'W1',x:'i1'}});const nd=S.deals.find(x=>x.from==='W1');
  return{same:a===b2&&a.split(',').length===2,ca,tq,cl:nd?.contactId}});
ok(r.same,tag+'key-date UIDs survive a rename '+JSON.stringify(r));
ok(r.ca===0,tag+'cash forecast ignores lost deals and paid invoices');
ok(!r.tq,tag+'no time reminder on a won deal');
ok(r.cl==='k1',tag+'lead falls back to the client');
const q=await p.evaluate(()=>{const td=todayISO(),d=S.deals.find(x=>x.id==='U1');d.qa=[{id:'q1',q:'A',due:agAdd(td,5)}];const one=kdEvents().filter(e=>/mnemo-qa-/.test(e.uid)).map(e=>e.uid);d.qa.push({id:'q2',q:'B',due:agAdd(td,5)});const two=kdEvents().filter(e=>/mnemo-qa-/.test(e.uid)).map(e=>e.uid);return{one,two}});
ok(!q.one.length||q.one.join()===q.two.join(),tag+'questions UID stable when their number changes '+JSON.stringify(q));
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
