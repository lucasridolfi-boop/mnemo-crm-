// iq: committee memo — button in the deal sheet, language chips (en / fr / ar, whatever the app language), computed key
// figures and process (parties per status, offers as a range without bidder names, exclusivity, DD, closing steps),
// plain thesis / risks / next steps without AI (risks from open and overdue DD questions and overdue steps), AI version
// (facts only, never the other bidders' names, chosen language), edit + save, print (thesis, figures, risks, in the
// memo language and direction), AI failure keeps the plain text, sanitizer, merge, injection, axe, overflow, 0 JS errors
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;
await p.evaluate(()=>{S.clients.length=0;S.deals.length=0;const X='<img src=x onerror="window.__x=1">',D=n=>agAdd(todayISO(),n);
  S.clients.push({id:'c',firstname:'Cleo',name:'Client',ints:[],tasks:[{id:1,title:'Send the SPA draft',due:D(3)}]},{id:'b1',firstname:'Basil',name:'Bidderone',ints:[],tasks:[]},{id:'b2',firstname:'Bruno',name:'Biddertwo',ints:[],tasks:[]},{id:'b3',firstname:'Bea',name:'Bidderthree',ints:[],tasks:[]});
  S.deals.push({id:'D1',title:'Project Falcon '+X,mandate:'sell',sector:'Logistics',geo:'UAE',stage:'nego',stageAt:new Date().toISOString(),value:4e7,cur:'USD',contactId:'c',closeDate:D(60),notes:'Leading regional cold-chain operator '+X,hist:[],
    ivs:[{id:'b1',st:'offer',terms:{val:3.8e7},hist:[]},{id:'b2',st:'offer',terms:{val:4.2e7},hist:[]},{id:'b3',st:'dataroom',hist:[]}],excl:{id:'b2',from:D(-2),until:D(28)},
    qa:[{id:1,q:'Customer concentration above 30%?',st:'open',due:D(-2)},{id:2,q:'Lease renewal terms',st:'open'},{id:3,q:'Audited accounts 2025',st:'done'}],
    check:[{id:1,title:'Signing',due:D(-1)},{id:2,title:'Regulatory filing',due:D(10)},{id:3,title:'NDA',done:true}]});save();go('deals');A['deal-edit']({dataset:{id:'D1'}})});
await p.waitForTimeout(400);
ok(await p.evaluate(()=>!!$('.sheet [data-a=cm-open]')),tag+'button in the deal sheet');
await p.evaluate(()=>$('.sheet [data-a=cm-open]').click());await p.waitForTimeout(200);
const F=await p.evaluate(()=>{const f=$('.cm-facts').textContent;return{lg:CM.lg,f,th:$('#cm-th').value,rk:$('#cm-rk').value.split('\n'),nx:$('#cm-nx').value.split('\n')}});
ok(F.lg===lang||(lang==='en'&&F.lg==='en'),tag+'starts in the app language '+F.lg);
ok(/38/.test(F.f)&&/42/.test(F.f)&&!/Bidder/.test(F.f),tag+'offers as a range, no bidder names '+F.f.slice(0,200));
ok(F.rk[0].includes('Customer concentration')&&F.rk.some(x=>x.includes('Signing'))&&!F.rk.some(x=>x.includes('Audited')),tag+'plain risks from open DD (overdue first) and overdue steps '+JSON.stringify(F.rk));
ok(F.th.includes('Project Falcon')&&F.nx.some(x=>x.includes('Signing'))&&F.nx.some(x=>x.includes('SPA')),tag+'plain thesis and next steps');
ok(await p.evaluate(()=>!window.__x&&!document.querySelector('img[src=x]')),tag+'no injection');
let ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe memo sheet '+ax.join());ok(await noOverflow(p),tag+'no overflow');
// switch to Arabic memo: facts in Arabic, rtl textareas
const AR=await p.evaluate(()=>{document.querySelector('[data-a=cm-lg][data-k=ar]').click();return{dir:$('#cm-th').dir,f:$('.cm-facts').textContent,lang:S.cfg.lang,on:$('[data-a=cm-lg][data-k=ar]').getAttribute('aria-pressed')}});
ok(AR.dir==='rtl'&&/[\u0600-\u06FF]/.test(AR.f)&&AR.lang===lang&&AR.on==='true',tag+'Arabic memo, app language unchanged');
// AI in French: facts only, no bidder names
const A1=await p.evaluate(async()=>{document.querySelector('[data-a=cm-lg][data-k=fr]').click();let q='';const w=window.ai;window.ai=async x=>{q=x;return JSON.stringify({thesis:'**Thèse** solide.',risks:['Concentration clients','Bail'],next:['Signer le SPA']})};
  await A['cm-ai']($('[data-a=cm-ai]'));window.ai=w;return{q,th:$('#cm-th').value,rk:$('#cm-rk').value,cm:S.deals[0].cm}});
ok(A1.q.includes('French')&&A1.q.includes('Customer concentration')&&A1.q.includes('Signing')&&/38|42/.test(A1.q)&&!/Bidder|Basil|Bruno/.test(A1.q),tag+'AI prompt: facts, language, no bidder names');
ok(A1.th==='Thèse solide.'&&A1.rk==='Concentration clients\nBail'&&A1.cm.lg==='fr',tag+'AI text shown and saved');
// edit, save, print
const PR=await p.evaluate(()=>{$('#cm-th').value='Edited thesis';$('#cm-rk').value='Risk A\n\nRisk B';let h='';const pr=printHtml;printHtml=x=>{h=x};$('[data-a=cm-print]').click();printHtml=pr;return{h,cm:S.deals[0].cm}});
ok(PR.cm.thesis==='Edited thesis'&&PR.cm.risks.join('|')==='Risk A|Risk B',tag+'edits saved on print');
ok(PR.h.includes('lang="fr"')&&PR.h.includes('Edited thesis')&&PR.h.includes('Risk B')&&PR.h.includes('Mémo comité')&&PR.h.includes('Chiffres clés')&&!PR.h.includes('<img src=x')&&!/Bidder/.test(PR.h),tag+'print in the memo language, escaped, no bidder names');
// reopen keeps the saved memo; AI failure keeps the text
const RE=await p.evaluate(async()=>{closeSheet();A['cm-open']({dataset:{id:'D1'}});const a=$('#cm-th').value,l=CM.lg;const w=window.ai;window.ai=async()=>{throw new Error('x')};await A['cm-ai']($('[data-a=cm-ai]'));window.ai=w;return{a,l,b:$('#cm-th').value,cm:S.deals[0].cm.thesis}});
ok(RE.a==='Edited thesis'&&RE.l==='fr'&&RE.b==='Edited thesis'&&RE.cm==='Edited thesis',tag+'reopen keeps memo and language; AI failure keeps the text');
ok(await p.evaluate(()=>{const a=dealSane({id:'z',title:'x',cm:'bad'});const k={id:'1',title:'a',hist:[]},dr={id:'1',title:'a',hist:[],cm:{lg:'en',thesis:'t'}};mergeDeals(k,dr);return!('cm' in a)&&k.cm?.thesis==='t'}),tag+'sanitizer and merge');
ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe after AI '+ax.join());ok(await noOverflow(p),tag+'no overflow after AI');
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
