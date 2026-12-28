// audit39 (ic) on hy–ib: HTML injection (competitor, acquisition target, review notes in comparables, timer deal
// title), dark mode axe and 320 px Arabic for pz-sh / pz-st-sh / tm-sh / aq-sh / bl-sh, the timer pill hidden under an
// open sheet, sectors translated in the pitch stats, edge cases (timer on a deleted deal, explicit lost beats a signed
// engagement letter, garbage dates in the review, acquisition by the deal's own client not suggested)
const {chromium}=require('playwright');const {open,axe,noOverflow,ok}=require('./lib');
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of [[{width:1280,height:800},'fr'],[{width:320,height:640},'ar']]){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;
await p.evaluate(()=>{S.deals.length=0;S.clients.length=0;const X='<img src=x onerror="window.__x=1">',td=todayISO();
  S.clients.push({id:'c1',firstname:'Kamal'+X,name:'Client',ints:[],tasks:[],acq:[{id:'q',target:'Target '+X,date:agAdd(td,-10),sector:'Healthcare'}]},{id:'b1',firstname:'Bea',name:'Buyer',ints:[],tasks:[],acq:[{id:'q2',target:'Co '+X,date:agAdd(td,-10),sector:'Healthcare'}]});
  S.deals.push({id:'O1',title:'Open '+X,mandate:'sell',stage:'proposal',sector:'Healthcare',value:1e7,contactId:'c1',hist:[],fee:{kind:'pct',pct:2,hrs:[]},pz:{comp:'Rival '+X+', Other',at:agAdd(td,2)}},
    {id:'W1',title:'Won '+X,mandate:'sell',stage:'won',sector:'Healthcare',value:1e7,stageAt:'garbage',createdAt:'nope',hist:[{s:'lead',at:'bad'}],jl:[{k:'close',a:'xx',b:null}],bl:{next:'Lesson '+X},pz:{comp:'A',res:'lost'},eng:{signed:agAdd(td,-100)}},
    {id:'L1',title:'Lost',mandate:'sell',stage:'lost',sector:'Logistics',value:1,hist:[],pz:{comp:'B',res:'lost',vs:'B',why:'fee'}});
  S.cfg.tmr={id:'O1',at:new Date(Date.now()-30*60000).toISOString()};saveCfg();save();render(true)});
// edge cases
ok(await p.evaluate(()=>aqMatches().map(o=>o.c.id).join()==='b1'),tag+"the deal's own client is not suggested as a buyer");
ok(await p.evaluate(()=>pzRes(S.deals[1])==='lost'),tag+'explicit lost beats a signed engagement letter');
ok(await p.evaluate(()=>{const f=blFacts(S.deals[1]);return f.days===null&&f.plan===''&&f.slips===0&&!blFactsHtml(S.deals[1]).includes('NaN')}),tag+'garbage dates in the review: no NaN');
ok(await p.evaluate(()=>{const s=pzStats(S.deals);A['pz-st']();const txt=$('.pz-st-sh').textContent;return txt.includes(t('Healthcare'))&&txt.includes(t('Logistics'))}),tag+'sectors translated in the pitch stats');
ok(await p.evaluate(()=>{closeSheet();tmPill();const vis=getComputedStyle($('#tmr')).visibility==='visible';A['tm-stop']();const hid=getComputedStyle($('#tmr')).visibility==='hidden';closeSheet();return vis&&hid}),tag+'timer pill hidden while a sheet is open');
// injection + dark axe + overflow
await p.evaluate(()=>{document.documentElement.dataset.theme='dark';document.documentElement.classList.add('dark')});
for(const [a,cls] of [["A['pz-open']({dataset:{id:'O1'}})",'pz-sh'],["A['pz-st']()",'pz-st-sh'],["A['tm-stop']()",'tm-sh'],["A['aq-new']({dataset:{id:'b1',x:'q2'}})",'aq-sh'],["A['bl-open']({dataset:{id:'W1'}})",'bl-sh'],["A['deal-edit']({dataset:{id:'O1'}})",'deal (comparables)']]){
  await p.evaluate(x=>{closeSheet();eval(x)},a);await p.waitForTimeout(250);
  ok(await p.evaluate(()=>!window.__x&&!document.querySelector('img[src=x]')),tag+'no injection '+cls);
  const ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe dark '+cls+' '+ax.join());ok(await noOverflow(p),tag+'no overflow '+cls)}
ok(await p.evaluate(()=>$('#cp-O1 .cp-l')?.textContent.includes('Lesson <img')),tag+'lesson shown as text in the comparables');
await p.evaluate(()=>{closeSheet();go('home')});await p.waitForTimeout(400);
ok(await p.evaluate(()=>!window.__x&&!document.querySelector('img[src=x]')&&!!$('#tmr')),tag+'Today and pill: no injection');
let ax=await axe(p,'#view');ok(!ax.length,tag+'axe dark Today '+ax.join());
ok(await p.evaluate(()=>{S.deals.splice(0,1);save();render();return!$('#tmr')&&!tmOf()}),tag+'deal deleted: the timer disappears');
await p.evaluate(()=>{delete S.cfg.tmr;saveCfg();document.documentElement.dataset.theme='';document.documentElement.classList.remove('dark')});
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
