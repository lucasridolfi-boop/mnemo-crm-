// hl: confidential notes — toggle on the timeline (badge, Undo), full text only on the person's timeline, a dated stub
// everywhere else (events, last contact kept), absent from the AI dossier, CSV export, search, mention links and the
// "my voice" samples; ai() redacts any stretch of a confidential note from the prompt and the system text
const {chromium}=require('playwright');const {VPS,open,axe,ok}=require('./lib');
const SECRET='Founder going through a divorce, wants to sell before the settlement';
const seed=S0=>{S.deals.length=0;S.clients.length=0;const td=todayISO();
  S.clients.push({id:'k1',firstname:'Karim',name:'Haddad',company:'Oasis',ints:[{id:'n1',src:'note',title:'Private context',date:agAdd(td,-1)+'T10:00',tr:S0,sum:'',conf:true},{id:'n2',src:'call',title:'Intro call',date:agAdd(td,-5)+'T10:00',tr:'Talked about the logistics market in Dubai.',sum:''},{id:'n3',src:'email',title:'Sent',date:agAdd(td,-6)+'T10:00',tr:S0+' (sent)',out:true,conf:true}],tasks:[]});
  save();render(true)};
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;await p.evaluate(seed,SECRET);
const E=await p.evaluate(()=>{const c=person('k1'),e=events(c).find(x=>x.id==='n1');return{title:e.title,text:e.text,conf:e.conf,last:isoDay(lastTouch(c))===agAdd(todayISO(),-1),full:evFull(c).find(x=>x.id==='n1').text.length>10}});
ok(E.title===''&&E.text===''&&E.conf&&E.last&&E.full,tag+'stub in events, last contact kept, full in evFull '+JSON.stringify(E));
// timeline
await p.evaluate(()=>{go('people','k1');render()});await p.waitForTimeout(300);
const T=await p.evaluate(s=>({txt:document.body.innerHTML.includes(s.slice(0,30)),badge:document.querySelectorAll('.conf-chip').length,btn:document.querySelectorAll('[data-a=ev-conf][aria-pressed=true]').length}),SECRET);
ok(T.txt&&T.badge===2&&T.btn===2,tag+'timeline shows text and badge '+JSON.stringify(T));
let ax=await axe(p,'main');ok(!ax.length,tag+'axe '+ax.join());
// outbound paths
const O=await p.evaluate(async s=>{const k=s.slice(0,20),c=person('k1');let csv='';const od=window.download;window.download=(n,txt)=>{csv+=txt};try{A['csv-export'](null,[c])}catch(e){}window.download=od;
  const dos=String(dossier(c,8000)||''),srch=localSearch('divorce',S.clients).length,voice=myVoice().some(v=>v.includes(k));
  return{dos:dos.includes(k),dosOther:dos.includes('logistics market'),csv:csv.includes(k),srch,voice}},SECRET);
ok(!O.dos&&O.dosOther&&!O.csv&&O.srch===0&&!O.voice,tag+'kept out of dossier, CSV, search, voice '+JSON.stringify(O));
// ai() safety net
const R=await p.evaluate(async s=>{let sent='';const of=window.fetch;window.fetch=async(u,o)=>{sent=o.body;return new Response(JSON.stringify({content:[{type:'text',text:'ok'}]}),{status:200,headers:{'Content-Type':'application/json'}})};
  try{await ai('Summarize: '+s.slice(0,40)+' and more. Also '+s,{system:'ctx '+s})}catch(e){}window.fetch=of;return{leak:sent.includes(s.slice(0,24)),has:sent.includes('Summarize')&&sent.includes('[…]')}},SECRET);
ok(!R.leak&&R.has,tag+'ai() redacts confidential text '+JSON.stringify(R));
ok(await p.evaluate(()=>confRedact('nothing secret here')==='nothing secret here'),tag+'redaction leaves other text alone');
// toggle off + undo
await p.click('[data-a=ev-conf][data-e=n1]');await p.waitForTimeout(200);
ok(await p.evaluate(()=>!person('k1').ints[0].conf&&events(person('k1'))[0].text.length>10),tag+'no longer confidential');
await p.evaluate(()=>$('#toast button').click());await p.waitForTimeout(200);
ok(await p.evaluate(()=>person('k1').ints[0].conf===true&&events(person('k1'))[0].text===''),tag+'undo');
// mark a normal note confidential
await p.click('[data-a=ev-conf][data-e=n2]');await p.waitForTimeout(200);
ok(await p.evaluate(()=>person('k1').ints[1].conf===true&&!String(dossier(person('k1'),8000)).includes('logistics market')),tag+'mark confidential');
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
