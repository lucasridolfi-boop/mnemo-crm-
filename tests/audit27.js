// audit27: fq / fr / fs / ft — deleted people still referenced, invoice due date frozen when issued, memo typed during
// the AI draft kept, second payment reminder firmer, call prep shows the mandate-lead pitch, scale (Today and Deals
// with fees and leads), backup round trip of the new fields
const {chromium}=require('playwright');const {open,ok}=require('./lib');
const seed=()=>{const td=todayISO(),D=n=>agAdd(td,n),T=n=>D(n)+'T10:00:00Z';
  S.clients.push({id:'k1',firstname:'Karim',name:'Client',company:'Desert Foods',ints:[]},{id:'b1',firstname:'Bader',name:'Buyer',company:'Gulf Holdings',ints:[]},{id:'b2',firstname:'Sara',name:'Bidder',company:'Atlas',ints:[]},{id:'a1',firstname:'Lea',name:'Lawyer',ints:[]},{id:'i1',firstname:'Ines',name:'Intro',ints:[]});
  S.deals.push({id:'M1',title:'Project Date',mandate:'sell',stage:'negotiation',value:5e7,cur:'USD',contactId:'k1',hist:[],raise:{target:1},om:{rec:'b2',why:'Best',p:{b2:{cash:100}}},
    ivs:[{id:'b1',st:'offer',amt:42e6,adv:[{id:'a1',k:'law'}]},{id:'b2',st:'offer',amt:45e6}]});
  S.deals.push({id:'W1',title:'Project Palm',mandate:'sell',stage:'won',stageAt:T(-300),value:2e7,cur:'USD',contactId:'k1',by:'i1',hist:[],raise:{target:1},excl:{id:'b1'},ivs:[{id:'b1',st:'offer',amt:2e7}],
    fee:{kind:'pct',pct:2,terms:15,inv:[{id:'f1',label:'Old',amt:1000,date:D(-50),paid:false,rem:[D(-20)]}]}});
  save();render(true)};
