// fm: compliance register — rows rebuilt from teaser / NDA / data room / process letter / updates / DD answers / offers /
// exclusivity / declines / NDA expiry / KYC, future dates and deleted people left out, filter by party, CSV (formula-safe),
// PDF, empty state, XSS
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
const seed=()=>{const td=todayISO(),D=n=>agAdd(td,n),T=n=>D(n)+'T10:00:00Z';
  S.clients.push({id:'r1',firstname:'Rana',name:'One',company:'=HYPERLINK("x")',email:'r1@x.com',ints:[],kyc:{at:D(-21)}},{id:'r2',firstname:'Riad',name:'Two',company:'Two Co',ints:[]},{id:'r3',firstname:'<img src=x onerror=window.__x=1>',name:'Three',ints:[]},{id:'r4',firstname:'Rob',name:'Four',ints:[]});
  S.deals.push({id:'R1',title:'Project Cedar',stage:'negotiation',value:1,cur:'USD',hist:[],raise:{target:1},ndaTerm:1,
    tzSent:{r1:D(-30),r2:D(-30),gone:D(-30),r4:D(5)},pl:{r3:D(-18)},excl:{id:'r1',from:D(-8),until:D(20)},qa:[{id:1,q:'What is EBITDA?',by:'r1',sent:T(-3)},{id:2,q:'Unsent',by:'r2'}],
    ivs:[{id:'r1',st:'offer',amt:5000000,upd:D(-5),hist:[{st:'ndasent',at:T(-28)},{st:'nda',at:T(-25)},{st:'dataroom',at:T(-20)},{st:'offer',at:T(-10)}]},
      {id:'r2',st:'declined',dr:{k:'price'},hist:[{st:'ndasent',at:T(-28)},{st:'declined',at:T(-15)}]},
      {id:'r3',st:'nda',hist:[{st:'nda',at:T(-40)}]},{id:'r4',st:'contacted',hist:'x'}]});
  S.deals.push({id:'R0',title:'Empty',stage:'lead',value:1,hist:[],raise:{target:1},ivs:[{id:'r4',st:'contacted'}]});
  save();render(true)};
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;
await p.evaluate(seed);
const R=await p.evaluate(()=>rgRows(S.deals.find(d=>d.id==='R1')).map(o=>o.c.id+':'+o.k));
const by=id=>R.filter(x=>x.startsWith(id+':')).map(x=>x.split(':')[1]).sort().join();
ok(R.length===15,tag+'15 entries '+R.join(' '));
ok(by('r1')==='dr,ex,kyc,nda,ndasent,of,qa,tz,upd',tag+'buyer: teaser, NDA sent/signed, data room, KYC, offer, update, exclusivity, DD answer '+by('r1'));
ok(by('r2')==='dec,ndasent,tz',tag+'declined party');
ok(by('r3')==='nda,nx,pl',tag+'process letter and expired NDA');
ok(!R.some(x=>x.startsWith('r4:')),tag+'future teaser and corrupt history left out, deleted person left out');
ok(await p.evaluate(()=>{const l=rgRows(S.deals.find(d=>d.id==='R1'));return l.every((o,i)=>!i||l[i-1].day<=o.day)}),tag+'chronological');
ok(await p.evaluate(()=>rgRows(S.deals.find(d=>d.id==='R1')).find(o=>o.k==='of').note===money(5000000,'USD')&&rgRows(S.deals.find(d=>d.id==='R1')).find(o=>o.k==='dec').note===drName('price')),tag+'offer amount and decline reason as detail');
// sheet
await p.evaluate(()=>A['fn-open']({dataset:{id:'R1'}}));await p.waitForTimeout(300);
await p.click('#rz-R1 [data-a=rg-open]');await p.waitForTimeout(250);
ok(await p.evaluate(()=>$('.sheet').classList.contains('rg-sh')&&document.querySelectorAll('.rg-r').length===15),tag+'sheet lists 15 rows');
ok(await p.evaluate(()=>!window.__x&&!document.querySelector('.rg-sh img')),tag+'names escaped');
let ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe '+ax.join());ok(await noOverflow(p),tag+'no overflow');
await p.selectOption('.rg-sh [data-c=rg-p]','r1');await p.waitForTimeout(200);
ok(await p.evaluate(()=>document.querySelectorAll('.rg-r').length===9),tag+'filter by party');
// CSV of the filtered view, formula-safe
await p.evaluate(()=>{window.download=(n,txt)=>{window.__csv={n,txt}}});await p.click('.rg-sh [data-a=rg-csv]');await p.waitForTimeout(150);
const C=await p.evaluate(()=>window.__csv);
ok(C&&/^mnemo-register-Project-Cedar-\d{4}-\d\d-\d\d\.csv$/.test(C.n)&&C.txt.split('\r\n').length===10,tag+'CSV of the filtered rows '+(C&&C.n));
ok(C&&C.txt.includes("'=HYPERLINK")&&C.txt.includes('r1@x.com'),tag+'CSV formula-safe, with e-mail');
// PDF
const H=await p.evaluate(()=>{let h='';const o=printHtml;window.printHtml=x=>{h=x};A['rg-pdf']({dataset:{id:'R1'}});window.printHtml=o;return h});
ok(H.includes('<table')&&(H.match(/<tr>/g)||[]).length===10&&H.includes('Rana One'),tag+'PDF of the filtered view');
await p.selectOption('.rg-sh [data-c=rg-p]','');await p.waitForTimeout(150);
ok(await p.evaluate(()=>{let h='';const o=printHtml;window.printHtml=x=>{h=x};A['rg-pdf']({dataset:{id:'R1'}});window.printHtml=o;const f=document.createElement('iframe');f.srcdoc=h;document.body.appendChild(f);return(h.match(/<tr>/g)||[]).length===16}),tag+'PDF of everyone');
await p.waitForTimeout(400);ok(await p.evaluate(()=>!window.__x&&[...document.querySelectorAll('iframe')].every(f=>!f.contentWindow.__x)),tag+'PDF escaped');
// empty
await p.evaluate(()=>{closeSheet();A['rg-open']({dataset:{id:'R0'}})});await p.waitForTimeout(200);
ok(await p.evaluate(()=>!!$('.rg-sh .empty')&&!$('.rg-sh [data-a=rg-csv]')),tag+'empty state, no export');
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
