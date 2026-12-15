// eu: tracker data quality — unreachable / no company / duplicates in a tracker, fixed in one sheet
const {chromium}=require('playwright');const {AXE,URL}=require('./lib');
(async()=>{const b=await chromium.launch();const ok=(c,m)=>console.log((c?'PASS ':'FAIL ')+m);const errs=[];
for(const [vp,lang] of [[{width:1280,height:900},'en'],[{width:390,height:844},'fr'],[{width:360,height:740},'ar']]){
const mob=vp.width<500;const p=await(await b.newContext({viewport:vp,isMobile:mob,hasTouch:mob})).newPage();p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());await p.route(/fonts|nominatim|netlify/,r=>r.abort());
await p.goto(URL);await p.waitForTimeout(400);const tag=`[${vp.width} ${lang}] `;
await p.evaluate(l=>{S.cfg.lang=l;saveCfg();const now=new Date().toISOString(),old=agAdd(todayISO(),-5)+'T10:00:00Z';
  S.clients.push({id:'q1',firstname:'Nour',name:'Saad',ints:[],createdAt:now},{id:'q2',firstname:'Omar',name:'Fadel',company:'Fadel Capital',ints:[],createdAt:now},{id:'q3',firstname:'Lina',name:'Haddad',email:'lina@hc.example',ints:[],createdAt:now},
    {id:'q4',firstname:'Karim',name:'Aziz',company:'Aziz Partners',email:'karim@ap.example',ints:[{id:'k1',src:'call',title:'Call',date:old}],createdAt:now},{id:'q5',firstname:'Karim',name:'Aziz',company:'Aziz Partners',phone:'+971 50 111 2222',ints:[],createdAt:now},
    {id:'q6',firstname:'Zed',name:'Out',ints:[],createdAt:now},{id:'q7',firstname:'Fine',name:'Person',company:'OK Co',email:'fine@ok.example',ints:[],createdAt:now});
  S.deals.push({id:'qd',title:'Cedar sale',stage:'lead',value:1e7,cur:'USD',mandate:'sell',stageAt:now,createdAt:now,hist:[],contactId:S.clients[0].id,raise:{target:1e7},
    ivs:[{id:'q1',st:'contacted',at:old},{id:'q2',st:'nda',at:old},{id:'q3',st:'contacted',at:old},{id:'q4',st:'contacted',at:old},{id:'q5',st:'offer',at:old,amt:5e6},{id:'q6',st:'declined',at:old},{id:'q7',st:'nda',at:old}]});
  S.deals.push({id:'qc',title:'Clean deal',stage:'lead',value:1e7,cur:'USD',mandate:'raise',stageAt:now,createdAt:now,hist:[],contactId:S.clients[0].id,raise:{target:1e7},ivs:[{id:'q7',st:'nda',at:old}]});
  save();render(true);A['deal-edit']({dataset:{id:'qd'}})},lang);
await p.waitForTimeout(400);
const q=await p.evaluate(()=>{const r=dqOf(S.deals.find(d=>d.id==='qd'));return{g:r.gaps.map(o=>o.c.id+(o.reach?'R':'')+(o.co?'C':'')).join(),d:r.dups.map(o=>[o.a.id,o.b.id].sort().join('+')).join(),n:r.n,btn:$('.sheet [data-a=dq-open]')?.textContent||'',clean:dqOf(S.deals.find(d=>d.id==='qc')).n}});
ok(q.g==='q1RC,q2R,q3C',tag+'gaps: unreachable / no company, declined ignored: '+q.g);
ok(q.d==='q4+q5',tag+'duplicate inside the tracker: '+q.d);
ok(q.n===4&&/4/.test(q.btn),tag+'tracker button counts 4');ok(q.clean===0,tag+'clean deal: nothing');
await p.click('.sheet [data-a=dq-open]');await p.waitForTimeout(400);
const s1=await p.evaluate(()=>({rows:[...document.querySelectorAll('.dq-r')].map(r=>r.dataset.dq+':'+[...r.querySelectorAll('input')].map(i=>i.dataset.k).join('/')).join(),t:document.querySelector('.sheet h2').textContent.replace(/[⁨⁩]/g,'')}));
ok(s1.rows==='q1:email/phone/company,q2:email/phone,q3:company',tag+'only the missing fields asked: '+s1.rows);
ok(/Cedar sale/.test(s1.t),tag+'title names the deal');
await p.waitForTimeout(700);await p.addScriptTag({content:AXE});
const ax=await p.evaluate(async()=>(await axe.run('.sheet',{runOnly:['wcag2a','wcag2aa']})).violations.map(v=>v.id+':'+v.nodes.length));ok(!ax.length,tag+'axe sheet '+ax.join());
ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&[...document.querySelectorAll('.dq-f .input')].every(i=>i.getBoundingClientRect().right<=innerWidth+1)),tag+'no horizontal overflow');
await p.fill('[data-dq=q1] [data-k=email]','not-an-email');await p.fill('[data-dq=q2] [data-k=phone]','+971 50 123 4567');await p.click('.sheet [data-a=dq-save]');await p.waitForTimeout(300);
ok(await p.evaluate(()=>!person('q2').phone&&$('[data-dq=q1] [data-k=email]').getAttribute('aria-invalid')==='true'),tag+'invalid e-mail: flagged, nothing saved');
await p.fill('[data-dq=q1] [data-k=email]','Nour@Saad.example');await p.fill('[data-dq=q1] [data-k=company]','Saad Holdings');await p.fill('[data-dq=q3] [data-k=company]','Haddad Capital');
await p.click('.sheet [data-a=dq-save]');await p.waitForTimeout(400);
const sv=await p.evaluate(()=>({q1:[person('q1').email,person('q1').company].join('|'),q2:person('q2').phone,q3:person('q3').company,rows:document.querySelectorAll('.dq-r').length,toast:$('#toast')?.textContent||''}));
ok(sv.q1==='nour@saad.example|Saad Holdings'&&sv.q2==='+971 50 123 4567'&&sv.q3==='Haddad Capital',tag+'saved');
ok(sv.rows===0&&/3/.test(sv.toast),tag+'gaps gone, toast 3 profiles');
await p.click('#toast button');await p.waitForTimeout(300);
ok(await p.evaluate(()=>!person('q1').email&&!person('q3').company&&document.querySelectorAll('.dq-r').length===3),tag+'undo restores and the sheet refreshes');
await p.click('.sheet [data-a=dq-merge]');await p.waitForTimeout(400);
const m=await p.evaluate(()=>{const d=S.deals.find(d=>d.id==='qd'),k=person('q5')||person('q4'),x=d.ivs.find(y=>String(y.id)===String(k.id));return{gone:!person('q4')||!person('q5'),st:x.st,amt:x.amt,rows:d.ivs.filter(y=>['q4','q5'].includes(String(y.id))).length,ints:events(k).length,email:k.email,phone:k.phone,dups:document.querySelectorAll('.dq-d').length}});
ok(m.gone&&m.rows===1&&m.st==='offer'&&+m.amt===5e6,tag+'merged: one row, offer and amount kept '+JSON.stringify(m));
ok(m.ints===1&&m.email==='karim@ap.example'&&!!m.phone,tag+'merged: history, e-mail and phone together');ok(m.dups===0,tag+'duplicate gone from the sheet');
await p.evaluate(()=>{S.clients.push({id:'q8',firstname:'Lina',name:'Haddad',company:'Other',email:'l2@x.example',ints:[],createdAt:new Date().toISOString()});const d=S.deals.find(d=>d.id==='qd');d.ivs.push({id:'q8',st:'contacted',at:new Date().toISOString()});save();dqSheet(d)});await p.waitForTimeout(300);
await p.click('.sheet [data-a=dq-no]');await p.waitForTimeout(300);
ok(await p.evaluate(()=>!dqOf(S.deals.find(d=>d.id==='qd')).dups.length&&person('q8')&&person('q3')),tag+'not the same: pair dismissed');
await p.evaluate(()=>{for(const id of['q1','q2','q3'])Object.assign(person(id),{email:id+'@x.example',company:'Co'});save();dqSheet(S.deals.find(d=>d.id==='qd'))});await p.waitForTimeout(300);
ok({en:/All clean/,fr:/Tout est propre/,ar:/كل شيء سليم/}[lang].test(await p.textContent('.sheet')),tag+'all clean message');
await p.click('.sheet [data-a=rz-back]');await p.waitForTimeout(300);ok(await p.isVisible('#rz-qd')&&!await p.$('#rz-qd [data-a=dq-open]'),tag+'back to the deal, button gone');
await p.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
