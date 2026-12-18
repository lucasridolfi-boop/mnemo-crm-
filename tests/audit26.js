// audit26: fl / fm / fn / fo — injection, dark axe, 320 px AR, wave launch only counts when the teaser goes out,
// editing a meeting whose party has since declined keeps that party, scale
const {chromium}=require('playwright');const {open,axe,ok}=require('./lib');
const X='<img src=x onerror="window.__x=1">';
const seed=X=>{window.__x=0;const td=todayISO(),D=n=>agAdd(td,n),T=n=>D(n)+'T10:00:00Z';S.cfg.me={...(S.cfg.me||{}),company:'Firm'+X};saveCfg();
  S.clients.push({id:'a1',firstname:'Ann'+X,name:'A',company:'Co'+X,email:'a@x.com',ints:[]},{id:'a2',firstname:'Bob',name:'B',company:'Bco',ints:[]},{id:'a3',firstname:'Cy',name:'C',ints:[]});
  S.deals.push({id:'Q1',title:'Deal'+X,mandate:'sell',stage:'negotiation',value:1e7,cur:'USD',sector:'Fintech',hist:[],raise:{target:1},tz:{codename:'Project Zed',headline:'A leader',overview:'Growth.'},
    waves:[{id:'w1',name:'Wave'+X},{id:'w2',name:'Financial sponsors'}],tzSent:{a1:D(-9)},
    mms:[{id:'m1',pid:'a2',day:D(-3),time:'10:00',att:'Att'+X,ag:'Ag'+X,notes:'N'+X,qs:[]}],
    ivs:[{id:'a1',st:'dataroom',wv:'w1',hist:[{st:'contacted',at:T(-10)},{st:'nda',at:T(-8)},{st:'dataroom',at:T(-6)}]},{id:'a2',st:'declined',wv:'w1',hist:[{st:'nda',at:T(-7)},{st:'declined',at:T(-1)}]},{id:'a3',st:'contacted',wv:'w2',hist:[{st:'contacted',at:T(-2)}]}]});
  S.deals.push({id:'Q2',title:'Won'+X,mandate:'sell',stage:'won',stageAt:T(-30),value:1,contactId:'a3',hist:[],tomb:{ok:D(-1),cl:'Cl'+X,cp:'Cp'+X,role:'Role'+X}});
  save();render(true)};