(async()=>{const b=await chromium.launch();let errs=[];
{const p=await open(b,{width:1280,height:900},'en');await p.evaluate(seed);
// invoice due date frozen when it is issued
const F=await p.evaluate(()=>{const d=S.deals.find(x=>x.id==='W1');A['fee-sf']({dataset:{id:'W1'}});const x=feeInv(d).find(y=>y.k==='sf');const before=feeDue(x,d);d.fee.terms=60;save();const after=feeDue(x,d);
  document.body.insertAdjacentHTML('beforeend','<input id="fee-l-W1" value="Retainer"><input id="fee-a-W1" value="500">');A['fee-add']({dataset:{id:'W1'}});const y=feeInv(d).find(z=>z.label==='Retainer');
  document.getElementById('fee-l-W1').remove();document.getElementById('fee-a-W1').remove();return{before,after,stored:x.due,manual:y&&y.due}});
ok(F.before===F.after&&F.stored===F.before&&F.manual===await p.evaluate(()=>agAdd(todayISO(),60)),'invoice due date fixed when issued; changing the terms later does not move it '+JSON.stringify(F));
// second reminder is firmer
const R=await p.evaluate(async()=>{let got='';const old=window.ai;window.ai=async q=>{got=q;return'x'};await A.draft({dataset:{id:'k1',why:'fee',deal:'W1',x:'f1'}});window.ai=old;closeSheet();return got});
ok(/second reminder/.test(R)&&/Already reminded on/.test(R),'second payment reminder: firmer and knows the first');
// memo typed while the AI drafts is kept
const M=await p.evaluate(async()=>{let res;const old=window.ai;window.ai=()=>new Promise(r=>{res=r});A['om-open']({dataset:{id:'M1'}});const pr=A['om-ai']({dataset:{id:'M1'}});
  const box=$('#om-body');box.value='My own words';box.dispatchEvent(new Event('input',{bubbles:true}));res('AI text');await pr;window.ai=old;return{body:S.deals.find(d=>d.id==='M1').om.body,box:$('#om-body')?.value}});
ok(M.body==='My own words'&&M.box==='My own words','memo typed during the AI draft is not overwritten '+JSON.stringify(M));
await p.evaluate(()=>closeSheet());
// call prep shows the lead pitch (k1 is a past client of W1, 300 days)
ok(await p.evaluate(()=>{delete S.deals.find(d=>d.id==='M1').contactId;save();return cxData(person('k1')).pts.includes(t(OG_PITCH.client))}),'call prep includes what to pitch to a mandate lead');
// deleted people still referenced: recommended bidder, adviser, introducer, fee client
await p.evaluate(()=>{S.clients=S.clients.filter(c=>!['b2','a1','i1'].includes(c.id));save();go('today');render(true);go('deals');render(true);A['om-open']({dataset:{id:'M1'}})});await p.waitForTimeout(200);
const Dl=await p.evaluate(()=>{const d=S.deals.find(x=>x.id==='M1');const h=omHtml(d);A['cx-open']({dataset:{id:'b1'}});const n=document.querySelectorAll('.cx-r').length;A['og-open']();A['fe-open']();return{h:h.includes('Bader')&&!h.includes('Sara'),n,leads:ogLeads().length>=0}});
ok(Dl.h&&Dl.n>=1,'deleted people: memo, call prep, leads, fees open without error '+JSON.stringify(Dl));
await p.evaluate(()=>closeSheet());
// backup round trip
const B=await p.evaluate(async()=>{const td=todayISO();person('k1').og={until:agAdd(td,90)};save();let blob;const od=window.download;window.download=(n,txt)=>{blob=txt};A.backup();window.download=od;
  window.confirm=()=>true;S.clients=[];S.deals=[];await restore(new File([blob],'b.json'));const w=S.deals.find(d=>d.id==='W1'),m=S.deals.find(d=>d.id==='M1');
  return{fee:!!w&&feeInv(w).some(x=>x.k==='sf')&&w.fee.terms===60,om:!!m&&m.om.rec==='b2',og:person('k1')?.og?.until===agAdd(td,90)}});
ok(B.fee&&B.om&&B.og,'backup keeps fees (terms, success fee), memo and lead snooze '+JSON.stringify(B));
// scale
const tm=await p.evaluate(()=>{const T=n=>agAdd(todayISO(),n)+'T10:00:00Z';for(let i=0;i<2000;i++)S.clients.push({id:'q'+i,firstname:'Q',name:''+i,company:'Co'+(i%300),ints:[]});
  for(let i=0;i<400;i++)S.deals.push({id:'s'+i,title:'S'+i,stage:i%3?'qualified':i%2?'won':'lost',stageAt:T(-300),mandate:'sell',value:1e7,cur:'USD',contactId:'q'+i,by:'q'+((i+1)%2000),hist:[],raise:{target:1},
    fee:{kind:'pct',pct:2,inv:Array.from({length:4},(_,k)=>({id:'v'+k,label:'R'+k,amt:1000,date:agAdd(todayISO(),-20*k),paid:k%2===0}))},om:{rec:'q'+i},
    ivs:Array.from({length:25},(_,k)=>({id:'q'+((i*7+k)%2000),st:k%3?'offer':'declined',amt:1e6,dr:k%3?undefined:{k:'timing'},hist:[{st:'dataroom',at:T(-320)},{st:k%3?'offer':'declined',at:T(-250)}]}))});save();
  let t0=performance.now();go('today');render(true);const today=performance.now()-t0;t0=performance.now();go('deals');render(true);const deals=performance.now()-t0;
  t0=performance.now();A['cx-open']({dataset:{id:'q7'}});const cx=performance.now()-t0;t0=performance.now();A['fe-open']();const fe=performance.now()-t0;t0=performance.now();A['og-open']();const og=performance.now()-t0;closeSheet();return{today,deals,cx,fe,og}});
ok(tm.today<2000&&tm.deals<2000&&tm.cx<500&&tm.fe<500&&tm.og<800,'scale 2000 × 400 with fees and leads: '+JSON.stringify(Object.fromEntries(Object.entries(tm).map(([k,v])=>[k,Math.round(v)]))));
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
