// audit38 (hx) on ht–hw: number formats in the sale proceeds (2,5 · 5.000.000 · 12m · 1.5bn · 250k · net cash),
// HTML injection (shareholder, signature note, company, deal title), dark mode axe and 320 px Arabic for the four new
// sheets, edge cases (lost deal: no signature in the agenda; deleted counterparty; all shareholdings at 0 %; short names)
const {chromium}=require('playwright');const {open,axe,noOverflow,ok}=require('./lib');
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of [[{width:1280,height:800},'fr'],[{width:320,height:640},'ar']]){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;
await p.evaluate(()=>{S.deals.length=0;S.clients.length=0;const X='<img src=x onerror="window.__x=1">',td=todayISO();
  S.clients.push({id:'k1',firstname:'Kamal'+X,name:'Client',company:'Acme '+X,ints:[],tasks:[]},{id:'b1',firstname:'Bea',name:'Buyer',company:'Acme '+X,ints:[],tasks:[]});
  S.deals.push({id:'Z1',title:'Deal '+X,mandate:'sell',stage:'negotiation',value:30e6,cur:'AED',contactId:'k1',closeDate:agAdd(td,1),hist:[],fee:{kind:'pct',pct:2},raise:{target:0},ivs:[{id:'b1',st:'offer',amt:28e6,at:new Date().toISOString()}],
    sp:{nd:0,sh:[{id:'s1',name:'Holder '+X,pct:100}]},sgn:[{id:'g1',k:'nda',pid:'b1',sent:agAdd(td,-10),note:'Note '+X},{id:'g2',k:'loi',pid:'gone',sent:agAdd(td,-3)}]},
    {id:'L1',title:'Lost',stage:'lost',value:1,hist:[],sgn:[{id:'g3',k:'nda',pid:'b1',sent:agAdd(td,-30)}]});save();render(true)});
// 1) numbers
const N=await p.evaluate(()=>['2,5','5.000.000','5 000 000','12m','1.5bn','250k','-2,000,000','AED 3,000','12,50'].map(spNum).join('|'));
ok(N==='2.5|5000000|5000000|12000000|1500000000|250000|-2000000|3000|12.5',tag+'number formats '+N);
ok(await p.evaluate(()=>{A['sp-open']({dataset:{id:'Z1'}});const el=$('[data-c=sp-f][data-k=eo]');el.value='2,5';el.dispatchEvent(new Event('change',{bubbles:true}));const e2=$('[data-c=sp-f][data-k=nd]');e2.value='-1,5m';e2.dispatchEvent(new Event('change',{bubbles:true}));const s=spOf(S.deals[0]);return s.eo===2.5&&s.nd===-1500000}),tag+'typed in the form: 2,5 % and -1,5m net cash');
// 2) edge cases
ok(await p.evaluate(()=>{const d=S.deals[0];d.sp={...d.sp,sh:[{id:'a',name:'A',pct:0},{id:'b',name:'B',pct:0,pref:1,inv:1e6}]};const r=spCalc(d,30e6);return r.sh.every(v=>Number.isFinite(v))&&Math.round(r.sh[1])===1e6}),tag+'0 % holdings: no NaN, preference still paid');
ok(await p.evaluate(()=>{const ag=agItems(todayISO(),agAdd(todayISO(),10)).filter(o=>o.k==='sgn');return ag.length===2&&ag.every(o=>o.deal.id==='Z1')}),tag+'lost deal: no signature in the agenda');
ok(await p.evaluate(()=>{A['sgn-open']({dataset:{id:'Z1'}});return $('.sgn-sh').textContent.includes(t('Counterparty not set'))&&!$('.sgn-sh [data-a=sgn-rem][data-x=g2]')}),tag+'deleted counterparty: shown as not set, no reminder');
ok(await p.evaluate(()=>{const r=rmData('Ac');return r&&r.ment.length===0}),tag+'two-letter company: no mention matching');
// 3) injection + dark axe + overflow
await p.evaluate(()=>{document.documentElement.dataset.theme='dark';document.documentElement.classList.add('dark')});
for(const [a,cls] of [["A['sp-open']({dataset:{id:'Z1'}})",'sp-sh'],["A['sgn-open']({dataset:{id:'Z1'}})",'sgn-sh'],["A['rm-open']({dataset:{k:S.clients[0].company}})",'rm-sh'],["A['fd-open']()",'fd-sh']]){
  await p.evaluate(x=>{closeSheet();eval(x)},a);await p.waitForTimeout(250);
  ok(await p.evaluate(()=>!window.__x&&!document.querySelector('.sheet img[src=x]')),tag+'no injection '+cls);
  const ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe dark '+cls+' '+ax.join());ok(await noOverflow(p),tag+'no overflow '+cls)}
await p.evaluate(()=>{closeSheet();document.documentElement.dataset.theme='';document.documentElement.classList.remove('dark')});
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
