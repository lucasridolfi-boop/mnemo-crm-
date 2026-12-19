// audit28: fv / fw / fx / fy — merging two contacts moves their feedback and their conflict decisions, sector benchmark
// ignores case, deleted people still referenced (feedback, memo with multiples, calendar), Gulf warning on a new deal,
// backup round trip of the new fields, scale (deal sheet, calendar, feedback, comparison at 2 000 × 400)
const {chromium}=require('playwright');const {open,ok}=require('./lib');
const seed=()=>{const D=n=>agAdd(todayISO(),n),T=n=>D(n)+'T10:00:00Z';
  S.clients.push({id:'k1',firstname:'Karim',name:'Client',company:'Desert Foods',city:'Dubai',ints:[]},{id:'b1',firstname:'Bader',name:'Buyer',company:'Gulf Holdings',ints:[]},{id:'b9',firstname:'Bader',name:'Buyer',company:'Gulf Holdings',ints:[]},{id:'b2',firstname:'Sara',name:'Bidder',company:'Atlas',ints:[]});
  S.deals.push({id:'M1',title:'Project Date',mandate:'sell',stage:'negotiation',sector:'Food',value:5e7,cur:'USD',contactId:'k1',hist:[],raise:{target:1},fin:{rev:2e7,ebitda:5e6},
    ivs:[{id:'b1',st:'offer',amt:42e6},{id:'b9',st:'dataroom'},{id:'b2',st:'offer',amt:45e6}],fb:[{id:'f1',pid:'b9',at:D(-3),int:'high'},{id:'f2',pid:'b2',at:D(-2),px:'below',note:'Sara Bidder thinks it is expensive'}],
    xc:{'cli:b9:X1':{st:'managed',at:D(-1)}}});
  S.deals.push({id:'P1',title:'Past one',mandate:'sell',stage:'won',stageAt:T(-300),sector:'food ',value:4e7,cur:'USD',hist:[],fin:{ebitda:5e6}},{id:'P2',title:'Past two',mandate:'sell',stage:'won',stageAt:T(-200),sector:'FOOD',value:6e7,cur:'USD',hist:[],fin:{ebitda:6e6}});
  save();render(true)};
(async()=>{const b=await chromium.launch();let errs=[];
{const p=await open(b,{width:1280,height:900},'en');await p.evaluate(seed);
// benchmark ignores case and spaces
ok(await p.evaluate(()=>mxBench(S.deals.find(d=>d.id==='M1')).e===9),'sector benchmark ignores case');
// merge b9 into b1
const M=await p.evaluate(()=>{mergePeople(person('b1'),person('b9'));const d=S.deals.find(x=>x.id==='M1');return{fb:d.fb.map(x=>x.pid).join(),xc:Object.keys(d.xc).join(),seen:fbLast(d).length}});
ok(M.fb==='b1,b2'&&M.xc==='cli:b1:X1'&&M.seen===2,'merging contacts moves feedback and conflict decisions '+JSON.stringify(M));
// backup round trip
const B=await p.evaluate(async()=>{let blob;const od=window.download;window.download=(n,txt)=>{blob=txt};A.backup();window.download=od;window.confirm=()=>true;S.clients=[];S.deals=[];await restore(new File([blob],'b.json'));
  const d=S.deals.find(x=>x.id==='M1');return{fb:d?.fb?.length,fin:d?.fin?.ebitda,xc:!!d?.xc}});
ok(B.fb===2&&B.fin===5e6&&B.xc,'backup keeps feedback, figures and conflict decisions '+JSON.stringify(B));
// deleted people still referenced
await p.evaluate(()=>{S.clients=S.clients.filter(c=>c.id!=='b2');save()});
const X=await p.evaluate(()=>{const d=S.deals.find(x=>x.id==='M1');try{fbSheet(d);const a=document.querySelectorAll('.fb-e').length;closeSheet();const h=fbHtml(d),q=fbPrompt(d);omSheet(d);closeSheet();calSheet(d);closeSheet();return{a,h:h.includes('Sara'),q:q.includes('Sara')}}catch(e){return{err:e.message}}});
ok(!X.err&&X.a===1&&!X.h&&!X.q,'deleted party: feedback, memo and calendar still open, without them '+JSON.stringify(X));
// Gulf warning on a new deal (no id yet → UAE)
await p.evaluate(()=>{closeSheet();A['deal-edit']({dataset:{id:''}})});await p.waitForTimeout(300);
await p.fill('#d-close',await p.evaluate(()=>(+todayISO().slice(0,4)+1)+'-12-02'));await p.waitForTimeout(150);
ok(await p.evaluate(()=>$('#d-close').closest('label').querySelector('.gc-h').textContent.includes('UAE National Day')),'new deal form: Gulf warning');
await p.evaluate(()=>closeSheet());
// scale
const tm=await p.evaluate(()=>{const D=n=>agAdd(todayISO(),n);for(let i=0;i<2000;i++)S.clients.push({id:'q'+i,firstname:'Q',name:''+i,company:'Co'+(i%300),city:['Dubai','Riyadh','London','Doha'][i%4],ints:[]});
  for(let i=0;i<400;i++)S.deals.push({id:'s'+i,title:'S'+i,stage:i%3?'negotiation':'won',sector:'Sec'+(i%10),geo:i%2?'UAE':'',mandate:'sell',value:1e7+i,cur:'USD',contactId:'q'+i,hist:[],raise:{target:1},plDue:D(30+i%60),closeDate:D(90+i%200),fin:{rev:5e6,ebitda:1e6},
    ivs:Array.from({length:25},(_,k)=>({id:'q'+((i*7+k)%2000),st:k%3?'offer':'dataroom',amt:1e6+k})),fb:Array.from({length:30},(_,k)=>({id:'f'+i+'-'+k,pid:'q'+((i*7+k)%2000),at:D(-k),int:['high','mid','low'][k%3],px:['above','in','below'][k%3],cc:['val','cust'],note:'n'}))});save();
  const time=f=>{const t0=performance.now();f();return performance.now()-t0};const d=S.deals.find(x=>x.id==='s1');
  const r={deal:time(()=>A['deal-edit']({dataset:{id:'s1'}})),cal:time(()=>calSheet(d)),fb:time(()=>fbSheet(d)),cmp:time(()=>A['rz-cmp']({dataset:{id:'s1'}})),om:time(()=>omSheet(d)),today:time(()=>{closeSheet();go('today')})};closeSheet();return r});
ok(tm.deal<800&&tm.cal<500&&tm.fb<500&&tm.cmp<800&&tm.om<800&&tm.today<2000,'scale 2000 × 400 with feedback, figures and Gulf dates: '+JSON.stringify(Object.fromEntries(Object.entries(tm).map(([k,v])=>[k,Math.round(v)]))));
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
