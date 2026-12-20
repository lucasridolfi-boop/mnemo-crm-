// gh: letter of intent — retained party (exclusive, else best offer), eight sections typed and saved, AI drafts only empty
// sections, plain draft from the offer with "To complete" gaps, party switch keeps text, start again + undo, PDF (draft banner,
// highlighted gaps, signature blocks), tracker button with progress, sanitizer / merge / people merge, XSS, axe, overflow
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
const seed=()=>{const D=n=>agAdd(todayISO(),n);
  S.clients.push({id:'k1',firstname:'Karim',name:'Client',company:'Desert Foods',ints:[]},{id:'b1',firstname:'Bader',name:'Buyer',company:'Gulf Holdings',ints:[]},{id:'b2',firstname:'Sara',name:'Second',company:'Nile Capital',ints:[]});
  S.deals.push({id:'L1',title:'Project Oasis',mandate:'sell',stage:'negotiation',sector:'Food',geo:'UAE',value:3e7,cur:'USD',contactId:'k1',hist:[],raise:{target:1},closeDate:D(120),fin:{rev:2e7,ebitda:4e6},
    ivs:[{id:'b1',st:'offer',amt:2.5e7,terms:{val:2.8e7,cond:'Board approval',until:D(20)}},{id:'b2',st:'offer',amt:2.9e7}],excl:{id:'b1',from:todayISO(),until:D(30)}});
  save();render(true)};
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;await p.evaluate(seed);
await p.evaluate(()=>A['fn-open']({dataset:{id:'L1'}}));await p.waitForTimeout(400);
ok(await p.evaluate(()=>$('[data-a=loi-open]')?.textContent===t('Letter of intent')),tag+'tracker button');
await p.click('[data-a=loi-open]');await p.waitForTimeout(300);
const S0=await p.evaluate(()=>({n:document.querySelectorAll('.loi-sh [data-c=loi-t]').length,sel:$('.loi-sh [data-c=loi-p]').value,opts:document.querySelectorAll('.loi-sh [data-c=loi-p] option').length,btn:$('.loi-sh [data-a=loi-ai]').textContent.includes(t('Draft the letter')),pdf:!!$('.loi-sh [data-a=loi-pdf]')}));
ok(S0.n===8&&S0.sel==='b1'&&S0.opts===2&&S0.btn&&!S0.pdf,tag+'eight sections, exclusive party preselected over the higher offer, no PDF while empty '+JSON.stringify(S0));
let ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe '+ax.join());ok(await noOverflow(p),tag+'no overflow');
await p.fill('.loi-sh [data-k=structure]','My structure');await p.waitForTimeout(100);
ok(await p.evaluate(()=>S.deals.find(d=>d.id==='L1').loi.structure==='My structure'),tag+'typed section saved');
await p.click('.loi-sh [data-a=loi-ai]');await p.waitForTimeout(1800);
const P=await p.evaluate(()=>{const o=S.deals.find(d=>d.id==='L1').loi;return{o,price:t('The Buyer proposes a price of {x}.',{x:loiM(2.5e7,'USD')}),ex:t('The Company grants exclusivity until {d}, during which it will not negotiate with any other party.',{d:fmtDate(agAdd(todayISO(),30))}),todo:t('[To complete: {x}]',{x:'@'}).split('@')[0],pdf:!!$('.loi-sh [data-a=loi-pdf]'),ai:!!$('.loi-sh [data-a=loi-ai]')}});
ok(P.o.pid==='b1'&&P.o.structure==='My structure'&&P.o.parties.includes('Gulf Holdings')&&P.o.parties.includes('Desert Foods')&&P.o.price.startsWith(P.price)&&P.o.dd.includes('Board approval')&&P.o.excl===P.ex&&P.o.law.includes(P.todo),tag+'plain draft from the offer, keeps typed text');
ok(P.pdf&&!P.ai,tag+'PDF offered, draft button gone once full');
ok(!/\.\./.test(JSON.stringify(P.o)),tag+'no double full stops');
ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe filled '+ax.join());
await p.evaluate(()=>closeSheet());errs.push(...p.errs);await p.ctx.close()}
{const p=await open(b,{width:1280,height:900},'en');await p.evaluate(seed);
const R=await p.evaluate(async()=>{const d=S.deals.find(x=>x.id==='L1');d.loi={parties:'Mine.'};save();A['loi-open']({dataset:{id:'L1'}});let got='';const old=window.ai;
  window.ai=async q=>{got=q;loiPut(d,'timetable','Typed meanwhile');return JSON.stringify({price:'**Price** text',timetable:'AI time',parties:'AI parties',law:'AI law'})};
  await A['loi-ai']($('[data-a=loi-ai]'));window.ai=old;return{got,loi:d.loi,toast:$('#toast').textContent}});
ok(/"price": Price and consideration/.test(R.got)&&!/"parties":/.test(R.got)&&/Already written sections \(do not repeat them\): Parties and purpose/.test(R.got),'prompt asks only the empty sections');
ok(/Bidder: Bader Buyer \(Gulf Holdings\)/.test(R.got)&&/Price offered: /.test(R.got)&&/Conditions stated in the offer: Board approval/.test(R.got)&&/Exclusivity granted to this bidder/.test(R.got)&&/Company: Desert Foods/.test(R.got),'prompt facts: bidder, price, conditions, exclusivity, company');
ok(!/Nile|Sara/.test(R.got),'prompt never names the other bidder');
ok(R.loi.parties==='Mine.'&&R.loi.price==='Price text'&&R.loi.timetable==='Typed meanwhile'&&R.loi.law==='AI law'&&R.loi.pid==='b1','AI fills empty sections, keeps mine and what was typed meanwhile '+JSON.stringify(R.loi));
ok(R.toast==='2 sections drafted. Have the letter reviewed by the lawyers.','toast counts filled sections '+R.toast);
// switch party: text kept, toast; facts follow the new party
const W=await p.evaluate(async()=>{const s=$('.loi-sh [data-c=loi-p]');s.value='b2';s.dispatchEvent(new Event('change',{bubbles:true}));const d=S.deals.find(x=>x.id==='L1');return{pid:d.loi.pid,kept:d.loi.parties,toast:$('#toast').textContent,f:loiFacts(d,loiParty(d))}});
ok(W.pid==='b2'&&W.kept==='Mine.'&&W.toast.startsWith('Your text is kept')&&/Sara Second/.test(W.f)&&!/Exclusivity granted/.test(W.f)&&!/Board approval/.test(W.f),'party switch keeps text, facts follow');
// start again + undo
const U=await p.evaluate(()=>{const d=S.deals.find(x=>x.id==='L1');A['loi-clr']({dataset:{id:'L1'}});const a=JSON.stringify(d.loi),btn=!!$('.loi-sh [data-a=loi-ai]')&&$('.loi-sh [data-a=loi-ai]').textContent.includes('Draft the letter');$('#toast button').click();return{a,btn,b:d.loi.parties}});
ok(U.a==='{"pid":"b2"}'&&U.btn&&U.b==='Mine.','start again clears the text, keeps the party; undo restores');
// plain draft for a raise
ok(await p.evaluate(()=>{const d=S.deals.find(x=>x.id==='L1');d.mandate='raise';const r=loiPlain(d,ivsOf(d)[0]);d.mandate='sell';return r.parties.includes('investment in Desert Foods')&&r.price.includes('Pre-money valuation')}),'raise wording');
// PDF
const H=await p.evaluate(()=>{const d=S.deals.find(x=>x.id==='L1');d.loi.pid='b1';d.loi.law='Not binding. [To complete: law]';save();return loiHtml(d)});
ok(H.includes('Draft · for review by counsel')&&/<h2>1\. Parties and purpose<\/h2>/.test(H)&&H.includes('<mark>[To complete: law]</mark>')&&H.includes('To the shareholders of Desert Foods')&&H.includes('For Gulf Holdings')&&H.includes('Acknowledged, for Desert Foods'),'PDF: draft banner, numbered sections, highlighted gaps, signature blocks');
ok(await p.evaluate(()=>{A['fn-open']({dataset:{id:'L1'}});return $('[data-a=loi-open]').textContent.includes('· 4/8')}),'tracker shows progress');
// XSS
ok(await p.evaluate(()=>{const d=S.deals.find(x=>x.id==='L1');d.loi.parties='<img src=x onerror=window.__x=1>';person('b1').company='<b>x</b>';save();A['loi-open']({dataset:{id:'L1'}});const h=loiHtml(d);return!window.__x&&!h.includes('<img')&&!h.includes('<b>x')&&!$('.loi-sh img')}),'escaped in sheet and PDF');
// no offer: button hidden; offer-less sheet shows the warning
ok(await p.evaluate(()=>{S.deals.push({id:'L2',title:'Empty',stage:'lead',hist:[],raise:{target:1},ivs:[{id:'b2',st:'nda'}]});save();A['fn-open']({dataset:{id:'L2'}});const no=!$('[data-a=loi-open]');A['loi-open']({dataset:{id:'L2'}});return no&&!!$('.loi-sh .tm-warn')&&!$('.loi-sh [data-a=loi-ai]')}),'no offer: no button, warning in the sheet');
// sanitizer + merge + people merge
ok(await p.evaluate(()=>{const z=dealSane({id:'Z',title:'z',loi:'x'});const a={id:'A',title:'a',stage:'qualified',hist:[]},y={id:'B',title:'b',stage:'qualified',hist:[],loi:{pid:'b1',parties:'s'}};S.deals.push(a,y);mergeDeals(a,y);return!('loi' in z)&&a.loi.parties==='s'}),'sanitizer and deal merge');
ok(await p.evaluate(()=>{const d=S.deals.find(x=>x.id==='L1');d.loi.pid='b2';mergePeople(person('b1'),person('b2'));return d.loi.pid==='b1'}),'people merge moves the party');
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.slice(0,3).join(' | '));
await b.close();console.log('DONE')})();
