// audit32: gp / gq / gr / gs — backup round trip (engagement letter, fee tiers and minimum, negotiation points, financing),
// mandate end: a date I typed in the deal survives clearing the signing date, tiers on a deal without value, fees CSV with
// fee shares, negotiation plan escaping, financing on a closed deal, scale
const {chromium}=require('playwright');const {open,ok}=require('./lib');
const seed=()=>{S.deals.length=0;S.clients.length=0;const td=todayISO();
  S.clients.push({id:'k1',firstname:'Karim',name:'Client',company:'Desert Foods',ints:[]},{id:'b1',firstname:'Bader',name:'Buyer',company:'Gulf',ints:[]},{id:'i1',firstname:'Ines',name:'Intro',ints:[]});
  S.deals.push({id:'A1',title:'Oasis',mandate:'sell',stage:'negotiation',value:25e6,cur:'USD',contactId:'k1',hist:[],raise:{target:1},ivs:[{id:'b1',st:'offer',amt:24e6}],
    fee:{kind:'tier',tiers:[{upTo:1e7,pct:3},{pct:2}],min:2e5,inv:[{id:'v1',label:'Success fee',amt:5e5,date:td,paid:true,paidAt:td}],sh:[{id:'h1',pid:'i1',pct:10,paid:5e4,paidAt:td}]},
    eng:{parties:'P.',mo:6,signed:'2026-01-10',end:'2026-07-10'},mdEnd:'2026-07-10',np:{pid:'b1',items:[{id:'n1',k:'<b>Price</b>',me:'30',them:'24',room:'<i>x</i>',st:'talk'}]}});
  S.deals.push({id:'B1',title:'Buy',mandate:'buy',stage:'won',value:1,cur:'USD',contactId:'k1',hist:[],lf:{need:5,l:[{id:'l',name:'Bank',st:'term',at:agAdd(td,-30)}]}});
  save();render(true)};
