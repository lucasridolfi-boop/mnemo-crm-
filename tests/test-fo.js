// fo: tombstones and track record — wording per mandate, counterparty from the exclusive buyer or left undisclosed, amount
// on demand, my role, consent gate (image / PDF locked before), PNG drawn, single and track-record PDF (agreed only), Deals
// view button, deal sheet button, XSS, merge
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
const seed=()=>{S.cfg.me={...(S.cfg.me||{}),company:'North Advisory'};saveCfg();
  S.clients.push({id:'c1',firstname:'Cyrus',name:'One',company:'Desert Foods',ints:[]},{id:'b1',firstname:'Bader',name:'Buyer',company:'Gulf Holdings',ints:[]},{id:'c2',firstname:'Cara',name:'Two',company:'Fin Start',ints:[]},{id:'c3',firstname:'Cem',name:'Three',company:'Acq Co',ints:[]});
  S.deals.push({id:'O1',title:'Project Date',mandate:'sell',stage:'won',stageAt:'2026-11-10T10:00:00Z',value:50000000,cur:'USD',sector:'Hospitality',geo:'UAE',contactId:'c1',hist:[],raise:{target:1},excl:{id:'b1',from:'2026-09-01',until:'2026-10-01'},ivs:[{id:'b1',st:'offer'}]});
  S.deals.push({id:'O2',title:'Seed round',mandate:'raise',stage:'won',stageAt:'2025-06-01T10:00:00Z',value:10000000,cur:'USD',contactId:'c2',hist:[]});
  S.deals.push({id:'O3',title:'Buy deal',mandate:'buy',stage:'won',stageAt:'2026-01-05T10:00:00Z',value:1,cur:'USD',contactId:'c3',hist:[]});
  S.deals.push({id:'O4',title:'Lost one',mandate:'sell',stage:'lost',value:1,contactId:'c1',hist:[]});
  save();render(true)};
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;
await p.evaluate(seed);
const W=await p.evaluate(()=>{const g=id=>S.deals.find(d=>d.id===id);return{o1:tbLine(g('O1'))===t('{a} has been acquired by {b}',{a:'Desert Foods',b:'Gulf Holdings'}),r1:tbRole(g('O1'))===t('Sell-side adviser to {a}',{a:'Desert Foods'}),y:tbYear(g('O1'))==='2026',m:tbMeta(g('O1'))===t('Hospitality')+' · '+t('UAE'),
  o2:tbLine(g('O2'))===t('{a} has completed a fundraise',{a:'Fin Start'}),o3:tbLine(g('O3'))===t('{a} has completed an acquisition',{a:'Acq Co'}),r3:tbRole(g('O3'))===t('Buy-side adviser to {a}',{a:'Acq Co'}),list:tbList().map(d=>d.id).filter(id=>/^O/.test(id)).join()}});
