// audit29: ga / gb / gc / gd — answer bank refreshed when a deal is replaced by another of the same shape, old won deals
// never invoiced left out of the forecast, the yearly target kept by backup / restore, dictation stopped when the sheet
// closes, memorandum with a deleted client and no firm, backup round trip (memorandum, feedback questions), scale
const {chromium}=require('playwright');const {open,ok}=require('./lib');
const seed=()=>{const D=n=>agAdd(todayISO(),n),T=n=>D(n)+'T10:00:00Z';
  S.clients.push({id:'k1',firstname:'Karim',name:'Client',company:'Desert Foods',ints:[]},{id:'b1',firstname:'Bader',name:'Buyer',ints:[]});
  S.deals.push({id:'A1',title:'Old',mandate:'sell',stage:'won',value:1,cur:'USD',hist:[],qa:[{id:'x',q:'What is the customer churn rate?',st:'done',a:'Old answer.',ans:T(-100)}]});
  S.deals.push({id:'N1',title:'Project Oasis',mandate:'sell',stage:'negotiation',value:1,cur:'USD',contactId:'k1',hist:[],raise:{target:1},ivs:[{id:'b1',st:'dataroom'}],qa:[{id:'q',q:'Customer churn rate please?',st:'open',at:T(0)}],im:{summary:'Sum.'}});
  S.deals.push({id:'W1',title:'Won long ago',mandate:'sell',stage:'won',stageAt:T(-800),value:1e7,cur:'USD',hist:[],fee:{kind:'fixed',fixed:50000}},{id:'W2',title:'Won recently',mandate:'sell',stage:'won',stageAt:T(-30),value:1e7,cur:'USD',hist:[],fee:{kind:'fixed',fixed:20000}});
  save();render(true)};
(async()=>{const b=await chromium.launch();let errs=[];
{const p=await open(b,{width:1280,height:900},'en');await p.evaluate(seed);
// answer bank: replace A1 by a same-shape deal with another answer
const Q=await p.evaluate(()=>{const d=S.deals.find(x=>x.id==='N1'),q=d.qa[0];const a=qbFind(d,q)[0]?.a;S.deals=S.deals.filter(x=>x.id!=='A1');S.deals.unshift({id:'A2',title:'New',mandate:'sell',stage:'won',value:1,cur:'USD',hist:[],qa:[{id:'y',q:'What is the customer churn rate?',st:'done',a:'New answer.',ans:todayISO()}]});save();return[a,qbFind(d,q)[0]?.a]});
ok(Q[0]==='Old answer.'&&Q[1]==='New answer.','answer bank refreshed when a deal is replaced '+JSON.stringify(Q));
// forecast: won long ago and never invoiced is not "to invoice"
ok(await p.evaluate(()=>feeFc(S.deals.filter(d=>/^W/.test(d.id))).toBill===20000),'old won deals left out of "won and not invoiced"');
// backup keeps the yearly target, memorandum and questions
const B=await p.evaluate(async()=>{S.cfg.feeGoal=123000;saveCfg();let blob;const od=window.download;window.download=(n,txt)=>{blob=txt};A.backup();window.download=od;window.confirm=()=>true;
  S.clients=[];S.deals=[];delete S.cfg.feeGoal;await restore(new File([blob],'b.json'));const d=S.deals.find(x=>x.id==='N1');return{g:S.cfg.feeGoal,im:d?.im?.summary,qa:d?.qa?.length}});
ok(B.g===123000&&B.im==='Sum.'&&B.qa===1,'backup keeps the yearly target, memorandum and questions '+JSON.stringify(B));
// dictation stops when the sheet closes
const M=await p.evaluate(()=>{let stopped=0;window.webkitSpeechRecognition=window.SpeechRecognition=class{start(){}stop(){stopped++;this.onend&&this.onend()}};
  A['fb-open']({dataset:{id:'N1'}});A['fb-new']({dataset:{id:'N1'}});A['fb-mic']($('[data-a=fb-mic]'));const on=FBV.on;closeSheet();return{on,stopped,after:FBV.on}});
ok(M.on&&M.stopped===1&&!M.after,'dictation stopped when the sheet closes '+JSON.stringify(M));
// memorandum: client deleted, no firm
const H=await p.evaluate(()=>{S.clients=S.clients.filter(c=>c.id!=='k1');S.cfg.me=null;save();const d=S.deals.find(x=>x.id==='N1');try{imSheet(d);closeSheet();return imHtml(d)}catch(e){return'ERR '+e.message}});
ok(!H.startsWith('ERR')&&H.includes('<h1>Project Oasis</h1>')&&!H.includes('Prepared by'),'memorandum without client or firm');
// scale
const tm=await p.evaluate(()=>{const D=n=>agAdd(todayISO(),n);for(let i=0;i<2000;i++)S.clients.push({id:'q'+i,firstname:'Q',name:''+i,ints:[]});
  for(let i=0;i<400;i++)S.deals.push({id:'s'+i,title:'S'+i,stage:i%3?'negotiation':'won',stageAt:D(-i)+'T10:00:00Z',closeDate:D(i),value:1e7,cur:'USD',hist:[],raise:{target:1},fee:{kind:'pct',pct:2,inv:[{id:'i'+i,amt:1000,date:D(-i),paid:i%2===0,paidAt:D(-i)}]},ivs:Array.from({length:20},(_,k)=>({id:'q'+((i*7+k)%2000),st:'dataroom'})),
    qa:Array.from({length:20},(_,k)=>({id:'s'+i+'-'+k,q:'Question about topic '+(k%7)+' and item '+(i%13),st:k%2?'done':'open',a:k%2?'A':'',at:D(-1)})),im:{summary:'x'}});save();
  const time=f=>{const t0=performance.now();f();return performance.now()-t0};const r={deals:time(()=>go('deals')),deal:time(()=>A['deal-edit']({dataset:{id:'s1'}})),qa:time(()=>A.qa({dataset:{id:'s1'}})),im:time(()=>imSheet(S.deals.find(x=>x.id==='s1')))};closeSheet();return r});
ok(tm.deals<1500&&tm.deal<800&&tm.qa<800&&tm.im<200,'scale 2000 × 400 with fees, questions and memoranda: '+JSON.stringify(Object.fromEntries(Object.entries(tm).map(([k,v])=>[k,Math.round(v)]))));
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