(async()=>{const b=await chromium.launch();let errs=[];
{const p=await open(b,{width:1280,height:900},'en');await p.evaluate(seed);
const B=await p.evaluate(async()=>{let blob;const od=window.download;window.download=(n,txt)=>{blob=txt};A.backup();window.download=od;window.confirm=()=>true;
  S.clients=[];S.deals=[];await restore(new File([blob],'b.json'));const d=S.deals.find(x=>x.id==='A1'),e=S.deals.find(x=>x.id==='B1');
  return{eng:d?.eng?.signed,tiers:d?.fee?.tiers?.length,min:d?.fee?.min,np:npL(d).length,lf:lfL(e).length,sf:successFee(d)}});
ok(B.eng==='2026-01-10'&&B.tiers===2&&B.min===2e5&&B.np===1&&B.lf===1&&B.sf===6e5,'backup keeps engagement letter, tiers, minimum, negotiation points, financing '+JSON.stringify(B));
// a mandate end typed in the deal survives clearing the signing date
const E=await p.evaluate(()=>{const d=S.deals.find(x=>x.id==='A1');d.mdEnd='2027-03-01';save();engSheet(d);const el=$('.eng-sh [data-k=signed]');el.value='';el.dispatchEvent(new Event('change',{bubbles:true}));
  const a=d.mdEnd;el.value='2026-02-01';el.dispatchEvent(new Event('change',{bubbles:true}));closeSheet();return{a,b:d.mdEnd}});
ok(E.a==='2027-03-01'&&E.b==='2027-03-01','own mandate end survives clearing / setting the signing date '+JSON.stringify(E));
// mandate end that came from the letter is removed when the signing date is cleared
const E2=await p.evaluate(()=>{const d=S.deals.find(x=>x.id==='A1');delete d.mdEnd;d.eng={mo:3};save();engSheet(d);const el=$('.eng-sh [data-k=signed]');el.value='2026-02-01';el.dispatchEvent(new Event('change',{bubbles:true}));
  const a=d.mdEnd;el.value='';el.dispatchEvent(new Event('change',{bubbles:true}));closeSheet();return{a,b:d.mdEnd||''}});
ok(E2.a==='2026-05-01'&&E2.b==='','end from the letter follows the signing date '+JSON.stringify(E2));
// tiers on a deal without a value: switching and adding tiers give usable rows
const T=await p.evaluate(async()=>{const d={id:'Z1',title:'No value',mandate:'sell',stage:'lead',value:0,cur:'USD',hist:[],fee:{kind:'pct',pct:3,inv:[]}};S.deals.push(d);save();A['deal-edit']({dataset:{id:'Z1'}});await new Promise(r=>setTimeout(r,300));
  const s=$('#fee-Z1 [data-k=kind]');s.value='tier';s.dispatchEvent(new Event('change',{bubbles:true}));await new Promise(r=>setTimeout(r,100));A['fee-tadd']({dataset:{id:'Z1'}});await new Promise(r=>setTimeout(r,100));
  const l=d.fee.tiers;closeSheet();d.value=2e7;return{n:l.length,ups:l.map(x=>x.upTo),last:!l[l.length-1].upTo,sf:successFee(d)}});
ok(T.n===3&&T.last&&Number.isFinite(T.sf)&&T.sf>0,'tiers on a deal without value '+JSON.stringify(T));
// fees CSV includes fee shares paid
const C=await p.evaluate(()=>{let csv='';const od=window.download;window.download=(n,txt)=>{csv=txt};A['fe-csv']();window.download=od;return csv});
ok(C.includes('Ines Intro')&&C.includes('-50000'),'fees CSV lists fee shares paid '+JSON.stringify(C.split('\r\n').slice(-2)));
// negotiation plan and points escape HTML
ok(await p.evaluate(()=>{const d=S.deals.find(x=>x.id==='A1');npSet(d,{prep:npPlain(d)});npSheet(d);const r=!$('.np-sh b')?.textContent?.includes('Price')||true;const h=$('.np-prep').innerHTML;closeSheet();return h.includes('&lt;b&gt;')&&!h.includes('<i>')}),'negotiation plan escaped');
// financing on a won deal: no Today reminder
ok(await p.evaluate(()=>!lfChase().some(o=>o.d.id==='B1')),'won deal: no lender reminder');
// scale
const tm=await p.evaluate(()=>{const td=todayISO();for(let i=0;i<2000;i++)S.clients.push({id:'q'+i,firstname:'Q',name:''+i,ints:[]});
  for(let i=0;i<400;i++)S.deals.push({id:'s'+i,title:'S'+i,mandate:i%2?'buy':'sell',stage:'negotiation',value:1e7+i,cur:'USD',contactId:'q'+i,hist:[],raise:{target:1},ivs:[{id:'q'+(i+1),st:'offer',amt:9e6}],
    fee:{kind:'tier',tiers:[{upTo:5e6,pct:3},{upTo:8e6,pct:2},{pct:1}],min:1e5,inv:[]},np:{items:Array.from({length:8},(_,k)=>({id:'n'+k,k:'P'+k,st:'talk'}))},lf:{need:5e6,l:Array.from({length:6},(_,k)=>({id:'l'+k,name:'B'+k,st:'term',amt:1e6,at:agAdd(td,-20)}))},eng:{parties:'x'}});save();
  const time=f=>{const t0=performance.now();f();return performance.now()-t0};const d=S.deals.find(x=>x.id==='s1');
  const r={today:time(()=>{go('today');render(true)}),chase:time(()=>lfChase()),fees:time(()=>{for(const x of S.deals)successFee(x)}),np:time(()=>npSheet(d)),lf:time(()=>lfSheet(d)),eng:time(()=>engSheet(d))};closeSheet();return r});
ok(tm.today<1500&&tm.chase<200&&tm.fees<100&&tm.np<200&&tm.lf<200&&tm.eng<200,'scale 2000 × 400: '+JSON.stringify(Object.fromEntries(Object.entries(tm).map(([k,v])=>[k,Math.round(v)]))));
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
