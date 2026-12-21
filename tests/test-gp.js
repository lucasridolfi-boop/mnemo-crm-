// gp: engagement letter — button in the fees block, plain draft from the fees without AI, AI fills only empty sections,
// term / tail / signing date → mandate end (never over an end I typed), start again with undo, PDF (gaps, signature,
// draft banner until signed), mandates wording, won deals, XSS, backup sanitizer and merge, axe, overflow
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
const seed=()=>{S.deals.length=0;S.clients.length=0;S.cfg.me={firstname:'Lucas',name:'R',company:'Ridolfi Advisory'};saveCfg();
  S.clients.push({id:'k1',firstname:'Karim',name:'Client',company:'Desert Foods',ints:[]},{id:'x1',firstname:'Evil',name:'X',company:'<img src=x onerror=alert(1)>',ints:[]});
  S.deals.push({id:'E1',title:'Project Oasis',mandate:'sell',stage:'negotiation',value:2e7,cur:'USD',contactId:'k1',hist:[],fee:{kind:'pct',pct:2,ret:1e4,terms:45,hold:10,inv:[]}});
  S.deals.push({id:'E2',title:'Buy target',mandate:'buy',stage:'lead',value:0,cur:'USD',contactId:'x1',hist:[]});
  S.deals.push({id:'E3',title:'Old won',mandate:'sell',stage:'won',value:1,cur:'USD',contactId:'k1',hist:[],fee:{kind:'pct',pct:1,inv:[]}});
  save();render(true)};
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;await p.evaluate(seed);
await p.evaluate(()=>A['deal-edit']({dataset:{id:'E1'}}));await p.waitForTimeout(300);
ok(await p.evaluate(()=>!!$('#fee-E1 .eng-b')),tag+'button in the fees block');
await p.click('#fee-E1 .eng-b');await p.waitForTimeout(300);
ok(await p.evaluate(()=>!!$('.eng-sh')&&document.querySelectorAll('.eng-sh textarea').length===8&&!!$('.eng-sh [data-a=eng-ai]')&&!$('.eng-sh [data-a=eng-pdf]')),tag+'sheet with 8 empty sections');
let ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe '+ax.join());ok(await noOverflow(p),tag+'no overflow');
// without AI: plain draft from the fees
const P=await p.evaluate(async()=>{const old=window.ai;window.ai=async()=>{throw new Error('401')};await A['eng-ai']($('[data-a=eng-ai]'));window.ai=old;const o=S.deals[0].eng;
  return{n:ENG_K.filter(([k])=>String(o[k]||'').trim()).length,parties:o.parties,fees:o.fees,tail:o.tail,term:o.term,pdf:!!$('.eng-sh [data-a=eng-pdf]')}});
ok(P.n===8&&P.parties.includes('Desert Foods')&&P.parties.includes('Ridolfi Advisory')&&P.fees.includes('2')&&/10[\s,.  ]?000/.test(P.fees)&&P.fees.includes('45')&&P.tail.includes('12')&&P.term.includes('6')&&P.pdf,tag+'plain draft from the fees '+JSON.stringify(P).slice(0,300));
// signing date → mandate end; term change follows
await p.fill('.eng-sh [data-k=signed]','2026-01-31');await p.dispatchEvent('.eng-sh [data-k=signed]','change');await p.waitForTimeout(200);
const S1=await p.evaluate(()=>({end:S.deals[0].mdEnd,hint:$('#eng-end').textContent}));
ok(S1.end==='2026-07-31'&&S1.hint.length>5,tag+'signing date sets the mandate end '+JSON.stringify(S1));
await p.fill('.eng-sh [data-k=mo]','1');await p.dispatchEvent('.eng-sh [data-k=mo]','change');await p.waitForTimeout(200);
ok(await p.evaluate(()=>S.deals[0].mdEnd==='2026-02-28'),tag+'term change → end follows (month end kept)');
// an end I typed myself is never overwritten
const S2=await p.evaluate(()=>{const d=S.deals[0];d.mdEnd='2027-05-01';save();const el=$('.eng-sh [data-k=signed]');el.value='2026-03-01';el.dispatchEvent(new Event('change',{bubbles:true}));return d.mdEnd});
ok(S2==='2027-05-01',tag+'own mandate end kept '+S2);
// AI fills only the empty sections
const R=await p.evaluate(async()=>{const d=S.deals[0];engPut(d,'scope','');engPut(d,'exp','');engRe(d);let got='';const old=window.ai;
  window.ai=async q=>{got=q;return JSON.stringify({scope:'**AI scope**',exp:'AI expenses',parties:'AI parties'})};await A['eng-ai']($('[data-a=eng-ai]'));window.ai=old;
  return{scope:d.eng.scope,exp:d.eng.exp,parties:d.eng.parties,facts:got.includes('Monthly retainer')&&got.includes('Tail period: 12')&&got.includes('Desert Foods')}});
