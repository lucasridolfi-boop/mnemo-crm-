// audit31: gk / gl / gm / gn — backup round trip (funds flow, reference, fee shares, comparables), malformed comparables
// from a backup, deleting a person who has a fee share, merging two duplicate deals that both have fees, funds flow with
// impossible numbers, reference quote escaping, fee share values out of range, scale
const {chromium}=require('playwright');const {open,ok}=require('./lib');
const seed=()=>{S.deals.length=0;S.clients.length=0;const td=todayISO();
  S.clients.push({id:'k1',firstname:'Karim',name:'Client',company:'Desert Foods',ints:[]},{id:'i1',firstname:'Ines',name:'Intro',ints:[]});
  S.deals.push({id:'S1',title:'Oasis',mandate:'sell',stage:'won',stageAt:new Date(Date.now()-30*864e5).toISOString(),value:2e7,cur:'USD',contactId:'k1',by:'i1',sector:'Food',hist:[],
    fee:{kind:'pct',pct:2,inv:[{id:'v1',label:'Success fee',amt:4e5,date:agAdd(td,-5),paid:true,paidAt:agAdd(td,-2)}],sh:[{id:'h1',pid:'i1',pct:10}]},
    ff:{price:2e7,nd:3e6,wc:-5e5,esc:1e6,costs:[{id:'c1',label:'Lawyers',amt:2e5}],sh:[{id:'a',name:'Founder',pct:100}]},
    ref:{q:'Great <b>work</b> <script>x()</script>',by:'CEO',ok:td},tomb:{ok:td}});
  S.cfg.comps=[{id:'p1',tg:'Target A',acq:'Buyer',sec:'Food',date:'2025-03',cur:'USD',ev:1e8,rev:5e7,ebitda:1e7},{id:'p2',tg:'Target B',sec:'food',ev:6e7,ebitda:1e7}];
  saveCfg();save();render(true)};
