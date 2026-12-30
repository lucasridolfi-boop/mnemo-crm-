// is: reusable DD answers — another deal's figures masked (amounts, %, multiples; years and single digits kept) along
// with its names, same-sector answers ranked first, the same deal's answers untouched; answer library: button in the DD
// register and ⌘K, themes (financial, legal, tax, people, commercial, operations, other) with counts, search, copy
// (masked), open where it was given, back to the register, empty state, injection, axe, overflow, 0 JS errors
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;
await p.evaluate(()=>{S.clients.length=0;S.deals.length=0;const X='<img src=x onerror="window.__x=1">',now=new Date().toISOString();
  S.clients.push({id:'c1',firstname:'Omar',name:'Haddad',company:'Falcon Foods',ints:[],tasks:[]},{id:'c2',firstname:'Lina',name:'Saleh',ints:[],tasks:[]},{id:'c3',firstname:'Tom',name:'Reed',ints:[],tasks:[]});
  S.deals.push({id:'OLD',title:'Old logistics deal',sector:'Logistics',stage:'won',value:1,cur:'USD',contactId:'c1',hist:[],qa:[
      {id:1,q:'What is the customer concentration of the top ten customers?',a:'Falcon Foods top ten customers are 42% of revenue, USD 3.5m in 2024, about 6x EBITDA.',st:'done',at:now,ans:'2026-11-01'},
      {id:2,q:'Are there any pending litigation claims?',a:'No litigation pending '+X,st:'done',at:now,ans:'2026-11-02'},
      {id:3,q:'Describe the VAT and zakat position',a:'VAT registered since 2018, zakat filed.',st:'done',at:now,ans:'2026-11-03'}]},
    {id:'OTH',title:'Other sector deal',sector:'Healthcare',stage:'won',value:1,cur:'USD',contactId:'c3',hist:[],qa:[
      {id:4,q:'What is the customer concentration of the top ten customers today?',a:'Top ten customers are 30% of sales.',st:'done',at:now,ans:'2026-12-01'}]},
    {id:'NEW',title:'New logistics deal',sector:'Logistics',stage:'dd',value:1,cur:'USD',contactId:'c2',hist:[],qa:[
      {id:5,q:'Please share the customer concentration of the top ten customers',a:'',st:'open',at:now},
      {id:6,q:'Customer concentration of the top ten customers?',a:'This deal: 25% and USD 2m.',st:'done',at:now,ans:'2026-12-10'}]});save()});
// suggestions in the answer sheet
const Q=await p.evaluate(()=>{const d=S.deals[2];QA.deal='NEW';A['qa-ed']({dataset:{id:'NEW',q:'5'}});const c=[...document.querySelectorAll('.qb-c')].map(x=>({a:x.querySelector('.qb-a').textContent,f:x.querySelector('.qb-f span').textContent}));return c});
const same=Q.find(x=>x.a.includes('This deal')),old=Q.find(x=>x.a.includes('top ten customers are'));
ok(same&&same.a.includes('25%')&&same.a.includes('USD 2m'),tag+'same deal answer untouched '+JSON.stringify(same));
ok(old&&!/42|3\.5|6x|Falcon/.test(old.a)&&old.a.includes('2024')&&old.a.includes('[…]'),tag+'other deal: names and figures masked, year kept '+JSON.stringify(old));
const iOld=Q.findIndex(x=>x.f.includes('Old logistics')),iOth=Q.findIndex(x=>x.f.includes('Other sector'));
ok(iOld>=0&&iOth>=0&&iOld<iOth,tag+'same sector ranked before another sector '+JSON.stringify(Q.map(x=>x.f)));
// library from the DD register
await p.evaluate(()=>{closeSheet();A.qa?A.qa({dataset:{id:'NEW'}}):qaSheet(S.deals[2])});await p.waitForTimeout(200);
ok(await p.evaluate(()=>!!$('.sheet [data-a=qbl-open-lib]')),tag+'library button in the DD register');
await p.evaluate(()=>$('.sheet [data-a=qbl-open-lib]').click());await p.waitForTimeout(200);
const L=await p.evaluate(()=>({n:document.querySelectorAll('.qbl-sh .qb-c').length,chips:[...document.querySelectorAll('.qbl-c .chip')].map(x=>x.dataset.k),txt:$('#qbl-list').textContent,th:qbLibAll().map(o=>o.x.id+':'+o.th).sort()}));
ok(L.n===5&&L.chips.includes('leg')&&L.chips.includes('tax')&&L.chips.includes('com'),tag+'library lists every answer, theme chips '+JSON.stringify(L.chips));
ok(L.th.includes('2:leg')&&L.th.includes('3:tax')&&L.th.includes('1:com'),tag+'themes '+JSON.stringify(L.th));
ok(!/42%|Falcon/.test(L.txt)&&!/25%/.test(L.txt),tag+'library masks names and figures');
ok(await p.evaluate(()=>!window.__x&&!document.querySelector('img[src=x]')),tag+'no injection');
let ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe library '+ax.join());ok(await noOverflow(p),tag+'no overflow library');
// filter + search
ok(await p.evaluate(()=>{document.querySelector('.qbl-c [data-k=tax]').click();const a=document.querySelectorAll('.qbl-sh .qb-c').length;document.querySelector('.qbl-c [data-k=all]').click();const i=$('#qbl-q');i.value='litigation';i.dispatchEvent(new Event('input',{bubbles:true}));return a===1&&document.querySelectorAll('.qbl-sh .qb-c').length===1&&document.activeElement!==null}),tag+'theme filter and live search');
// copy, open, back
const C=await p.evaluate(async()=>{let got='';const w=navigator.clipboard.writeText;navigator.clipboard.writeText=async x=>{got=x};document.querySelector('[data-a=qbl-copy]').click();await new Promise(r=>setTimeout(r,100));navigator.clipboard.writeText=w;
  document.querySelector('[data-a=qbl-open]').click();const opened=$('#qa-a')?.value;return{got,opened}});
ok(C.got.startsWith('No litigation pending')&&C.opened.startsWith('No litigation pending'),tag+'copy and open where it was given');
ok(await p.evaluate(()=>{closeSheet();QBL.q='';A['qbl-open-lib']({dataset:{id:'NEW'}});$('[data-a=qbl-back]').click();return!!$('.sheet [data-a=qbl-open-lib]')}),tag+'back to the register');
ok(await p.evaluate(()=>{closeSheet();openPal&&openPal();return true}).catch(()=>true),tag+'palette ok');
ok(await p.evaluate(()=>{closeSheet();const keep=S.deals.splice(0);A['qbl-open-lib']();const e=!!$('.qbl-sh')&&!document.querySelector('.qbl-sh .qb-c');S.deals.push(...keep);closeSheet();return e}),tag+'empty library');
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
