// er: import a buyer / investor list (Excel or CSV) into a deal's tracker
const {chromium}=require('playwright');const {AXE,URL}=require('./lib');
const F=__dirname+'/fixtures/';
(async()=>{const b=await chromium.launch();const ok=(c,m)=>console.log((c?'PASS ':'FAIL ')+m);const errs=[];
for(const [vp,lang] of [[{width:1280,height:900},'en'],[{width:390,height:844},'fr'],[{width:360,height:740},'ar']]){
const mob=vp.width<500;const p=await(await b.newContext({viewport:vp,isMobile:mob,hasTouch:mob})).newPage();p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());await p.route(/fonts|nominatim|netlify/,r=>r.abort());
await p.goto(URL);await p.waitForTimeout(400);const tag=`[${vp.width} ${lang}] `;
await p.evaluate(l=>{S.cfg.lang=l;saveCfg();const now=new Date().toISOString(),old=agAdd(todayISO(),-10)+'T09:00:00Z';
  S.clients.push({id:'e1',firstname:'Amira',name:'Haddad',company:'Gulf Capital',email:'amira@gulfcap.example',ints:[],createdAt:now},{id:'e2',firstname:'Omar',name:'Nasser',company:'Nasser Holdings',ints:[],createdAt:now});
  S.deals.push({id:'fd',title:'Falcon sale',stage:'lead',value:1e7,cur:'USD',mandate:'sell',stageAt:now,createdAt:now,hist:[],contactId:S.clients[0].id,raise:{target:1e7},ivs:[{id:'e2',st:'nda',at:old,amt:'',hist:[{st:'nda',at:old}]}]});
  S.deals.push({id:'rd',title:'Seed round',stage:'lead',value:5e6,cur:'USD',mandate:'raise',stageAt:now,createdAt:now,hist:[],contactId:S.clients[0].id,raise:{target:5e6},ivs:[]});
  save();render(true);A['deal-edit']({dataset:{id:'fd'}})},lang);
await p.waitForTimeout(400);
if(lang==='en'){
  const u=await p.evaluate(()=>({st:['NDA signed','nda sent','Signé','NDA non signé','IOI received','LOI','Passed','not interested','VDR access','In DD','Teaser sent','Contacted','gibberish','','Déclin'].map(ivStMap),
    am:['2.5m','$3M','500k','1 500 000','2,5 M€','AED 10mn','1,500,000','4000000','abc','1.500.000','2bn'].map(amtParse)}));
  ok(u.st.join()==='nda,ndasent,nda,ndasent,offer,offer,declined,declined,dataroom,dataroom,contacted,contacted,,,declined',tag+'status mapping: '+u.st.join());
  ok(u.am.join()==='2500000,3000000,500000,1500000,2500000,10000000,1500000,4000000,,1500000,2000000000',tag+'amount parsing: '+u.am.join());
}
ok(await p.isVisible('.sheet .rz-imp'),tag+'"Import a list" in the tracker');
const n0=await p.evaluate(()=>S.clients.length);
await p.setInputFiles('.sheet [data-c=rzi-file]',F+'buyers.xlsx');await p.waitForTimeout(600);
const sh=await p.evaluate(()=>({title:(document.querySelector('.sheet h2')?.textContent||'').replace(/[⁨⁩]/g,''),map:IMP.map.join(),head:IMP.head.join('|'),rows:IMP.rows.length,sum:$('#imp-sum')?.textContent||''}));
ok(sh.head==='Name|Company|Email|Status|Ticket'&&sh.rows===6,tag+'xlsx read, title row skipped: '+sh.head+' '+sh.rows);
ok(sh.map==='full,company,email,ivst,ivamt',tag+'columns guessed incl. status and amount: '+sh.map);
ok(/Falcon sale/.test(sh.title),tag+'sheet title names the deal: '+sh.title.slice(0,60));
ok(/4/.test(sh.sum)&&/1/.test(sh.sum)&&/3/.test(sh.sum),tag+'summary: 4 to add, 1 to update, 3 new: '+sh.sum.slice(0,120));
const exp={en:/1 status not recognised/,fr:/1 statut non reconnu/,ar:/حالة واحدة غير معروفة/}[lang];ok(exp.test(sh.sum),tag+'unrecognised status flagged');
const lea=await p.evaluate(()=>impBuild().fresh.find(c=>/Léa/.test(c.firstname)));ok(lea&&lea.company==='Léa Martin & Co',tag+'inline string + entities: '+JSON.stringify(lea).slice(0,90));
ok(await p.evaluate(()=>impBuild().dups.some(o=>o.ex.id==='e1'&&o.c.company==='Gulf Capital')),tag+'rich-text e-mail read, Amira matched');
await p.waitForTimeout(800);await p.addScriptTag({content:AXE});
const ax=await p.evaluate(async()=>(await axe.run('.sheet',{runOnly:['wcag2a','wcag2aa']})).violations.map(v=>v.id+':'+v.nodes.length));ok(!ax.length,tag+'axe import sheet '+ax.join());
ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),tag+'no horizontal overflow');
await p.click('.sheet [data-a=imp-go]');await p.waitForTimeout(600);
const r=await p.evaluate(()=>{const d=S.deals.find(x=>x.id==='fd'),by=n=>{const c=S.clients.find(c=>fn(c)===n);return c&&d.ivs.find(x=>String(x.id)===String(c.id))};
  return{n:S.clients.length,am:by('Amira Haddad'),om:by('Omar Nasser'),ka:by('Karim Taleb'),le:by('Léa Martin'),ze:by('Zed Nobody'),len:d.ivs.length,toast:$('#toast')?.textContent||'',open:!!$('#rz-fd'),noKey:S.clients.every(c=>!('ivst'in c)&&!('ivamt'in c))}});