(async()=>{const b=await chromium.launch();let errs=[];
{const p=await open(b,{width:1280,height:900},'en');await p.evaluate(seed,X);
await p.evaluate(()=>go('today'));await p.waitForTimeout(250);await p.evaluate(()=>go('deals'));await p.waitForTimeout(250);
for(const [a,ds] of [['fn-open',{id:'Q1'}],['wv-open',{id:'Q1'}],['rg-open',{id:'Q1'}],['mm-open',{id:'Q1'}],['mm-edit',{id:'Q1',m:'m1'}],['tb-open',{id:'Q2'}]]){await p.evaluate(([a,ds])=>A[a]({dataset:ds}),[a,ds]);await p.waitForTimeout(250)}
await p.evaluate(()=>A['tb-all']());await p.waitForTimeout(200);
await p.evaluate(()=>{const d=S.deals.find(x=>x.id==='Q1'),z=S.deals.find(x=>x.id==='Q2');for(const h of [rgHtml(d),tbHtml([z]),wkHtml(),prHtml(d)]){const f=document.createElement('iframe');f.srcdoc=h;document.body.appendChild(f)}});await p.waitForTimeout(700);
ok(await p.evaluate(()=>!window.__x&&[...document.querySelectorAll('iframe')].every(f=>!f.contentWindow.__x)),'no HTML injection: waves, register, meetings, tombstone, track record, weekly review, report');
ok(await p.evaluate(()=>!/Ann|Bob|Att|Wave&lt;/.test(prHtml(S.deals.find(d=>d.id==='Q1')).replace(/Prepared for[^<]*/,''))),'client report: no party names, attendees or wave names');
// dark
await p.evaluate(()=>closeSheet());await p.emulateMedia({colorScheme:'dark'});
for(const [a,ds] of [['wv-open',{id:'Q1'}],['rg-open',{id:'Q1'}],['mm-open',{id:'Q1'}],['mm-edit',{id:'Q1',m:'m1'}],['tb-open',{id:'Q2'}]]){await p.evaluate(([a,ds])=>A[a]({dataset:ds}),[a,ds]);const v=await axe(p,'.sheet');ok(!v.length,'dark axe '+a+' '+v.join())}
await p.evaluate(()=>A['tb-all']());let v=await axe(p,'.sheet');ok(!v.length,'dark axe track record '+v.join());
await p.evaluate(()=>{closeSheet();go('today')});v=await axe(p,'main');ok(!v.length,'dark axe Today '+v.join());
await p.emulateMedia({colorScheme:'light'});
// editing a meeting whose party declined since keeps that party
await p.evaluate(()=>{closeSheet();A['mm-open']({dataset:{id:'Q1'}});A['mm-edit']({dataset:{id:'Q1',m:'m1'}})});await p.waitForTimeout(200);
ok(await p.evaluate(()=>$('#mm-p').value==='a2'),'meeting form keeps a party that declined since');
await p.click('#mm-f [data-a=mm-save]');await p.waitForTimeout(150);
ok(await p.evaluate(()=>mmOf(S.deals.find(d=>d.id==='Q1')).find(m=>m.id==='m1').pid==='a2'),'saving does not move the meeting to another party');
// launching a wave without a teaser does not mark it launched
await p.evaluate(()=>{closeSheet();const d=S.deals.find(x=>x.id==='Q1');delete d.tz;save();A['wv-go']({dataset:{id:'Q1',w:'w2'}})});await p.waitForTimeout(250);
ok(await p.evaluate(()=>!S.deals.find(x=>x.id==='Q1').waves.find(w=>w.id==='w2').at),'wave not marked launched while the teaser is not written');
// with a teaser, it counts once the messages are prepared
await p.evaluate(()=>{closeSheet();const d=S.deals.find(x=>x.id==='Q1');d.tz={codename:'Project Zed',headline:'A leader',overview:'Growth.'};save();A['wv-go']({dataset:{id:'Q1',w:'w2'}})});await p.waitForTimeout(250);
ok(await p.evaluate(()=>!S.deals.find(x=>x.id==='Q1').waves.find(w=>w.id==='w2').at),'opening the teaser sheet alone does not launch the wave');
await p.evaluate(()=>{window.bulkNext=()=>{};A['tzs-go']()});await p.waitForTimeout(150);
ok(await p.evaluate(()=>S.deals.find(x=>x.id==='Q1').waves.find(w=>w.id==='w2').at===todayISO()),'wave launched when the messages go out');
// scale
const tm=await p.evaluate(()=>{const T=n=>agAdd(todayISO(),n)+'T10:00:00Z';for(let i=0;i<1500;i++)S.clients.push({id:'q'+i,firstname:'Q',name:''+i,company:'Co'+(i%200),ints:[]});
  for(let i=0;i<400;i++)S.deals.push({id:'s'+i,title:'S'+i,stage:i%4?'negotiation':'won',stageAt:T(-40),mandate:'sell',value:1e7,cur:'USD',contactId:'q'+i,hist:[],raise:{target:1},tzSent:Object.fromEntries(Array.from({length:25},(_,k)=>['q'+((i*7+k)%1500),agAdd(todayISO(),-20)])),
    waves:[{id:'a',name:'Strategic buyers',at:agAdd(todayISO(),-20)},{id:'b',name:'Financial sponsors'}],mms:Array.from({length:4},(_,k)=>({id:'m'+k,pid:'q'+((i*7+k)%1500),day:agAdd(todayISO(),k-2),qs:[]})),
    ivs:Array.from({length:25},(_,k)=>({id:'q'+((i*7+k)%1500),st:k%3?'nda':'dataroom',wv:k%2?'a':'b',hist:[{st:'contacted',at:T(-30)},{st:'nda',at:T(-20)}]}))});save();
  let t0=performance.now();go('today');render(true);const today=performance.now()-t0;t0=performance.now();A['deal-edit']({dataset:{id:'s1'}});const deal=performance.now()-t0;
  t0=performance.now();A['rg-open']({dataset:{id:'s1'}});const rg=performance.now()-t0;t0=performance.now();A['wv-open']({dataset:{id:'s1'}});const wv=performance.now()-t0;t0=performance.now();A['tb-all']();const tb=performance.now()-t0;closeSheet();return{today,deal,rg,wv,tb}});
ok(tm.today<2000&&tm.deal<800&&tm.rg<800&&tm.wv<800&&tm.tb<800,'scale 1500 people × 400 deals: '+JSON.stringify(Object.fromEntries(Object.entries(tm).map(([k,v])=>[k,Math.round(v)]))));
errs.push(...p.errs);await p.ctx.close()}
{const p=await open(b,{width:320,height:700},'ar');await p.evaluate(seed,X);
for(const [a,ds] of [['fn-open',{id:'Q1'}],['wv-open',{id:'Q1'}],['rg-open',{id:'Q1'}],['mm-open',{id:'Q1'}],['mm-edit',{id:'Q1',m:'m1'}],['tb-open',{id:'Q2'}]]){await p.evaluate(([a,ds])=>A[a]({dataset:ds}),[a,ds]);await p.waitForTimeout(250);
  ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&[...document.querySelectorAll('.sheet *')].every(e=>e.getBoundingClientRect().right<=innerWidth+2)),'320 px AR, no overflow: '+a)}
await p.evaluate(()=>A['tb-all']());await p.waitForTimeout(200);ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&[...document.querySelectorAll('.sheet *')].every(e=>e.getBoundingClientRect().right<=innerWidth+2)),'320 px AR track record');
await p.evaluate(()=>{closeSheet();go('today')});await p.waitForTimeout(300);ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'320 px AR Today');
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
