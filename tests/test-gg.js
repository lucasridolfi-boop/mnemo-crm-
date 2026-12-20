// gg: cap table of a raise — pre-money from the offers' median valuation until typed, option pool from existing holders,
// shareholders add / edit / remove (Undo), investors in or out, after = before × (1 − new money / post − pool), totals 100 %,
// impossible figures warned, PDF, raise-only button, sanitizer / merge, focus kept, XSS, axe, overflow
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
const seed=()=>{S.clients.push({id:'f1',firstname:'Farah',name:'Founder',company:'Nomad Labs',ints:[]},{id:'v1',firstname:'Vera',name:'Inv',ints:[]},{id:'v2',firstname:'Vik',name:'Inv2',ints:[]},{id:'v3',firstname:'Val',name:'Gone',ints:[]});
  S.deals.push({id:'R1',title:'Nomad seed',mandate:'raise',stage:'negotiation',value:2e6,cur:'USD',contactId:'f1',hist:[],raise:{target:2e6},
    ivs:[{id:'v1',st:'offer',amt:1.5e6,terms:{val:8e6}},{id:'v2',st:'dataroom',amt:5e5,terms:{val:9e6}},{id:'v3',st:'declined',amt:1e6}]});
  S.deals.push({id:'S1',title:'Sale',mandate:'sell',stage:'negotiation',value:1,cur:'USD',hist:[],raise:{target:1},ivs:[{id:'v1',st:'nda'}]});
  save();render(true)};
