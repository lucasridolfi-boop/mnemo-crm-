// gl: comparable transactions — add / edit / delete (undo), required fields, live multiples, sector filter and medians,
// benchmark text in the offer comparison and the memo, "vs" falls back on comparables, Comparables page in the memo and
// memorandum PDFs (not on a raise), Deals button, backup keeps them, XSS, axe, overflow
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
const seed=()=>{S.deals.length=0;S.clients.length=0;S.cfg.comps=[];
  S.clients.push({id:'k1',firstname:'Karim',name:'Client',company:'Desert Foods',ints:[]},{id:'b1',firstname:'Bader',name:'Buyer',ints:[]},{id:'b2',firstname:'Sara',name:'Second',ints:[]});
  S.deals.push({id:'C1',title:'Project Oasis',mandate:'sell',stage:'negotiation',sector:'Food',value:3e7,cur:'USD',contactId:'k1',hist:[],raise:{target:1},fin:{rev:2e7,ebitda:4e6},
    ivs:[{id:'b1',st:'offer',amt:4e7},{id:'b2',st:'offer',amt:2.4e7}],im:{summary:'S.'},om:{rec:'b1'}});
  S.deals.push({id:'R1',title:'Raise',mandate:'raise',stage:'negotiation',sector:'Food',value:1,cur:'USD',hist:[],raise:{target:1},ivs:[{id:'b2',st:'offer',amt:1}]});
  save();saveCfg();render(true)};
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;await p.evaluate(seed);
await p.evaluate(()=>A['cp-open']({dataset:{id:'C1'}}));await p.waitForTimeout(200);
ok(await p.evaluate(()=>!!$('.cp-sh')&&!$('.cp-t')&&!!$('.cp-sh [data-a=rz-back]')),tag+'empty list, back to the deal');
let ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe empty '+ax.join());
await p.click('.cp-sh [data-a=cp-edit]');await p.waitForTimeout(150);
ok(await p.evaluate(()=>$('#cp-sec').value==='Food'),tag+'sector prefilled from the deal');
await p.click('[data-a=cp-save]');await p.waitForTimeout(100);
ok(await p.evaluate(()=>!cpAll().length&&document.activeElement?.id==='cp-tg'),tag+'target required');
await p.fill('#cp-tg','Gulf Bakeries');await p.fill('#cp-acq','Agthia');await p.fill('#cp-ev','50000000');await p.fill('#cp-ebitda','5000000');await p.fill('#cp-rev','25000000');await p.waitForTimeout(100);
ok(await p.evaluate(()=>$('#cp-mx').textContent===mxPair({e:10,r:2})),tag+'live multiples');
ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe form '+ax.join());ok(await noOverflow(p),tag+'no overflow form');
await p.click('[data-a=cp-save]');await p.waitForTimeout(150);
await p.evaluate(()=>{S.cfg.comps.push({id:'c2',tg:'Nile Foods',sec:'Food',ev:6e7,ebitda:5e6,date:'2025-03'},{id:'c3',tg:'Tech Co',sec:'Technology',ev:1e8,rev:1e7});saveCfg();cpSheet()});await p.waitForTimeout(100);
const L=await p.evaluate(()=>({rows:document.querySelectorAll('.cp-t tbody tr:not(.cp-m)').length,med:$('.cp-m')?.textContent||'',b:cpBench('food'),x:mxX(11)}));
ok(L.rows===2&&L.b.e===11&&L.b.r===null&&L.med.includes(L.x),tag+'sector filter and medians (case-insensitive) '+JSON.stringify(L));
ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe list '+ax.join());ok(await noOverflow(p),tag+'no overflow list');
await p.selectOption('.cp-sh [data-c=cp-sec]','');await p.waitForTimeout(100);
ok(await p.evaluate(()=>document.querySelectorAll('.cp-t tbody tr:not(.cp-m)').length===3&&!$('.cp-m')),tag+'all sectors: no median row');
await p.evaluate(()=>closeSheet());errs.push(...p.errs);await p.ctx.close()}
{const p=await open(b,{width:1280,height:900},'en');await p.evaluate(seed);
await p.evaluate(()=>{S.cfg.comps=[{id:'a',tg:'A',sec:'Food',ev:5e7,ebitda:5e6},{id:'b',tg:'B',sec:'food ',ev:6e7,ebitda:5e6,rev:3e7},{id:'c',tg:'C',sec:'Tech',ev:1e8,ebitda:1e7}];saveCfg()});
ok(await p.evaluate(()=>cpBenchTxt(S.deals[0])===t('Comparable transactions: median {x} ({n})',{x:mxPair({e:11,r:null}),n:2})&&cpBenchTxt(S.deals[1])===''),'benchmark text; none on a raise');
// vs falls back on comparables: offer 40m / 4m EBITDA = 10× vs 11× → in line; 24m → 6× below
ok(await p.evaluate(()=>{const d=S.deals[0];return mxVs(d,d.ivs[0])==='in'&&mxVs(d,d.ivs[1])==='below'}),'offer vs comparables median');
ok(await p.evaluate(()=>{A['rz-cmp']({dataset:{id:'C1'}});return $('.mx-b')?.textContent.includes('Comparable transactions: median')&&$('.mx-cp')?.textContent.includes('· 2')}),'comparison shows the comparables median and button');
ok(await p.evaluate(()=>{$('.mx-cp').click();return!!$('.cp-sh')&&$('.cp-sh [data-c=cp-sec]').value.toLowerCase()==='food'}),'button opens the sector list');
// edit + delete undo
ok(await p.evaluate(()=>{A['cp-edit']({dataset:{k:'a'}});$('#cp-tg').value='A2';A['cp-save']($('[data-a=cp-save]'));return cpAll().find(x=>x.id==='a').tg==='A2'&&cpAll().length===3}),'edit keeps the id');
ok(await p.evaluate(()=>{A['cp-del']({dataset:{k:'a'}});const n=cpAll().length;$('#toast button').click();return n===2&&cpAll().length===3&&cpAll()[0].id==='a'}),'delete with undo, back in place');
// PDFs
ok(await p.evaluate(()=>{const d=S.deals[0];const m=omHtml(d),i=imHtml(d);return m.includes('Comparable transactions')&&m.includes('<td>A2</td>')&&!m.includes('<td>C</td>')&&i.includes('Comparable transactions')&&m.includes('Multiples are indicative')}),'memo and memorandum PDFs get the comparables page');
ok(await p.evaluate(()=>!imHtml(S.deals[1]).includes('Comparable transactions')),'no comparables page on a raise');
// Deals page button
ok(await p.evaluate(()=>new Promise(r=>{go('deals');setTimeout(()=>{const b=$('[data-a=cp-open]');b?.click();r(!!b&&!!$('.cp-sh')&&!!$('.cp-sh [data-a=close]'))},300)})),'Deals page button, opens on all sectors');
// backup
ok(await p.evaluate(async()=>{let blob;const od=window.download;window.download=(n,txt)=>{blob=txt};A.backup();window.download=od;window.confirm=()=>true;S.cfg.comps=[];await restore(new File([blob],'b.json'));return cpAll().length===3}),'backup keeps the comparables');
// XSS
ok(await p.evaluate(()=>{S.cfg.comps.push({id:'x',tg:'<img src=x onerror=window.__x=1>',acq:'<b>y</b>',sec:'Food',ev:1});saveCfg();A['cp-open']({dataset:{id:'C1'}});const h=omHtml(S.deals[0]);return!window.__x&&!$('.cp-sh img')&&!h.includes('<img')&&!h.includes('<b>y')}),'escaped');
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.slice(0,3).join(' | '));
await b.close();console.log('DONE')})();
