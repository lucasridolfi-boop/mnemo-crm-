// ga: DD answer bank — similar answered questions from this deal and past deals (shared words, ≥ 2 and score ≥ .4),
// other deals' names masked, duplicates once, "Use this answer" + Undo, mark on open questions, AI facts, FR / AR words,
// XSS, axe, overflow, scale
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
const seed=()=>{const T=n=>agAdd(todayISO(),n)+'T10:00:00Z';
  S.clients.push({id:'k1',firstname:'Karim',name:'Client',company:'Desert Foods',ints:[]},{id:'b1',firstname:'Bader',name:'Buyer',company:'Gulf Holdings',ints:[]},{id:'k2',firstname:'Lina',name:'Old',company:'Sahara Dates',ints:[]},{id:'b2',firstname:'Sara',name:'Bidder',company:'Atlas',ints:[]});
  S.deals.push({id:'N1',title:'Project Oasis',mandate:'sell',stage:'negotiation',value:1,cur:'USD',contactId:'k1',hist:[],raise:{target:1},ivs:[{id:'b1',st:'dataroom'}],
    qa:[{id:'q1',q:'What is the customer churn rate over the last three years?',by:'b1',st:'open',at:T(-2)},{id:'q2',q:'Who owns the trademarks?',by:'b1',st:'open',at:T(-1)},{id:'q3',q:'Please confirm the auditor name and audit opinion',by:'b1',st:'done',a:'Audited by KPMG, clean opinion.',ans:T(-1),at:T(-3)}]});
  S.deals.push({id:'O1',title:'Project Palm',mandate:'sell',stage:'won',value:1,cur:'USD',contactId:'k2',hist:[],raise:{target:1},ivs:[{id:'b2',st:'offer'}],
    qa:[{id:'o1',q:'Customer churn rate in the last 3 years?',by:'b2',st:'done',a:'Sahara Dates churn was 4% a year; Sara Bidder got the cohort file.',ans:T(-200),at:T(-210)},
      {id:'o2',q:'Churn rate of customers over the past three years',by:'b2',st:'done',a:'Sahara Dates churn was 4% a year; Sara Bidder got the cohort file.',ans:T(-201),at:T(-211)},
      {id:'o3',q:'What is the headcount?',by:'b2',st:'done',a:'42 people.',ans:T(-200),at:T(-210)},
      {id:'o4',q:'Taux de churn des clients sur les trois dernières années ?',by:'b2',st:'done',a:'Environ 4 %.',ans:T(-190),at:T(-195)},
      {id:'o5',q:'Is there any litigation?',by:'b2',st:'open',at:T(-200)}]});
  S.deals.push({id:'N2',title:'Project Cedar',mandate:'sell',stage:'negotiation',value:1,cur:'USD',hist:[],qa:[{id:'n1',q:'Name of the auditor and the audit opinion?',st:'open',at:T(-1)}]});
  save();render(true)};
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;await p.evaluate(seed);
const F=await p.evaluate(()=>{const d=S.deals.find(x=>x.id==='N1'),q=id=>qaOf(d).find(x=>x.id===id);const l=qbFind(d,q('q1'));return{n:l.length,a:l.map(o=>o.a),ids:l.map(o=>o.x.id),tm:qbFind(d,q('q2')).length,fr:qbFind(d,{q:'Quel est le taux de churn des clients ces trois dernières années ?'}).map(o=>o.x.id).join(),cedar:qbFind(S.deals.find(x=>x.id==='N2'),qaOf(S.deals.find(x=>x.id==='N2'))[0]).map(o=>[o.d.id,o.a])}});
ok(F.n===1&&F.ids[0]==='o1'&&F.a[0]==='[…] churn was […] a year; […] got the cohort file.',tag+'similar answers, names and figures of the other deal masked, duplicates once '+JSON.stringify(F.a));
ok(F.fr==='o4',tag+'a French question finds the French answer (accents, plurals) '+F.fr);
ok(F.tm===0,tag+'unrelated question: nothing');ok(F.cedar.length===1&&F.cedar[0][0]==='N1'&&F.cedar[0][1].includes('KPMG'),tag+'answer from another open deal');
// register: mark on open questions only
await p.evaluate(()=>A.qa({dataset:{id:'N1'}}));await p.waitForTimeout(300);
const marks=await p.evaluate(()=>[...document.querySelectorAll('.qa-it')].map(e=>!!e.querySelector('.qa-qbm')).join());
ok(marks==='true,false,false',tag+'mark on the open question with a similar answer '+marks);
let ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe register '+ax.join());
// edit sheet
await p.evaluate(()=>A['qa-ed']({dataset:{id:'N1',q:'q1'}}));await p.waitForTimeout(300);
const E=await p.evaluate(()=>({n:document.querySelectorAll('.qb-c').length,meta:$('.qb-f span').textContent,q:$('.qb-q').textContent}));
ok(E.n===1&&E.meta.startsWith('Project Palm')&&!E.q.includes('Sara'),tag+'edit sheet lists them with deal and date '+E.meta);
ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe answer sheet '+ax.join());ok(await noOverflow(p),tag+'no overflow');
await p.fill('#qa-a','my draft');await p.click('.qb-c [data-a=qb-use]');await p.waitForTimeout(150);
ok(await p.evaluate(()=>$('#qa-a').value.startsWith('[…] churn was […] a year')),tag+'Use puts the answer in the box');
await p.click('#toast button');await p.waitForTimeout(100);ok(await p.evaluate(()=>$('#qa-a').value==='my draft'),tag+'Undo brings back what was typed');
await p.evaluate(()=>closeSheet());errs.push(...p.errs);await p.ctx.close()}
{const p=await open(b,{width:1280,height:900},'en');await p.evaluate(seed);
// AI prompt gets the other deals' answers, masked
const q=await p.evaluate(async()=>{let got='';const old=window.ai;window.ai=async x=>{got=x;return'{"answer":"ok","missing":""}'};A['qa-ed']({dataset:{id:'N1',q:'q1'}});await A['qa-ai']($('[data-a=qa-ai]'));window.ai=old;return got});
ok(/ANSWERS I GAVE ON OTHER DEALS/.test(q)&&q.includes('[…] churn was […] a year')&&!/Sara|Sahara/.test(q),'AI facts: past answers, masked');
// same-deal duplicate: answer then another party asks the same
ok(await p.evaluate(()=>{const d=S.deals.find(x=>x.id==='N1');d.qa.push({id:'q9',q:'Confirm the name of the auditor and the opinion of the audit',st:'open',at:todayISO()});save();const l=qbFind(d,d.qa.find(x=>x.id==='q9'));return l[0]?.x.id==='q3'&&l[0].a==='Audited by KPMG, clean opinion.'}),'same deal: earlier answer offered unmasked');
// XSS
await p.evaluate(()=>{const x='<img src=x onerror="window.__x=1">';const o=S.deals.find(d=>d.id==='O1');o.qa[0].a='churn '+x;o.qa[0].q='Customer churn rate last three years '+x;o.title='P'+x;save();A['qa-ed']({dataset:{id:'N1',q:'q1'}})});await p.waitForTimeout(400);
ok(await p.evaluate(()=>!window.__x&&!document.querySelector('.qb img')),'no HTML injection');
// scale: 400 deals × 30 answered questions
const tm=await p.evaluate(()=>{closeSheet();const W=['revenue','margin','churn','customer','contract','lease','auditor','tax','employee','pension','litigation','trademark','supplier','debt','capex','inventory'];
  for(let i=0;i<400;i++)S.deals.push({id:'s'+i,title:'S'+i,stage:'won',value:1,cur:'USD',hist:[],qa:Array.from({length:30},(_,k)=>({id:'s'+i+'-'+k,q:`What is the ${W[(i+k)%16]} ${W[(i*3+k)%16]} for ${W[k%16]}?`,st:'done',a:'Answer '+k,ans:todayISO(),at:todayISO()}))});save();
  const t0=performance.now();A.qa({dataset:{id:'N1'}});const a=performance.now()-t0;const t1=performance.now();A['qa-ed']({dataset:{id:'N1',q:'q1'}});const e=performance.now()-t1;closeSheet();return{a,e}});
ok(tm.a<600&&tm.e<300,'scale 12 000 answers: register and answer sheet '+JSON.stringify(Object.fromEntries(Object.entries(tm).map(([k,v])=>[k,Math.round(v)]))));
errs.push(...p.errs);await p.ctx.close()}
{const p=await open(b,{width:390,height:844},'ar');await p.emulateMedia({colorScheme:'dark'});await p.evaluate(seed);await p.evaluate(()=>A['qa-ed']({dataset:{id:'N1',q:'q1'}}));await p.waitForTimeout(300);
const ax=await axe(p,'.sheet');ok(!ax.length,'dark AR axe '+ax.join());ok(await noOverflow(p),'dark AR no overflow');
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