(async()=>{const b=await chromium.launch();let errs=[];
{const p=await open(b,{width:1280,height:900},'en');await p.evaluate(seed);
const C=await p.evaluate(()=>{const d=S.deals.find(x=>x.id==='R1');const r0=ctCalc(d);d.ct={pre:8e6,pool:10,sh:[{id:'a',name:'Farah',pct:60},{id:'b',name:'Sami',pct:40}]};const r=ctCalc(d);
  return{guess:[r0.pre,r0.preGuess],money:r.money,post:r.post,keep:r.keep,sh:r.sh.map(x=>+x.after.toFixed(4)),inv:r.inv.map(y=>[y.x.id,+y.after.toFixed(4)]),tot:r.sh.reduce((s,x)=>s+x.after,0)+r.pool*100+r.inv.reduce((s,y)=>s+y.after,0)}});
ok(C.guess[0]===8.5e6&&C.guess[1],'pre-money guessed from the offers (median) '+C.guess);
ok(C.money===2e6&&C.post===1e7&&Math.abs(C.keep-.7)<1e-9,'new money, post-money, kept share');
ok(C.sh.join()==='42,28'&&C.inv.map(x=>x.join(':')).join()==='v1:15,v2:5','ownership after '+JSON.stringify(C));
ok(Math.abs(C.tot-100)<1e-9,'everything adds to 100 %');
ok(await p.evaluate(()=>{const d=S.deals.find(x=>x.id==='R1');d.ct={pre:1e5,pool:30};return!ctCalc(d).ok}),'impossible figures detected');
// button only on raises
await p.evaluate(()=>A['fn-open']({dataset:{id:'S1'}}));await p.waitForTimeout(300);ok(await p.evaluate(()=>!$('[data-a=ct-open]')),'no cap table on a sale');
errs.push(...p.errs);await p.ctx.close()}
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;await p.evaluate(seed);
await p.evaluate(()=>A['fn-open']({dataset:{id:'R1'}}));await p.waitForTimeout(300);await p.click('[data-a=ct-open]');await p.waitForTimeout(300);
const U=await p.evaluate(()=>({ph:$('[data-k=pre]').placeholder,hint:$('.ct-sh-s .field small')?.textContent,rows:document.querySelectorAll('.ct-sh-s [data-k=sh-name]').length,first:$('[data-k=sh-name]').value,inv:document.querySelectorAll('.ct-i').length,tbl:document.querySelectorAll('.ct-t tbody tr').length}));
ok(U.ph==='8500000'&&U.rows===1&&U.first.startsWith('Farah Founder')&&U.inv===2&&U.tbl===3,tag+'opens with the founder at 100 % and the guessed pre-money '+JSON.stringify(U));
let ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe '+ax.join());ok(await noOverflow(p),tag+'no overflow');
await p.fill('[data-k=pre]','8000000');await p.dispatchEvent('[data-k=pre]','change');await p.waitForTimeout(200);
await p.click('[data-a=ct-add]');await p.waitForTimeout(200);
await p.fill('[data-k=sh-pct][data-i="0"]','60');await p.dispatchEvent('[data-k=sh-pct][data-i="0"]','change');await p.waitForTimeout(200);
ok(await p.evaluate(()=>$('.ct-sf .ct-bad')?.textContent.includes('60')),tag+'total not 100 % warned');
await p.fill('[data-k=sh-name][data-i="1"]','Sami');await p.dispatchEvent('[data-k=sh-name][data-i="1"]','change');await p.waitForTimeout(200);
await p.click('[data-k=sh-pct][data-i="1"]');await p.keyboard.type('40');await p.keyboard.press('Tab');await p.waitForTimeout(300);
const V=await p.evaluate(()=>({ct:S.deals.find(x=>x.id==='R1').ct,bad:!!$('.ct-sf .ct-bad'),focus:document.activeElement?.dataset?.k,cells:[...document.querySelectorAll('.ct-t tbody tr')].map(r=>r.lastElementChild.textContent)}));
ok(V.ct.pre===8e6&&V.ct.sh[1].name==='Sami'&&V.ct.sh[1].pct===40&&!V.bad,tag+'shareholders saved, total 100 %');
ok(V.focus!=null,tag+'focus kept after re-render ('+V.focus+')');
ok(V.cells.length===4&&V.cells[0].replace(/\s/g,'').startsWith('48')&&V.cells[2].replace(/\s/g,'').startsWith('15'),tag+'table after '+V.cells.join(' | '));
// leave an investor out
await p.uncheck('.ct-i input[data-p=v2]');await p.waitForTimeout(250);
ok(await p.evaluate(()=>{const d=S.deals.find(x=>x.id==='R1');return d.ct.off.join()==='v2'&&ctCalc(d).money===1.5e6&&document.querySelectorAll('.ct-t tbody tr').length===3}),tag+'investor left out');
// remove + undo
await p.click('[data-a=ct-del][data-i="1"]');await p.waitForTimeout(250);ok(await p.evaluate(()=>S.deals.find(x=>x.id==='R1').ct.sh.length===1),tag+'shareholder removed');
await p.click('#toast button');await p.waitForTimeout(250);ok(await p.evaluate(()=>S.deals.find(x=>x.id==='R1').ct.sh.length===2&&document.querySelectorAll('.ct-sh-s [data-k=sh-name]').length===2),tag+'undo');
ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe filled '+ax.join());ok(await noOverflow(p),tag+'no overflow filled');
await p.evaluate(()=>closeSheet());errs.push(...p.errs);await p.ctx.close()}
{const p=await open(b,{width:1280,height:900},'en');await p.evaluate(seed);
const H=await p.evaluate(()=>{const d=S.deals.find(x=>x.id==='R1');d.ct={pre:8e6,pool:10,sh:[{id:'a',name:'Farah',pct:60},{id:'b',name:'Sami',pct:40}]};save();return ctHtml(d)});
const M=await p.evaluate(()=>[money(1e7,'USD'),money(2e6,'USD')]);
ok(H.includes('Cap table')&&H.includes(M[0])&&H.includes('42 %')&&H.includes('Option pool')&&H.includes(`Total</td><td>${M[1]}</td><td>100 %</td><td>100 %`),'PDF with totals');
ok(await p.evaluate(()=>{const z=dealSane({id:'Z',title:'z',ct:[1]});const a={id:'A',title:'a',stage:'qualified',hist:[]},y={id:'B',title:'b',stage:'qualified',hist:[],ct:{pre:5}};S.deals.push(a,y);mergeDeals(a,y);return!('ct' in z)&&a.ct.pre===5}),'sanitizer and merge');
await p.evaluate(()=>{const x='<img src=x onerror="window.__x=1">';const d=S.deals.find(y=>y.id==='R1');d.ct.sh[0].name=x;person('v1').firstname=x;save();A['ct-open']({dataset:{id:'R1'}});const f=document.createElement('iframe');f.srcdoc=ctHtml(d);document.body.appendChild(f)});await p.waitForTimeout(600);
ok(await p.evaluate(()=>!window.__x&&!document.querySelector('iframe').contentWindow.__x&&!document.querySelector('.ct-sh-s img')),'no HTML injection');
errs.push(...p.errs);await p.ctx.close()}
{const p=await open(b,{width:390,height:844},'ar');await p.emulateMedia({colorScheme:'dark'});await p.evaluate(seed);await p.evaluate(()=>{const d=S.deals.find(x=>x.id==='R1');d.ct={pre:8e6,pool:10};save();A['ct-open']({dataset:{id:'R1'}})});await p.waitForTimeout(300);
const ax=await axe(p,'.sheet');ok(!ax.length,'dark AR axe '+ax.join());ok(await noOverflow(p),'dark AR no overflow');
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