(async()=>{const b=await chromium.launch();let errs=[];
{const p=await open(b,{width:1280,height:900},'en');await p.evaluate(seed);
// backup → restore keeps everything
const B=await p.evaluate(async()=>{let blob;const od=window.download;window.download=(n,txt)=>{blob=txt};A.backup();window.download=od;window.confirm=()=>true;
  S.clients=[];S.deals=[];S.cfg.comps=[];await restore(new File([blob],'b.json'));const d=S.deals.find(x=>x.id==='S1');
  return{ff:d?.ff?.nd,cost:d?.ff?.costs?.length,ref:d?.ref?.by,sh:shOf(d)[0]?.pid,cp:cpAll().length}});
ok(B.ff===3e6&&B.cost===1&&B.ref==='CEO'&&B.sh==='i1'&&B.cp===2,'backup keeps funds flow, reference, fee shares, comparables '+JSON.stringify(B));
// malformed comparables from an old or hand-edited backup
const C=await p.evaluate(()=>{S.cfg.comps=[null,'x',42,{id:'q',tg:7,ev:'abc',ebitda:'0',rev:-5,sec:9},{tg:'No id',ev:1e7,ebitda:2e6,date:2024}];let err='';
  try{cpSheet();A['cp-edit']({dataset:{k:'q'}});closeSheet();cpSheet(S.deals[0].sector);closeSheet()}catch(e){err=e.message}
  const t=cpBenchTxt(S.deals[0])+cpBenchTxt({sector:''});return{err,nan:/NaN|undefined|Infinity/.test(t+(cpPdf?cpPdf(S.deals[0]):''))}});
ok(!C.err&&!C.nan,'malformed comparables do not break the sheet, the form or the memo '+JSON.stringify(C));
await p.evaluate(()=>{S.cfg.comps=[{id:'p1',tg:'Target A',sec:'Food',ev:1e8,ebitda:1e7}];saveCfg()});
// reference quote is escaped in the track record PDF
ok(await p.evaluate(()=>{const h=tbHtml([S.deals.find(x=>x.id==='S1')]);return h.includes('&lt;script&gt;')&&!h.includes('<script>x()')}),'reference quote escaped in the track record');
// funds flow with impossible numbers: no NaN, flagged
const F=await p.evaluate(()=>{const d=S.deals.find(x=>x.id==='S1'),o=JSON.stringify(d.ff);d.ff={...d.ff,price:'abc',nd:9e9,esc:-5,costs:[{amt:'x'},null]};let err='',h='';
  try{ffSheet(d);h=ffHtml(d)+$('.sheet').textContent;closeSheet()}catch(e){err=e.message}const r=ffCalc(d);d.ff=JSON.parse(o);return{err,ok:r.ok,nan:/NaN|Infinity/.test(h)}});
ok(!F.err&&F.ok===false&&!F.nan,'funds flow with impossible numbers is flagged, no NaN '+JSON.stringify(F));
// fee share values out of range (hand-edited backup): never more than collected
const R=await p.evaluate(()=>{const d=S.deals.find(x=>x.id==='S1');const keep=d.fee.sh;d.fee.sh=[{id:'a',name:'A',pct:150},{id:'b',name:'B',fixed:9e9},{id:'c',name:'C',pct:-20},{id:'d',name:'D',pct:'abc',paid:'x'}];
  const r=shOf(d).map(x=>shOwe(d,x)),k=shKeep(d);let err='';try{A['deal-edit']({dataset:{id:'S1'}});closeSheet();render(true);go('today');feesBlock(S.deals)}catch(e){err=e.message}d.fee.sh=keep;save();return{r,k,err}});
ok(R.r[0]===4e5&&R.r[1]===4e5&&R.r[2]===0&&R.r[3]===0&&R.k>=0&&R.k<=1&&!R.err,'fee share values out of range are capped '+JSON.stringify(R));
// deleting the introducer who has a fee share: the share keeps their name
const D=await p.evaluate(()=>{A['del-person']({dataset:{id:'i1'}});const d=S.deals.find(x=>x.id==='S1');const x=shOf(d)[0];return{name:x&&shName(x),owe:x&&shOwe(d,x)}});
ok(D.name==='Ines Intro'&&D.owe===4e4,'deleted introducer: the fee share keeps their name '+JSON.stringify(D));
// two duplicate deals that both have fees: invoices and shares from both are kept
const M=await p.evaluate(()=>{const td=todayISO();S.deals.push({id:'S2',title:'Oasis',mandate:'sell',stage:'won',stageAt:new Date(Date.now()-40*864e5).toISOString(),value:2e7,cur:'USD',contactId:'k1',hist:[],
    fee:{kind:'pct',pct:'',ret:5e4,inv:[{id:'v1',label:'Success fee',amt:4e5,date:agAdd(td,-5),paid:false},{id:'v9',label:'Retainer',amt:5e4,date:agAdd(td,-60),paid:true,paidAt:agAdd(td,-50)}],sh:[{id:'h2',name:'Co Adviser',fixed:1e4}]}});save();
  const a=S.deals.find(x=>x.id==='S1'),z=S.deals.find(x=>x.id==='S2');mergeDeals(a,z);const f=a.fee;
  return{inv:f.inv.map(x=>x.id).sort().join(),paid:f.inv.find(x=>x.id==='v1')?.paid,sh:f.sh.map(x=>x.id).sort().join(),pct:f.pct,ret:f.ret,n:S.deals.length}});
ok(M.inv==='v1,v9'&&M.paid===true&&M.sh==='h1,h2'&&M.pct===2&&M.ret===5e4&&M.n===1,'merging duplicate deals keeps both sides\' invoices and fee shares '+JSON.stringify(M));
// reference: deal whose client was deleted leaves the Today list, quote still in the track record
ok(await p.evaluate(()=>{const d=S.deals[0];d.ref={};d.stageAt=new Date(Date.now()-30*864e5).toISOString();save();const a=refList().length;A['del-person']({dataset:{id:'k1'}});return a===1&&!refList().length}),'reference list follows deleted clients');
// scale: 500 comparables, 400 deals with shares and funds flows
const tm=await p.evaluate(()=>{const td=todayISO();S.cfg.comps=Array.from({length:500},(_,i)=>({id:'c'+i,tg:'T'+i,sec:['Food','Tech','Retail'][i%3],date:'20'+(10+i%15)+'-0'+(1+i%9),cur:'USD',ev:1e7+i*1e5,ebitda:1e6+i*1e4,rev:5e6}));
  for(let i=0;i<2000;i++)S.clients.push({id:'q'+i,firstname:'Q',name:''+i,ints:[]});
  for(let i=0;i<400;i++)S.deals.push({id:'s'+i,title:'S'+i,mandate:'sell',sector:'Food',stage:i%3?'negotiation':'won',stageAt:agAdd(td,-(i%200))+'T10:00:00Z',value:1e7,cur:'USD',contactId:'q'+i,by:'q'+(i+1),hist:[],
    fee:{kind:'pct',pct:2,inv:[{id:'v',amt:1e5,paid:true,paidAt:td}],sh:[{id:'h',pid:'q'+(i+1),pct:20}]},ivs:[{id:'q'+(i+2),st:'offer',amt:9e6}],ff:{nd:1e6}});save();
  const time=f=>{const t0=performance.now();f();return performance.now()-t0};const d=S.deals.find(x=>x.id==='s1');
  const r={cp:time(()=>cpSheet('Food')),bench:time(()=>{for(let i=0;i<100;i++)cpBenchTxt(d)}),ff:time(()=>ffSheet(d)),today:time(()=>{closeSheet();go('today');render(true)}),pay:time(()=>shToPay()),ref:time(()=>refList())};closeSheet();return r});
ok(tm.cp<300&&tm.bench<300&&tm.ff<200&&tm.today<1500&&tm.pay<200&&tm.ref<200,'scale 500 comps × 400 deals: '+JSON.stringify(Object.fromEntries(Object.entries(tm).map(([k,v])=>[k,Math.round(v)]))));
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
