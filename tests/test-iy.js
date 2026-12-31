// iy: compare two versions of a negotiation document — button in the deal sheet, document chips, paste or load (.docx),
// paragraphs aligned (changed / added / removed, unchanged hidden unless "Show the whole document"), words removed / added
// inside a changed paragraph, figures and dates that moved (with the words before), themes tagged (Price, Exclusivity…)
// with the status of the matching negotiation point, "Update their side" keeps the earlier wording dated, "Add as a
// negotiation point" for an untracked theme, identical texts (spacing aside), copy, AI summary (mocked; client side
// given, no bidder names), clear with Undo, sanitizer, merge, injection, a 1 500-paragraph document fast, axe, overflow,
// 0 JS errors
const {chromium}=require('playwright');const path=require('path');const {VPS,open,axe,noOverflow,ok}=require('./lib');
const V1=['Term sheet','Purchase price: USD 10 m on a cash-free, debt-free basis.','Exclusivity of 30 days from signing.','Warranties capped at 20% of the price.','Governing law: DIFC.'].join('\n');
const V2=['Term sheet','Purchase price: USD 12 m on a cash-free, debt-free basis, of which USD 2 m as an earn-out.','Exclusivity of 45 days from signing.','Governing law: DIFC.','Completion subject to regulatory approval <img src=x onerror="window.__x=1">.'].join('\n');
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;
await p.evaluate(()=>{S.clients.length=0;S.deals.length=0;
  S.clients.push({id:'cl',firstname:'Cleo',name:'Client',ints:[],tasks:[]},{id:'b1',firstname:'Basil',name:'Buyer',ints:[],tasks:[]},{id:'b2',firstname:'Rival',name:'Bidder',ints:[],tasks:[]});
  S.deals.push({id:'D1',title:'Project Lynx',mandate:'sell',stage:'nego',value:1e7,cur:'USD',contactId:'cl',hist:[],ivs:[{id:'b1',st:'offer',amt:1e7,hist:[]},{id:'b2',st:'offer',amt:9e6,hist:[]}],
    np:{pid:'b1',items:[{id:'n1',k:t('Price'),me:'USD 12 m',them:'USD 10 m',room:'',st:'talk'},{id:'n2',k:t('Exclusivity'),me:'',them:'30 days',room:'',st:'ok'}]}});
  save();go('deals');A['deal-edit']({dataset:{id:'D1'}})});
await p.waitForTimeout(400);
ok(await p.evaluate(()=>!!$('.sheet [data-a=vc-open]')),tag+'button in the deal sheet');
await p.evaluate(()=>$('.sheet [data-a=vc-open]').click());await p.waitForTimeout(250);
ok(await p.evaluate(()=>!!$('.vc-sh')&&document.querySelectorAll('.vc-k .chip').length===4&&$('.vc-k .chip.on')?.dataset.k==='ts'),tag+'sheet with document chips, term sheet by default');
await p.evaluate(()=>$('.vc-k [data-k=spa]').click());
ok(await p.evaluate(()=>S.deals[0].vc.k==='spa'&&$('.vc-k .chip.on').dataset.k==='spa'),tag+'document kind saved');
// empty compare
await p.evaluate(()=>$('[data-a=vc-go]').click());
ok(await p.evaluate(()=>!$('.vc-l')&&/./.test($('#toast')?.textContent||'')),tag+'asks for both versions');
// paste and compare
await p.fill('#vc-a',V1);await p.fill('#vc-b',V2);
ok(await p.evaluate(v=>S.deals[0].vc.a===v,V1),tag+'text saved as typed');
await p.evaluate(()=>$('[data-a=vc-go]').click());await p.waitForTimeout(250);
const C=await p.evaluate(()=>({sum:$('.vc-sum').textContent,cards:[...document.querySelectorAll('.vc-c')].map(c=>({cls:c.className,th:c.querySelector('.vc-th')?.textContent||'',del:[...c.querySelectorAll('del')].map(x=>x.textContent.trim()),ins:[...c.querySelectorAll('ins')].map(x=>x.textContent.trim()),btn:c.querySelector('[data-a=vc-np]').textContent})),
  figs:[...document.querySelectorAll('.vc-f li')].map(l=>l.textContent),eq:document.querySelectorAll('.vc-eq').length,inj:!!document.querySelector('.vc-sh .vc-b img')}));