ok(R.scope==='AI scope'&&R.exp==='AI expenses'&&R.parties.includes('Desert Foods')&&R.facts,tag+'AI fills only empty sections '+JSON.stringify(R).slice(0,200));
// PDF: signed → no draft banner, signatures
const H=await p.evaluate(()=>{const h=engHtml(S.deals[0]);return{mark:h.includes('<mark>['),sig:h.includes('Desert Foods')&&h.includes('Ridolfi Advisory'),draft:h.includes('class="draft"')}});
ok(H.mark&&H.sig&&!H.draft,tag+'PDF: gaps marked, signatures, no draft banner once signed '+JSON.stringify(H));
// start again keeps settings, undo restores
const C=await p.evaluate(()=>{A['eng-clr']({dataset:{id:'E1'}});const d=S.deals[0],a=engEmpty(d).length===8&&d.eng.signed==='2026-03-01'&&d.eng.mo===1;$('#toast button')?.click();return{a,back:engEmpty(d).length===0}});
ok(C.a&&C.back,tag+'start again keeps term and signing date; undo '+JSON.stringify(C));
// button label
await p.evaluate(()=>{closeSheet();A['deal-edit']({dataset:{id:'E1'}})});await p.waitForTimeout(300);
ok(await p.evaluate(()=>$('#fee-E1 .eng-b').textContent.trim()===t('Engagement letter · signed {d}',{d:fmtDate('2026-03-01')})),tag+'button shows the signing date');
// buy mandate without fees: button next to Track fees; XSS escaped
const B=await p.evaluate(async()=>{closeSheet();A['deal-edit']({dataset:{id:'E2'}});const btn=!!$('.eng-row .eng-b');const d=S.deals.find(x=>x.id==='E2');const old=window.ai;window.ai=async()=>{throw new Error('x')};
  engSheet(d);await A['eng-ai']($('[data-a=eng-ai]'));window.ai=old;const h=engHtml(d);closeSheet();return{btn,buy:d.eng.parties.includes('Buy target')||d.eng.parties.length>20,xss:!h.includes('<img src=x')&&!$('.sheet img[src=x]'),sf:d.eng.fees.includes('[')}});
ok(B.btn&&B.buy&&B.xss&&B.sf,tag+'buy mandate, no fees → gaps, XSS escaped '+JSON.stringify(B));
ok(await p.evaluate(()=>{A['deal-edit']({dataset:{id:'E3'}});const r=!$('#fee-E3 .eng-b');closeSheet();return r}),tag+'won deal without letter: no button');
errs.push(...p.errs);await p.ctx.close()}
// sanitizer and merge
{const p=await open(b,{width:1280,height:900},'en');await p.evaluate(seed);
const M=await p.evaluate(()=>{const a=dealSane({id:'z',title:'Z',eng:'bad'}),c=dealSane({id:'y',title:'Y',eng:{fees:'F'}});const k={id:'K',title:'Oasis',stage:'lead',hist:[]},z={id:'Z',title:'Oasis',stage:'lead',hist:[],eng:{fees:'F',signed:'2026-01-01'}};S.deals.push(k,z);mergeDeals(k,z);
  return{bad:!('eng'in a),good:c.eng.fees==='F',merged:k.eng?.signed==='2026-01-01'}});
ok(M.bad&&M.good&&M.merged,'sanitizer and deal merge '+JSON.stringify(M));errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