ok(r.n===n0+3,tag+'3 new people created ('+(r.n-n0)+')');
ok(r.am?.st==='nda'&&+r.am.amt===2500000,tag+'existing Amira (matched by e-mail) added: NDA signed, 2.5m');
ok(r.om?.st==='offer'&&+r.om.amt===4000000&&r.om.hist.length===2,tag+'Omar already tracked: moved to offer with amount and history');
ok(r.ka?.st==='declined'&&r.le?.st==='contacted'&&r.ze?.st==='contacted',tag+'Passed → declined, Teaser → contacted, unknown → contacted');
ok(r.len===5,tag+'tracker has 5 rows');ok(r.noKey,tag+'status/amount not stored on people');
ok(r.open,tag+'deal reopens on the tracker');
ok(/4/.test(r.toast)&&/1/.test(r.toast),tag+'toast: '+r.toast.slice(0,100));
await p.click('#toast button');await p.waitForTimeout(400);
const u=await p.evaluate(()=>({n:S.clients.length,iv:S.deals.find(x=>x.id==='fd').ivs.map(x=>x.id+':'+x.st).join()}));
ok(u.n===n0&&u.iv==='e2:nda',tag+'Undo restores people and tracker '+u.iv);
await p.evaluate(()=>A['deal-edit']({dataset:{id:'rd'}}));await p.waitForTimeout(400);
await p.setInputFiles('.sheet [data-c=rzi-file]',F+'investors.csv');await p.waitForTimeout(500);
const s2=await p.evaluate(()=>({map:IMP.map.join(),t:document.querySelector('.sheet')?.textContent.slice(0,120)}));
ok(s2.map==='full,email,ivst,ivamt',tag+'CSV ; with French headers: '+s2.map);
ok({en:/Import investors/,fr:/Importer des investisseurs/,ar:/استيراد مستثمرين/}[lang].test(s2.t),tag+'raise wording: investors');
await p.click('.sheet [data-a=imp-dup][data-k=fill]');await p.waitForTimeout(200);
ok(await p.evaluate(()=>IMP.deal==='rd'&&!!$('#imp-sum')),tag+'still in tracker mode after choosing fill');
await p.click('.sheet [data-a=imp-go]');await p.waitForTimeout(500);
const r2=await p.evaluate(()=>{const d=S.deals.find(x=>x.id==='rd');return d.ivs.map(x=>fn(person(x.id))+':'+x.st+':'+x.amt).sort().join('|')});
ok(r2==='Amira Haddad:dataroom:3000000|Nadia Saleh:ndasent:1500000',tag+'raise tracker: '+r2);
await p.setInputFiles('.sheet [data-c=rzi-file]',{name:'old.xls',mimeType:'application/vnd.ms-excel',buffer:Buffer.from('xx')});await p.waitForTimeout(300);
ok(/xlsx/.test(await p.evaluate(()=>$('#toast')?.textContent||'')),tag+'.xls → save as .xlsx message');
await p.setInputFiles('.sheet [data-c=rzi-file]',F+'buyers.xlsx');await p.waitForTimeout(500);
await p.click('.sheet .sheet-f [data-a=deal-edit]');await p.waitForTimeout(300);ok(await p.isVisible('#rz-rd'),tag+'Cancel returns to the deal');
await p.evaluate(()=>{IMP.deal=''});const plain=await p.evaluate(async()=>{await importContacts(new File(['First name,Last name,Status\nA,B,NDA'],'p.csv'));return{t:IMP.map.join(),o:[...document.querySelectorAll('[data-c=imp-map] option')].some(o=>o.value==='ivst')}});
ok(plain.t==='firstname,name,'&&!plain.o,tag+'people import unchanged: '+plain.t);
await p.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