ok(C.cards.length===4,tag+'4 changes: price, exclusivity changed, warranties removed, approval added '+C.cards.map(c=>c.cls).join());
ok(C.cards[0].cls.includes('vc-chg')&&C.cards[0].del.some(x=>x.includes('10'))&&C.cards[0].ins.some(x=>x.includes('12')),tag+'words removed / added inside the paragraph '+JSON.stringify(C.cards[0]));
ok(/Price|Prix|سعر/.test(C.cards[0].th)&&C.cards[0].th.includes('·'),tag+'price change tagged with the point status '+C.cards[0].th);
ok(C.cards.some(c=>c.cls.includes('vc-del')&&/Warrant|Garant|ضمان/.test(c.th)),tag+'removed paragraph tagged Warranties');
ok(C.cards.some(c=>c.cls.includes('vc-add')&&/Conditions|شروط/.test(c.th)),tag+'added paragraph tagged Conditions');
ok(C.figs.length>=2&&C.figs.some(f=>f.includes('10')&&f.includes('12')&&/price|USD/i.test(f))&&C.figs.some(f=>f.includes('30')&&f.includes('45')),tag+'figures that moved, with context '+JSON.stringify(C.figs));
ok(C.eq===0&&!C.inj,tag+'unchanged paragraphs hidden, text escaped');
ok(/2/.test(C.sum)&&(lang==='ar'||/1/.test(C.sum)),tag+'summary line '+C.sum);
// whole document
await p.evaluate(()=>{const c=$('[data-c=vc-all]');c.checked=true;c.dispatchEvent(new Event('change',{bubbles:true}))});await p.waitForTimeout(150);
ok(await p.evaluate(()=>document.querySelectorAll('.vc-eq').length===2),tag+'whole document shows the unchanged paragraphs');
await p.evaluate(()=>{const c=$('[data-c=vc-all]');c.checked=false;c.dispatchEvent(new Event('change',{bubbles:true}))});
// update their side (price)
const U=await p.evaluate(()=>{const b=[...document.querySelectorAll('.vc-c')][0].querySelector('[data-a=vc-np]');b.click();const x=S.deals[0].np.items[0];return{them:x.them,was:x.was?.map(w=>w.v)}});
ok(U.them.includes('USD 12 m')&&U.was?.[0]==='USD 10 m',tag+'their side updated, earlier wording kept '+JSON.stringify(U));
// exclusivity was agreed: updating reopens it
const X=await p.evaluate(()=>{const c=[...document.querySelectorAll('.vc-c')].find(c=>/45/.test(c.textContent));c.querySelector('[data-a=vc-np]').click();const x=S.deals[0].np.items[1];return{them:x.them,st:x.st}});
ok(X.them.includes('45')&&X.st==='talk',tag+'agreed point reopened when their wording changes '+JSON.stringify(X));
// add the removed warranties as a new point
const N=await p.evaluate(()=>{const c=[...document.querySelectorAll('.vc-c')].find(c=>c.classList.contains('vc-del'));c.querySelector('[data-a=vc-np]').click();const l=S.deals[0].np.items;return{n:l.length,last:l[l.length-1]}});
ok(N.n===3&&N.last.k===await p.evaluate(()=>t('Warranties and indemnities'))&&N.last.them.includes('20%')&&N.last.st==='talk',tag+'new point added for an untracked theme '+JSON.stringify(N.last));
ok(await p.evaluate(()=>[...document.querySelectorAll('.vc-c')].find(c=>c.classList.contains('vc-del')).querySelector('[data-a=vc-np]').textContent!==[...document.querySelectorAll('.vc-c')].find(c=>c.classList.contains('vc-add')).querySelector('[data-a=vc-np]').textContent),tag+'tracked theme now offers "Update their side"');
// copy
const T=await p.evaluate(async()=>{let x='';const w=navigator.clipboard.writeText;navigator.clipboard.writeText=v=>{x=v;return Promise.resolve()};$('[data-a=vc-copy]').click();await new Promise(r=>setTimeout(r,50));navigator.clipboard.writeText=w;return x});
ok(T.includes('Project Lynx')&&T.includes('USD 12 m')&&T.includes('USD 10 m')&&(T.match(/\n\n/g)||[]).length>=4,tag+'copy lists each change');
// AI summary (mocked)
const AI=await p.evaluate(async()=>{let q='';const w=window.ai;window.ai=async x=>{q=x;return '- **Price** up to USD 12 m, better for our client.\n- Warranties cap removed.'};await A['vc-ai']({dataset:{id:'D1'}});window.ai=w;return{q,sum:S.deals[0].vc.sum,shown:$('.vc-ai')?.textContent||''}});
ok(AI.q.includes('the seller')&&AI.q.includes('SPA')&&!AI.q.includes('Rival')&&!AI.q.includes('Bidder'),tag+'AI prompt: our side, document kind, no other bidder');
ok(!AI.sum.includes('**')&&AI.shown.includes('USD 12 m'),tag+'summary saved and shown, markdown stripped');
// AI failure keeps the sheet usable
const F=await p.evaluate(async()=>{const w=window.ai;window.ai=async()=>{throw new Error('down')};await A['vc-ai']({dataset:{id:'D1'}});window.ai=w;return{f:!!$('.vc-sh [data-a=vc-ai]'),sum:!!S.deals[0].vc.sum}});
ok(F.f&&F.sum,tag+'AI failure: buttons back, earlier summary kept');
ok(!(await axe(p,'.sheet')).length,tag+'axe '+(await axe(p,'.sheet')).join());
ok(await noOverflow(p),tag+'no overflow');
// identical apart from spacing
await p.fill('#vc-b',V1.replace(/ /g,'  ').replace(/\n/g,'\n\n'));await p.evaluate(()=>$('[data-a=vc-go]').click());await p.waitForTimeout(150);
ok(await p.evaluate(()=>!!$('.vc-none')&&!$('.vc-c')&&!S.deals[0].vc.sum),tag+'same text, spacing aside: no difference (and the old summary dropped)');
// load a .docx as the new version
await p.setInputFiles('[data-c=vc-file][data-s=b]',path.join(__dirname,'fixtures/ts-v2.docx'));await p.waitForTimeout(600);
const D=await p.evaluate(()=>({b:S.deals[0].vc.b,bn:S.deals[0].vc.bn,ta:$('#vc-b').value,fn:document.querySelectorAll('.vc-fn').length}));
ok(D.b.includes('USD 12 m')&&D.bn==='ts-v2.docx'&&D.ta.includes('45 days')&&D.fn===1,tag+'.docx loaded with its name '+JSON.stringify({bn:D.bn}));
// clear + undo
await p.evaluate(()=>$('[data-a=vc-clear]').click());
ok(await p.evaluate(()=>!S.deals[0].vc&&!$('#vc-a').value),tag+'cleared');
await p.evaluate(()=>$('#toast button').click());
ok(await p.evaluate(()=>S.deals[0].vc?.bn==='ts-v2.docx'&&$('#vc-a').value.length>0),tag+'Undo brings it back');
// sanitizer and merge
const M=await p.evaluate(()=>{const d={id:'Z',title:'Z',stage:'lead',hist:[],vc:'bad'};const x=dealSane?dealSane(d):d;const a={id:'M1',title:'M',stage:'lead',hist:[]},b2={id:'M2',title:'M',stage:'lead',hist:[],vc:{a:'x',b:'y'}};S.deals.push(a,b2);mergeDeals(a,b2);const r={san:!x.vc||typeof x.vc==='object'&&!Array.isArray(x.vc),mer:a.vc?.a==='x'};S.deals.splice(S.deals.indexOf(a),1);return r});
ok(M.san&&M.mer,tag+'sanitizer and merge '+JSON.stringify(M));
// scale: two 1 500-paragraph documents with a few changes
const P=await p.evaluate(()=>{const A=[],B=[];for(let i=0;i<1500;i++){const l='Clause '+i+': the parties agree to the terms of section '+i+' as amended.';A.push(l);B.push(i%300===7?l.replace('agree','do not agree'):l)}B.splice(900,0,'New clause on escrow of USD 1 m.');const t0=performance.now();const r=vcDiff(A.join('\n'),B.join('\n'));return{ms:Math.round(performance.now()-t0),ch:r.filter(x=>x.t!=='eq').length}});
ok(P.ms<1500&&P.ch===6,tag+'1 500 paragraphs compared fast '+JSON.stringify(P));
ok(!(await p.evaluate(()=>window.__x)),tag+'no injection');
await p.evaluate(()=>closeSheet());
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
