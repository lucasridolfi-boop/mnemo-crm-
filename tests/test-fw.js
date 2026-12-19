// fw: multiples — revenue / EBITDA entered in the memo or the comparison, implied multiple per offer (price, or pre-money
// on a raise), median of past won deals in the sector (≥ 2), above / below chip, memo PDF row + benchmark, AI facts,
// comparison column, clearing, sanitizer / merge, XSS, axe, overflow
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
const seed=()=>{const T=n=>agAdd(todayISO(),n)+'T10:00:00Z';
  S.clients.push({id:'k1',firstname:'Karim',name:'Client',company:'Desert Foods',ints:[]},{id:'b1',firstname:'Bader',name:'Buyer',company:'Gulf Holdings',ints:[]},{id:'b2',firstname:'Sara',name:'Bidder',company:'Atlas',ints:[]},{id:'f1',firstname:'Fadi',name:'Founder',ints:[]},{id:'v1',firstname:'Vera',name:'Inv',ints:[]},{id:'v2',firstname:'Vik',name:'Inv2',ints:[]});
  S.deals.push({id:'M1',title:'Project Date',mandate:'sell',stage:'negotiation',sector:'Spacetech',value:5e7,cur:'USD',contactId:'k1',hist:[],raise:{target:1},ivs:[{id:'b1',st:'offer',amt:42e6},{id:'b2',st:'offer',amt:45e6}]});
  S.deals.push({id:'P1',title:'Past one',mandate:'sell',stage:'won',stageAt:T(-300),sector:'Spacetech',value:4e7,cur:'USD',hist:[],fin:{rev:2e7,ebitda:5e6}});
  S.deals.push({id:'P2',title:'Past two',mandate:'sell',stage:'won',stageAt:T(-200),sector:'Spacetech',value:6e7,cur:'USD',hist:[],fin:{rev:3e7,ebitda:6e6}});
  S.deals.push({id:'R1',title:'Seed',mandate:'raise',stage:'negotiation',sector:'Spacetech',value:1e7,cur:'USD',contactId:'f1',hist:[],raise:{target:1e7},fin:{rev:4e6},ivs:[{id:'v1',st:'offer',amt:2e6,terms:{val:2e7}},{id:'v2',st:'offer',amt:1e6}]});
  save();render(true)};
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;
await p.evaluate(seed);
const Bn=await p.evaluate(()=>{const b=mxBench(S.deals.find(d=>d.id==='M1'));return{e:b.e,r:b.r,ne:b.ne}});
ok(Bn.e===9&&Bn.r===2&&Bn.ne===2,tag+'benchmark: median of past won deals in the sector '+JSON.stringify(Bn));
await p.evaluate(()=>A['om-open']({dataset:{id:'M1'}}));await p.waitForTimeout(300);
ok(await p.evaluate(()=>!!$('.om-sh [data-c=mx-f][data-k=rev]')&&$('.om-sh .mx-b').textContent===mxBenchTxt(S.deals.find(d=>d.id==='M1'))),tag+'memo: figures form and benchmark line');
await p.fill('.om-sh [data-k=rev]','25000000');await p.dispatchEvent('.om-sh [data-k=rev]',"change");await p.waitForTimeout(250);
await p.fill('.om-sh [data-k=ebitda]','5500000');await p.dispatchEvent('.om-sh [data-k=ebitda]','change');await p.waitForTimeout(200);
const C=await p.evaluate(()=>{const d=S.deals.find(x=>x.id==='M1');return{fin:d.fin,cards:[...document.querySelectorAll('.om-c')].map(c=>({who:c.querySelector('b').textContent,m:[...c.querySelectorAll('.om-k')].find(k=>k.textContent.includes(t('Implied multiple')))?.querySelector('b').textContent,vs:c.querySelector('.om-vs .chip')?.textContent}))}});
const exp=await p.evaluate(()=>({b2:t('{x} EBITDA',{x:mxX(45/5.5)})+' · '+t('{x} revenue',{x:mxX(1.8)}),below:t('Below your median'),inl:t('In line with your median')}));
ok(C.fin.rev===25e6&&C.fin.ebitda===55e5,tag+'figures saved');
ok(C.cards[0].who.includes('Sara')&&C.cards[0].m===exp.b2,tag+'implied multiple per offer '+C.cards[0].m);
ok(C.cards[0].vs===exp.inl&&C.cards[1].vs===exp.below,tag+'in line / below the median '+C.cards.map(c=>c.vs).join());
let ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe memo with multiples '+ax.join());ok(await noOverflow(p),tag+'no overflow memo');
// PDF + AI facts
const H=await p.evaluate(()=>{const d=S.deals.find(x=>x.id==='M1');return{h:omHtml(d),q:omPrompt(d),bt:mxBenchTxt(d)}});
ok(H.h.includes(await p.evaluate(()=>t('Implied multiple')))&&H.h.includes(await p.evaluate(()=>esc(mxX(45/5.5))))&&H.h.includes(await p.evaluate(()=>esc(mxBenchTxt(S.deals.find(x=>x.id==='M1')))).then(x=>x)),tag+'memo PDF: multiple row and benchmark');
ok(/implied multiple/.test(H.q)&&/Benchmark from my past deals/.test(H.q),tag+'AI facts include multiples and benchmark');
// comparison column
await p.evaluate(()=>{closeSheet();A['rz-cmp']({dataset:{id:'M1'}})});await p.waitForTimeout(300);
ok(await p.evaluate(()=>!!$('.cmp.mx')&&[...document.querySelectorAll('.cmp-r [data-l]')].some(e=>e.dataset.l===t('Implied multiple'))),tag+'comparison: multiple column');
ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe comparison '+ax.join());ok(await noOverflow(p),tag+'no overflow comparison');
// clear
await p.fill('.sheet [data-k=ebitda]','');await p.dispatchEvent('.sheet [data-k=ebitda]',"change");await p.waitForTimeout(250);
ok(await p.evaluate(()=>{const d=S.deals.find(x=>x.id==='M1');return!('ebitda' in d.fin)&&d.fin.rev===25e6}),tag+'clearing a figure removes it');
await p.evaluate(()=>closeSheet());
errs.push(...p.errs);await p.ctx.close()}
{const p=await open(b,{width:1280,height:900},'en');await p.evaluate(seed);
await p.evaluate(()=>A['om-open']({dataset:{id:'M1'}}));await p.waitForTimeout(300);await p.click('.om-sh [data-k=rev]');await p.keyboard.type('30000000');await p.keyboard.press('Tab');await p.waitForTimeout(300);
ok(await p.evaluate(()=>S.deals.find(x=>x.id==='M1').fin?.rev===3e7&&document.activeElement?.dataset?.k==='ebitda'),'typing then Tab: saved, focus stays on the next field');await p.evaluate(()=>closeSheet());
ok(await p.evaluate(()=>{const d=S.deals.find(x=>x.id==='R1'),l=omOffers(d);return mxTxt(d,l.find(x=>x.id==='v1'))===t('{x} revenue',{x:mxX(5)})&&mxTxt(d,l.find(x=>x.id==='v2'))===''&&mxBench(d)===null}),'raise: pre-money over revenue, nothing without valuation, no benchmark');
ok(await p.evaluate(()=>{const d=S.deals.find(x=>x.id==='M1');S.deals.find(x=>x.id==='P2').stage='lost';save();return mxBench(d).e===null&&mxBenchTxt(d)===''}),'benchmark needs at least 2 deals');
ok(await p.evaluate(()=>{const d=dealSane({id:'Z',title:'z',fin:'bad'});const a={id:'A',title:'a',stage:'qualified',hist:[]},z={id:'Z2',title:'b',stage:'qualified',hist:[],fin:{rev:1}};S.deals.push(a,z);mergeDeals(a,z);return d&&!('fin' in d)&&a.fin?.rev===1}),'sanitizer and merge');
await p.evaluate(()=>{const x='<img src=x onerror="window.__x=1">';const d=S.deals.find(y=>y.id==='M1');d.sector='S'+x;d.fin={rev:1e6,ebitda:1e5};S.deals.find(y=>y.id==='P1').sector='S'+x;S.deals.find(y=>y.id==='P2').sector='S'+x;S.deals.find(y=>y.id==='P2').stage='won';save();A['om-open']({dataset:{id:'M1'}});const f=document.createElement('iframe');f.srcdoc=omHtml(d);document.body.appendChild(f)});await p.waitForTimeout(600);
ok(await p.evaluate(()=>!window.__x&&!document.querySelector('iframe').contentWindow.__x),'no HTML injection');
errs.push(...p.errs);await p.ctx.close()}
{const p=await open(b,{width:390,height:844},'ar');await p.emulateMedia({colorScheme:'dark'});await p.evaluate(seed);await p.evaluate(()=>{S.deals.find(x=>x.id==='M1').fin={rev:25e6,ebitda:4e6};save();A['om-open']({dataset:{id:'M1'}})});await p.waitForTimeout(300);
const ax=await axe(p,'.sheet');ok(!ax.length,'dark AR axe memo '+ax.join());ok(await noOverflow(p),'dark AR no overflow');
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
