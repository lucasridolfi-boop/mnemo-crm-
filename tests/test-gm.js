// gm: reference after a closing — Today suggests asking 3 to 17 weeks after a win (client known, not asked / dismissed / quoted),
// AI draft with fallback, sending marks it asked, dismiss with undo, the tombstone records their words, attribution and
// consent, agreed quotes go into the track record PDF (not the others), chip in the list, sanitizer / merge, XSS, axe, overflow
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
const seed=()=>{S.deals.length=0;S.clients.length=0;const A=n=>new Date(Date.now()-864e5*n).toISOString();
  S.clients.push({id:'k1',firstname:'Karim',name:'Client',company:'Desert Foods',ints:[]},{id:'k2',firstname:'Lina',name:'Late',ints:[]},{id:'k3',firstname:'Omar',name:'Early',ints:[]});
  S.deals.push({id:'W1',title:'Project Oasis',mandate:'sell',stage:'won',stageAt:A(40),value:3e7,cur:'USD',contactId:'k1',hist:[],sector:'Food'},
    {id:'W2',title:'Too old',stage:'won',stageAt:A(200),value:1,contactId:'k2',hist:[]},{id:'W3',title:'Too early',stage:'won',stageAt:A(5),value:1,contactId:'k3',hist:[]},
    {id:'W4',title:'No client',stage:'won',stageAt:A(40),value:1,hist:[]});
  save();render(true)};
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;await p.evaluate(seed);
await p.evaluate(()=>go('today'));await p.waitForTimeout(400);
ok(await p.evaluate(()=>refList().map(d=>d.id).join()==='W1'&&!!$('[data-a=draft][data-why=ref][data-deal=W1]')),tag+'Today: only the deal won 40 days ago with a client');
let ax=await axe(p,'main');ok(!ax.length,tag+'axe today '+ax.join());ok(await noOverflow(p),tag+'no overflow');
await p.click('[data-a=draft][data-why=ref]');await p.waitForTimeout(1500);
const D=await p.evaluate(()=>({txt:$('#draft-t')?.value||'',exp:t('Hi {first}, I hope all is well since we closed {deal}. Would you be willing to write two or three sentences about our work together, which I could quote — with your name or anonymously, as you prefer? Or to take a short call from a future client now and then? No problem at all if not.',{first:'Karim',deal:'Project Oasis'})}));
ok(D.txt===D.exp,tag+'fallback message');
await p.evaluate(()=>{window.open=()=>null;A['draft-wa']({dataset:{p:'971500000000'}})});await p.waitForTimeout(500);
ok(await p.evaluate(()=>{const d=S.deals.find(x=>x.id==='W1');return refOf(d).at===todayISO()&&!refList().length&&person('k1').ints.length===1}),tag+'sent: asked, logged, off Today');
// tombstone: record their words
await p.evaluate(()=>A['tb-open']({dataset:{id:'W1'}}));await p.waitForTimeout(200);
ok(await p.evaluate(()=>$('.tb-sh').textContent.includes(t('Asked {d}',{d:fmtDate(todayISO())}))&&!$('.tb-sh [data-why=ref]')),tag+'tombstone shows when it was asked');
await p.fill('.tb-sh [data-c=ref-f][data-k=q]','Lucas ran a tight process.');await p.press('.tb-sh [data-c=ref-f][data-k=q]','Tab');await p.waitForTimeout(100);
await p.check('.tb-sh [data-c=ref-f][data-k=ok]');await p.waitForTimeout(200);
ok(await p.evaluate(()=>{const d=S.deals.find(x=>x.id==='W1');return refOk(d)&&refOf(d).q==='Lucas ran a tight process.'&&refBy(d)==='Karim Client, Desert Foods'}),tag+'words and consent saved, default attribution');
ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe tombstone '+ax.join());ok(await noOverflow(p),tag+'no overflow tombstone');
await p.evaluate(()=>closeSheet());errs.push(...p.errs);await p.ctx.close()}
{const p=await open(b,{width:1280,height:900},'en');await p.evaluate(seed);
const R=await p.evaluate(async()=>{let got='';const old=window.ai;window.ai=async q=>{got=q;return 'Dear Karim, would you share a few words?'};await A.draft({dataset:{id:'k1',why:'ref',deal:'W1'}});window.ai=old;return{got,txt:$('#draft-t').value,rf:MSG.rf}});
ok(/closed "Project Oasis"/.test(R.got)&&/Make it easy to say no/.test(R.got)&&R.txt.startsWith('Dear Karim')&&R.rf==='W1','AI prompt and draft');
ok(await p.evaluate(()=>{closeSheet();A['ref-skip']({dataset:{id:'W1'}});const a=!refList().length;$('#toast button').click();return a&&refList().length===1&&!S.deals.find(x=>x.id==='W1').ref}),'dismiss with undo');
ok(await p.evaluate(()=>{const d=S.deals.find(x=>x.id==='W1');d.ref={q:'Great.'};save();return!refList().length}),'a recorded quote takes it off Today');
// track record PDF
const H=await p.evaluate(()=>{const a=S.deals.find(x=>x.id==='W1'),b2=S.deals.find(x=>x.id==='W2');a.tomb={ok:todayISO()};a.ref={q:'Tight process.',by:'CEO, food distributor',ok:todayISO()};b2.tomb={ok:todayISO()};b2.ref={q:'Not agreed.'};save();return tbHtml(tbList().filter(tbOk))});
ok(H.includes('What clients say')&&H.includes('“Tight process.”')&&H.includes('CEO, food distributor')&&!H.includes('Not agreed.'),'PDF: agreed quotes only, attribution');
ok(await p.evaluate(()=>{A['tb-all']();return document.querySelectorAll('.tb-row .chip.accent').length===1}),'quote chip in the track record list');
ok(await p.evaluate(()=>{const d=S.deals.find(x=>x.id==='W2');d.ref={q:'x',ok:todayISO()};delete d.tomb;save();return!tbHtml(tbList().filter(tbOk)).includes('“x”')}),'no quote without the tombstone consent');
// XSS
ok(await p.evaluate(()=>{const d=S.deals.find(x=>x.id==='W1');d.ref={q:'<img src=x onerror=window.__x=1>',by:'<b>z</b>',ok:todayISO()};save();A['tb-open']({dataset:{id:'W1'}});const h=tbHtml([d]);return!window.__x&&!$('.tb-sh img')&&!h.includes('<img')&&!h.includes('<b>z')}),'escaped');
ok(await p.evaluate(()=>{const z=dealSane({id:'Z',title:'z',ref:'x'});const a={id:'A',title:'a',stage:'won',hist:[]},y={id:'B',title:'b',stage:'won',hist:[],ref:{q:'q'}};S.deals.push(a,y);mergeDeals(a,y);return!('ref' in z)&&a.ref.q==='q'}),'sanitizer and merge');
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.slice(0,3).join(' | '));
await b.close();console.log('DONE')})();