ok(W.o1&&W.r1&&W.y&&W.m,tag+'sale: acquired by the exclusive buyer, sell-side role, year, sector · geography');
ok(W.o2&&W.o3&&W.r3,tag+'raise and buy-side wording');
ok(W.list==='O1,O3,O2',tag+'track record: won deals, newest first '+W.list);
// deal sheet button
await p.evaluate(()=>A['deal-edit']({dataset:{id:'O1'}}));await p.waitForTimeout(300);
ok(await p.evaluate(()=>($('.sheet [data-a=tb-open]')?.textContent||'').includes(t('not agreed yet'))),tag+'deal sheet: Tombstone · not agreed yet');
await p.click('.sheet [data-a=tb-open]');await p.waitForTimeout(250);
ok(await p.evaluate(()=>$('.sheet').classList.contains('tb-sh')&&$('.sheet [data-a=tb-png]').disabled&&$('.sheet [data-a=tb-pdf]').disabled&&!!$('.tb-sh .tm-warn')),tag+'image and PDF locked before consent');
await p.evaluate(()=>A['tb-png']({dataset:{id:'O1'}}));ok(await p.evaluate(()=>$('#toast').textContent===t('Ask the client before publishing.')),tag+'direct call refused too');
let ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe tombstone '+ax.join());ok(await noOverflow(p),tag+'no overflow tombstone');
// edits
await p.fill('.tb-sh [data-k=cl]','Desert Foods Group');await p.dispatchEvent('.tb-sh [data-k=cl]','change');await p.waitForTimeout(150);
ok(await p.evaluate(()=>$('#tb-prev .tb-cl').textContent==='Desert Foods Group'&&S.deals.find(d=>d.id==='O1').tomb.cl==='Desert Foods Group'),tag+'client label edited, preview updated');
await p.fill('.tb-sh [data-k=cp]','');await p.dispatchEvent('.tb-sh [data-k=cp]','change');await p.waitForTimeout(150);
ok(await p.evaluate(()=>$('#tb-prev .tb-l').textContent===t('{a} has been sold',{a:'Desert Foods Group'})),tag+'buyer left undisclosed');
await p.check('.tb-sh [data-k=amt]');await p.waitForTimeout(150);
ok(await p.evaluate(()=>S.deals.find(d=>d.id==='O1').tomb.amt===true),tag+'amount flag');
await p.fill('.tb-sh [data-k=cl]','<img src=x onerror=window.__x=1>');await p.dispatchEvent('.tb-sh [data-k=cl]','change');await p.waitForTimeout(150);
ok(await p.evaluate(()=>!window.__x&&!document.querySelector('#tb-prev img')),tag+'escaped in the preview');
await p.fill('.tb-sh [data-k=cl]','Desert Foods Group');await p.dispatchEvent('.tb-sh [data-k=cl]','change');await p.waitForTimeout(100);
// consent
await p.check('.tb-sh [data-k=ok]');await p.waitForTimeout(200);
ok(await p.evaluate(()=>S.deals.find(d=>d.id==='O1').tomb.ok===todayISO()&&!$('.sheet [data-a=tb-png]').disabled&&!$('.tb-sh .tm-warn')),tag+'consent recorded with its date, exports unlocked');
const png=await p.evaluate(()=>tbPng(S.deals.find(d=>d.id==='O1')));ok(/^data:image\/png;base64,/.test(png)&&png.length>5000,tag+'PNG drawn '+png.length);
await p.evaluate(()=>A['tb-png']({dataset:{id:'O1'}}));await p.waitForTimeout(150);ok(await p.evaluate(()=>$('#toast').textContent===t('Image ready')),tag+'image download');
const H=await p.evaluate(()=>{let h='';const o=printHtml;window.printHtml=x=>{h=x};A['tb-pdf']({dataset:{id:'O1'}});window.printHtml=o;return h});
ok(H.includes('Desert Foods Group')&&H.includes('North Advisory')&&(H.match(/class="tb"/g)||[]).length===1,tag+'single PDF with my firm');
// track record
await p.evaluate(()=>{closeSheet();go('deals')});await p.waitForTimeout(300);
await p.click('[data-a=tb-all]');await p.waitForTimeout(250);
ok(await p.evaluate(()=>document.querySelectorAll('.tb-row').length===tbList().length&&document.querySelectorAll('.tb-row .chip.green').length===1),tag+'track record list with consent status');
ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe track record '+ax.join());ok(await noOverflow(p),tag+'no overflow track record');
const T1=await p.evaluate(()=>t('1 transaction'));const A2=await p.evaluate(()=>{let h='';const o=printHtml;window.printHtml=x=>{h=x};A['tb-all-pdf']();window.printHtml=o;return h});
ok((A2.match(/class="tb"/g)||[]).length===1&&A2.includes(T1),tag+'track-record PDF: agreed tombstones only');
// merge
ok(await p.evaluate(()=>{const a={id:'m1',title:'M',stage:'won',hist:[]},z={id:'m2',title:'M',stage:'won',hist:[],tomb:{ok:'2026-12-01'}};S.deals.push(a,z);mergeDeals(a,z);return a.tomb?.ok==='2026-12-01'}),tag+'merge keeps the consent');
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
