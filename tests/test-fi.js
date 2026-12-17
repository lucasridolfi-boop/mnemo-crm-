// fi: NDA expiry — process term + per-party date, month arithmetic, Today section, tracker block/warning/row links, sheet
// (save / guard / reset), calendar, warning when moving an expired party to the data room, merge, corrupt data, XSS
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
const seed=()=>{const td=todayISO(),ago=n=>agAdd(td,-n)+'T10:00:00Z',H=(n,...more)=>[{st:'contacted',at:ago(n+5)},{st:'nda',at:ago(n)},...more];
  S.clients.push(...['n1','n2','n3','n4','n5','n6'].map((id,i)=>({id,firstname:['Ali','Bea','Cem','Dov','Eli','Fay'][i],name:'Test',ints:[]})),{id:'nX',firstname:'<img src=x onerror=window.__x=1>',name:'X',ints:[]});
  S.deals.push({id:'N1',title:'Project Nile',stage:'qualified',value:1,cur:'USD',hist:[],raise:{target:1},ndaTerm:12,ivs:[
    {id:'n1',st:'dataroom',at:ago(300),hist:H(350,{st:'dataroom',at:ago(300)})},
    {id:'n2',st:'nda',at:ago(400),hist:H(400)},
    {id:'n3',st:'nda',at:ago(30),hist:H(30)},
    {id:'n4',st:'declined',at:ago(20),hist:H(400,{st:'declined',at:ago(20)})},
    {id:'n5',st:'contacted',at:ago(5),hist:[{st:'contacted',at:ago(5)}]},
    {id:'n6',st:'nda',at:ago(10),hist:H(10),ndaEnd:agAdd(td,3)}]});
  S.deals.push({id:'N2',title:'Closed one',stage:'won',value:1,hist:[],raise:{target:1},ndaTerm:12,ivs:[{id:'n2',st:'offer',hist:H(400)}]});
  S.deals.push({id:'NZ',title:'Corrupt',stage:'lead',value:1,hist:[],raise:{target:1},ndaTerm:'abc',ivs:[{id:'n1',st:'nda',hist:'x',ndaEnd:'x'},{id:'nX',st:'nda',at:ago(370),hist:H(370),ndaEnd:agAdd(td,5)}]});
  save();render(true)};
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;
await p.evaluate(seed);
ok(await p.evaluate(()=>nxAddM('2026-01-31',1)==='2026-02-28'&&nxAddM('2024-02-29',12)==='2025-02-28'&&nxAddM('2026-11-15',3)==='2027-02-15'),tag+'month arithmetic clamps to the end of month');
ok(await p.evaluate(()=>{const d=S.deals.find(x=>x.id==='NZ');return nxTerm(d)===0&&nxEnd(d,d.ivs[0])===''}),tag+'corrupt term / date / history ignored');
await p.evaluate(()=>go('today'));await p.waitForTimeout(400);
const T=await p.evaluate(()=>{const h=[...document.querySelectorAll('.section-h h2')].find(e=>e.textContent===t('NDAs expiring'));const sec=h?.closest('.section');return{has:!!h,rows:sec?[...sec.querySelectorAll('[data-a=nx-open]')].map(e=>e.dataset.p):[],txt:sec?.textContent||''}});
ok(T.has&&T.rows.join()==='n2,n6,nX,n1',tag+'Today: expired first, then soonest; declined, closed deals and unsigned left out '+T.rows.join());
ok(T.txt.includes(await p.evaluate(()=>t('share nothing more')))&&T.txt.includes(await p.evaluate(()=>t('NDA expires in {n} days',{n:3}))),tag+'Today wording');
ok(await p.evaluate(()=>!window.__x&&!document.querySelector('.section img[src=x]')),tag+'names escaped on Today');
let ax=await axe(p,'.section');ok(!ax.length,tag+'axe Today '+ax.join());ok(await noOverflow(p),tag+'no overflow Today');
// tracker
await p.evaluate(()=>A['fn-open']({dataset:{id:'N1'}}));await p.waitForTimeout(400);
const R=await p.evaluate(()=>({sel:$('#rz-N1 [data-c=nx-term]')?.value,warn:$('#rz-N1 .nx-b .tm-warn')?.textContent||'',links:[...document.querySelectorAll('#rz-N1 [data-a=nx-open]')].map(e=>e.dataset.p),until:t('NDA until {d}',{d:fmtDate(nxAddM(agAdd(todayISO(),-30),12))})}));
ok(R.sel==='12',tag+'term select shows 12 months');
ok(R.warn===await p.evaluate(()=>t('1 NDA has expired: share nothing more with this party until it is renewed.')),tag+'expired warning in the tracker (declined party not counted)');
ok(R.links.sort().join()==='n1,n2,n3,n4,n6',tag+'NDA link on signed rows only '+R.links.join());
ok(await p.evaluate(u=>[...document.querySelectorAll('#rz-N1 [data-a=nx-open][data-p=n3]')].some(e=>e.textContent===u),R.until),tag+'far expiry shows NDA until date');
ax=await axe(p,'#rz-N1');ok(!ax.length,tag+'axe tracker '+ax.join());ok(await noOverflow(p),tag+'no overflow tracker');
await p.selectOption('#rz-N1 [data-c=nx-term]','24');await p.waitForTimeout(300);
ok(await p.evaluate(()=>S.deals.find(d=>d.id==='N1').ndaTerm===24&&!$('#rz-N1 .nx-b .tm-warn')),tag+'longer term clears the warning');
await p.selectOption('#rz-N1 [data-c=nx-term]','');await p.waitForTimeout(300);
ok(await p.evaluate(()=>!('ndaTerm' in S.deals.find(d=>d.id==='N1'))&&document.querySelectorAll('#rz-N1 [data-a=nx-open]').length===1),tag+'no term → only the party with its own date');
await p.selectOption('#rz-N1 [data-c=nx-term]','12');await p.waitForTimeout(300);
// warning when moving an expired party forward
await p.selectOption('#rz-N1 [data-c=rz-st][data-p=n2]','dataroom');await p.waitForTimeout(300);
ok(await p.evaluate(()=>$('#toast')?.textContent.includes(t('The NDA with {name} has expired. Renew it before sharing more.',{name:fn(person('n2'))}))),tag+'moving an expired party to the data room warns');
// calendar
const C=await p.evaluate(()=>calOf(S.deals.find(d=>d.id==='N1')).filter(x=>x.k==='nx').map(x=>x.st).join());
ok(C.split(',').length===5&&C.split(',').filter(x=>x==='late').length===1&&C.includes('done'),tag+'calendar: one entry per signed party, expired active one late, declined done '+C);
// sheet
await p.evaluate(()=>A['nx-open']({dataset:{id:'N1',p:'n3'}}));await p.waitForTimeout(300);
ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe sheet '+ax.join());ok(await noOverflow(p),tag+'no overflow sheet');
await p.fill('#nx-d',await p.evaluate(()=>agAdd(todayISO(),-60)));await p.click('.sheet [data-a=nx-save]');await p.waitForTimeout(200);
ok(await p.evaluate(()=>!('ndaEnd' in S.deals.find(d=>d.id==='N1').ivs[2])&&$('#toast').textContent===t('The expiry must be after the signature.')),tag+'date before signature refused');
await p.fill('#nx-d',await p.evaluate(()=>agAdd(todayISO(),20)));await p.click('.sheet [data-a=nx-save]');await p.waitForTimeout(400);
ok(await p.evaluate(()=>S.deals.find(d=>d.id==='N1').ivs[2].ndaEnd===agAdd(todayISO(),20)&&!!$('#rz-N1')),tag+'own date saved, back to the tracker');
await p.evaluate(()=>A['nx-open']({dataset:{id:'N1',p:'n3'}}));await p.waitForTimeout(200);
ok(await p.evaluate(()=>!!$('.sheet [data-a=nx-reset]')),tag+'reset offered for an own date');
await p.click('.sheet [data-a=nx-reset]');await p.waitForTimeout(300);
ok(await p.evaluate(()=>!('ndaEnd' in S.deals.find(d=>d.id==='N1').ivs[2])),tag+'reset to the process term');
await p.evaluate(()=>A['nx-open']({dataset:{id:'N1',p:'n3'}}));await p.waitForTimeout(200);await p.click('.sheet [data-a=nx-save]');await p.waitForTimeout(200);
ok(await p.evaluate(()=>!('ndaEnd' in S.deals.find(d=>d.id==='N1').ivs[2])),tag+'saving the term date keeps no override');
// merge
ok(await p.evaluate(()=>{const a={id:'m1',title:'M',stage:'lead',hist:[],raise:{target:1},ivs:[{id:'n1',st:'nda'}]},z={id:'m2',title:'M',stage:'lead',hist:[],raise:{target:1},ndaTerm:18,ivs:[{id:'n1',st:'nda',ndaEnd:'2030-01-01'}]};S.deals.push(a,z);mergeDeals(a,z);return a.ndaTerm===18&&a.ivs.find(x=>x.id==='n1').ndaEnd==='2030-01-01'}),tag+'merge keeps the term and own dates');
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
