// audit22: er / es / et / eu — corrupt data, exclusivity lifecycle edge cases, client update, scale
const {chromium}=require('playwright');const {URL}=require('./lib');
(async()=>{const b=await chromium.launch();const ok=(c,m)=>console.log((c?'PASS ':'FAIL ')+m);const errs=[];
const p=await(await b.newContext({viewport:{width:1280,height:900}})).newPage();p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());await p.route(/fonts|nominatim|netlify/,r=>r.abort());
await p.goto(URL);await p.waitForTimeout(400);
const c1=await p.evaluate(()=>{const now=new Date().toISOString(),old=agAdd(todayISO(),-20)+'T10:00:00Z';
  S.clients.push({id:'z1',firstname:'A',name:'One',ints:[],createdAt:now},{id:'z2',firstname:'B',name:'Two',ints:[],createdAt:now},{id:'z3',firstname:'C',name:'Three',ints:[],createdAt:now});
  S.deals.push({id:'zc',title:'Corrupt',stage:'lead',contactId:S.clients[0].id,hist:[],raise:{target:1},excl:'garbage',ivs:[null,{id:'z1',st:'offer',at:old,cb:{pts:[{x:1},null,'ok point']},hold:42,dr:'bad'},{id:'z2',st:'declined',at:old,hold:'x',cb:'bad',dr:{k:'nope'}}]},
    {id:'zd',title:'Corrupt 2',stage:'lead',contactId:S.clients[0].id,hist:[],raise:{target:1},excl:{id:'z1',until:'tomorrow'},ivs:[{id:'z1',st:'offer',at:old},{id:'z2',st:'nda',at:old,hold:'2026-01-01'}]});
  save();render(true);let e='';try{A['deal-edit']({dataset:{id:'zc'}});A['cb-open']({dataset:{id:'zc',p:'z1'}});var pts=[...document.querySelectorAll('.cb-pts li')].map(x=>x.textContent).join('|');A['deal-edit']({dataset:{id:'zd'}});A['dq-open']({dataset:{id:'zd'}});A['dr-open']({dataset:{id:'zc',p:'z2'}});closeSheet();go('today');go('deals');go('people','z1')}catch(x){e=x.message}
  return{e,pts,chase:chaseList().filter(o=>o.d.id==='zd').map(o=>o.x.id).join(),ex:!!exOf(S.deals.find(d=>d.id==='zd'))}});
ok(!c1.e,'corrupt exclusivity / holds / call brief / reasons render '+c1.e);ok(c1.pts==='ok point','call brief keeps only text points: '+c1.pts);
ok(!c1.ex&&c1.chase.includes('z2'),'invalid exclusivity: holds ignored, party chased again '+c1.chase);
await p.evaluate(()=>{const td=todayISO(),old=agAdd(td,-20)+'T10:00:00Z';S.deals.push({id:'ze',title:'Excl',stage:'lead',contactId:S.clients[0].id,hist:[],raise:{target:1},excl:{id:'z1',from:td,until:agAdd(td,20)},ivs:[{id:'z1',st:'offer',at:old},{id:'z2',st:'nda',at:old,hold:td},{id:'z3',st:'dataroom',at:old,hold:td}]});save();A['deal-edit']({dataset:{id:'ze'}})});
await p.waitForTimeout(300);ok(await p.evaluate(()=>!chaseList().some(o=>o.d.id==='ze')),'held parties out of chase');
await p.selectOption('select[data-c=rz-st][data-p=z1]','declined');await p.waitForTimeout(400);
const c2=await p.evaluate(()=>{const d=S.deals.find(d=>d.id==='ze');return{ex:!!d.excl,hold:d.ivs.filter(x=>x.hold).length,chase:chaseList().filter(o=>o.d.id==='ze').map(o=>o.x.id).sort().join(),toast:$('#toast')?.textContent||'',ban:!!$('#rz-ze .ex-b')}});
ok(!c2.ex&&!c2.hold&&c2.chase==='z2,z3'&&!c2.ban,'exclusive party declined: exclusivity ended, 2 back in chase');ok(/2/.test(c2.toast),'toast says so: '+c2.toast);
await p.evaluate(()=>{const d=S.deals.find(d=>d.id==='ze'),td=todayISO();d.ivs.find(x=>x.id==='z1').st='offer';d.excl={id:'z1',from:td,until:agAdd(td,20)};d.ivs.filter(x=>x.id!=='z1').forEach(x=>x.hold=td);save();A['bs-new']({dataset:{id:'ze'}})});await p.waitForTimeout(300);
await p.evaluate(()=>{document.querySelectorAll('[data-bs]').forEach(x=>{x.checked=x.dataset.bs==='z1'});$('#bs-st').value='declined';A['bs-go']({dataset:{id:'ze'}})});await p.waitForTimeout(300);
const c3=await p.evaluate(()=>({ex:!!S.deals.find(d=>d.id==='ze').excl,t:$('#toast')?.textContent||''}));ok(!c3.ex&&/Exclusivity ended/.test(c3.t),'bulk decline ends exclusivity');
await p.click('#toast button');await p.waitForTimeout(300);
ok(await p.evaluate(()=>{const d=S.deals.find(d=>d.id==='ze');return d.excl?.id==='z1'&&d.ivs.find(x=>x.id==='z1').st==='offer'&&d.ivs.filter(x=>x.hold).length===2}),'undo restores exclusivity and holds');
await p.evaluate(()=>{S.clients=S.clients.filter(c=>c.id!=='z1');save()});
ok(await p.evaluate(()=>!exOf(S.deals.find(d=>d.id==='ze'))&&chaseList().filter(o=>o.d.id==='ze').length===2),'exclusive person deleted: others chased again');
await p.evaluate(()=>{const td=todayISO();S.clients.push({id:'z9',firstname:'Nine',name:'X',ints:[],createdAt:new Date().toISOString()});S.deals.push({id:'zx',title:'Expired excl',stage:'lead',contactId:S.clients[0].id,hist:[],raise:{target:1},excl:{id:'z9',from:agAdd(td,-90),until:agAdd(td,-40)},ivs:[{id:'z9',st:'offer',at:agAdd(td,-90)+'T10:00:00Z'}]});save();closeSheet();go('today')});await p.waitForTimeout(400);
ok(await p.evaluate(()=>/Expired excl/.test(document.body.innerText)&&exList().some(d=>d.id==='zx')),'expired 40 days ago and not ended: still on Today');
const c6=await p.evaluate(()=>{const d=S.deals.find(d=>d.id==='zx');d.mandate='sell';return cuFacts(d)});ok(/Exclusivity: granted to one buyer/.test(c6)&&!/Nine/.test(c6),'client update: exclusivity, no name');
const c7=await p.evaluate(async()=>{const r=[];await trackerImport(new File(['PK'],'x.xlsx'),'zx');r.push($('#toast')?.textContent);await trackerImport(new File([''],'e.csv'),'zx');r.push($('#toast')?.textContent);await trackerImport(new File(['a,b\n'],'h.csv'),'zx');r.push($('#toast')?.textContent);return r});
ok(c7.every(x=>/No rows|could not be read/.test(x||'')),'broken / empty files: clear message');
const c8=await p.evaluate(()=>{const now=new Date().toISOString();for(let i=0;i<1500;i++)S.clients.push({id:'s'+i,firstname:'P'+i,name:'N'+(i%700),email:i%3?'':'p'+i+'@x.example',ints:[],createdAt:now});
  S.deals.push({id:'zs',title:'Scale',stage:'lead',contactId:S.clients[0].id,hist:[],raise:{target:1},ivs:Array.from({length:200},(_,i)=>({id:'s'+i,st:i%5?'contacted':'declined',at:now,dr:i%10?undefined:{k:'price',note:'',at:now}}))});save();
  const t0=performance.now();A['deal-edit']({dataset:{id:'zs'}});const t1=performance.now();A['dq-open']({dataset:{id:'zs'}});const t2=performance.now();return{deal:Math.round(t1-t0),dq:Math.round(t2-t1)}});
ok(c8.deal<800&&c8.dq<800,'scale: deal sheet '+c8.deal+' ms, data quality '+c8.dq+' ms');
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
