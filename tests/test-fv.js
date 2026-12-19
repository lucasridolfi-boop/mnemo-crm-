// fv: conflict check — client is a bidder elsewhere, party is my client elsewhere, party from the client's company,
// same-sector competing client; decisions with date and note; chip count; toast on a new mandate; compliance register;
// closed deals ignored; sanitizer / merge; XSS, axe, overflow
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
const seed=()=>{
  S.clients.push({id:'k1',firstname:'Karim',name:'Client',company:'Desert Foods LLC',ints:[]},{id:'k2',firstname:'Kira',name:'Colleague',company:'Desert Foods',ints:[]},{id:'g1',firstname:'Gil',name:'Gulf',company:'Gulf Holdings',ints:[]},
    {id:'o1',firstname:'Olga',name:'Other',company:'Fin Start',ints:[]},{id:'z1',firstname:'Zed',name:'Closed',company:'Old Co',ints:[]});
  S.deals.push({id:'V1',title:'Project Date',mandate:'sell',stage:'qualified',sector:'Spacetech',value:1,contactId:'k1',hist:[],raise:{target:1},ivs:[{id:'k2',st:'contacted'},{id:'g1',st:'nda'}]});
  S.deals.push({id:'V2',title:'Gulf buy-side',mandate:'buy',stage:'qualified',value:1,contactId:'g1',hist:[],raise:{target:1},ivs:[{id:'k1',st:'nda'}]});
  S.deals.push({id:'V3',title:'Fin raise',mandate:'raise',stage:'qualified',sector:'Spacetech',value:1,contactId:'o1',hist:[]});
  S.deals.push({id:'V4',title:'Closed fintech',mandate:'sell',stage:'won',sector:'Spacetech',value:1,contactId:'z1',hist:[]});
  save();render(true)};
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;
await p.evaluate(seed);
const L=await p.evaluate(()=>xcList(S.deals.find(d=>d.id==='V1')).map(o=>o.id).sort().join());
ok(L==='bid:V2,cli:g1:V2,own:k2,sec:V3',tag+'four kinds found, closed deals ignored '+L);
await p.evaluate(()=>A['deal-edit']({dataset:{id:'V1'}}));await p.waitForTimeout(300);
const B=await p.evaluate(()=>({rows:document.querySelectorAll('#xc-V1 .xc-r').length,chip:$('#xc-V1 .chip')?.textContent,txt:$('#xc-V1').textContent}));
ok(B.rows===4&&B.chip===await p.evaluate(()=>t('{n} to review',{n:4})),tag+'deal sheet block with count '+JSON.stringify({r:B.rows,c:B.chip}));
ok(B.txt.includes(await p.evaluate(()=>t('Another {sector} client: {co} on {deal}.',{sector:t('Spacetech'),co:'Fin Start',deal:'Fin raise'}))),tag+'same-sector client named');
let ax=await axe(p,'#xc-V1');ok(!ax.length,tag+'axe conflict block '+ax.join());ok(await noOverflow(p),tag+'no overflow');
// decide
await p.selectOption('#xc-V1 .xc-r:nth-child(1) select','managed');await p.waitForTimeout(150);
await p.fill('#xc-V1 .xc-r:nth-child(1) input','Client informed');await p.dispatchEvent('#xc-V1 .xc-r:nth-child(1) input','change');await p.waitForTimeout(100);
const D=await p.evaluate(()=>{const d=S.deals.find(x=>x.id==='V1');const id=xcList(d)[0].id;return{v:d.xc[id],open:xcOpen(d).length,chip:$('#xc-V1 .chip')?.textContent}});
ok(D.v.st==='managed'&&D.v.at===await p.evaluate(()=>todayISO())&&D.v.note==='Client informed'&&D.open===3,tag+'decision dated with note '+JSON.stringify(D.v));
ok(D.chip===await p.evaluate(()=>t('{n} to review',{n:3})),tag+'count updates');
for(let i=2;i<=4;i++){await p.selectOption(`#xc-V1 .xc-r:nth-child(${i}) select`,i===4?'stop':'none');await p.waitForTimeout(120)}
ok(await p.evaluate(()=>$('#xc-V1 .chip').textContent===t('Reviewed')&&!!$('#xc-V1 .xc-r.stop')),tag+'all reviewed, conflict shown in red');
await p.selectOption('#xc-V1 .xc-r:nth-child(2) select','');await p.waitForTimeout(120);
ok(await p.evaluate(()=>{const d=S.deals.find(x=>x.id==='V1');return xcOpen(d).length===1}),tag+'back to review');
// register
const R=await p.evaluate(()=>rgRows(S.deals.find(d=>d.id==='V1')).filter(o=>o.k==='xc').map(o=>o.c.id+':'+o.note.split(' · ')[0]));
const stop=await p.evaluate(()=>t('Conflict: do not proceed'));ok(R.length===3&&R.some(x=>x.startsWith('k1:'))&&R.some(x=>x.endsWith(':'+stop)),tag+'decisions in the compliance register '+R.join('|'));
// new mandate toast
await p.evaluate(()=>{closeSheet();A['deal-edit']({dataset:{}})});await p.waitForTimeout(250);
await p.fill('#d-title','New one');await p.selectOption('#d-c','g1');await p.click('[data-a=deal-save]');await p.waitForTimeout(250);
ok(await p.evaluate(()=>$('#toast').classList.contains('on')&&$('#toast').textContent.includes('New one')&&!!$('#toast button')),tag+'toast on a new mandate with a conflict');
await p.click('#toast button');await p.waitForTimeout(300);
ok(await p.evaluate(()=>!!$('.sheet [id^=xc-]')),tag+'Review opens the deal at the check');
await p.evaluate(()=>closeSheet());
errs.push(...p.errs);await p.ctx.close()}
{const p=await open(b,{width:1280,height:900},'en');await p.evaluate(seed);
ok(await p.evaluate(()=>{const d=dealSane({id:'Z',title:'z',xc:'bad'});return d&&!('xc' in d)}),'sanitizer drops a broken check');
ok(await p.evaluate(()=>{const a={id:'A',title:'a',stage:'qualified',hist:[]},z={id:'Z2',title:'b',stage:'qualified',hist:[],xc:{'own:x':{st:'none',at:'2026-01-01'}}};S.deals.push(a,z);mergeDeals(a,z);return a.xc?.['own:x']?.st==='none'}),'merge keeps the decisions');
ok(await p.evaluate(()=>{const d=S.deals.find(x=>x.id==='V1');d.stage='lost';save();return xcList(d).length===0&&xcBlock(d)===''}),'closed deal without decisions: no block');
await p.evaluate(()=>{const x='<img src=x onerror="window.__x=1">';const d=S.deals.find(y=>y.id==='V1');d.stage='qualified';person('k1').company='D'+x;person('g1').firstname='G'+x;S.deals.find(y=>y.id==='V2').title='T'+x;d.xc={'own:k2':{st:'none',note:'N'+x,at:'2026-12-01'}};save();A['deal-edit']({dataset:{id:'V1'}});A['rg-open']({dataset:{id:'V1'}})});await p.waitForTimeout(300);
ok(await p.evaluate(()=>!window.__x),'no HTML injection: block, register');
errs.push(...p.errs);await p.ctx.close()}
{const p=await open(b,{width:390,height:844},'ar');await p.emulateMedia({colorScheme:'dark'});await p.evaluate(seed);await p.evaluate(()=>{const d=S.deals.find(x=>x.id==='V1');d.xc={'sec:V3':{st:'stop',at:'2026-12-01'}};save();A['deal-edit']({dataset:{id:'V1'}})});await p.waitForTimeout(300);
const ax=await axe(p,'[id^=xc-]');ok(!ax.length,'dark AR axe conflict block '+ax.join());ok(await noOverflow(p),'dark AR no overflow');
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
