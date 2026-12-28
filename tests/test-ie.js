// ie: do not contact — mark a person (reason, note) or everyone at their company, banner on the page, chip in deal
// trackers, kept out of Who to invite (rules and AI pool), active buyers and buyers to chase, skipped in group sends
// (count in the final toast), warning when writing, allow again + Undo, company flag synced via S.cos, axe, overflow
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;
await p.evaluate(()=>{S.deals.length=0;S.clients.length=0;const td=todayISO();
  const P=(id,n,co,extra={})=>({id,firstname:n,name:'X',company:co,ints:[],tasks:[],inv:{min:1e6,max:5e7,cur:'USD',sectors:['Healthcare']},acq:[{id:'q'+id,target:'T'+id,date:agAdd(td,-20),sector:'Healthcare'}],...extra});
  S.clients.push(P('a1','Adam','Alpha Capital'),P('a2','Amira','Alpha Capital'),P('b1','Basil','Beta Partners'),{id:'k1',firstname:'Kim',name:'Client',ints:[],tasks:[]});
  S.deals.push({id:'S1',title:'Sale',mandate:'sell',stage:'proposal',sector:'Healthcare',value:2e7,cur:'USD',contactId:'k1',hist:[]},
    {id:'R1',title:'Raise',stage:'proposal',value:2e7,cur:'USD',contactId:'k1',hist:[],raise:{target:2e7},ivs:[{id:'b1',st:'nda',at:agAdd(td,-40)+'T00:00:00Z',hist:[]}]});save();render(true)});
const before=await p.evaluate(()=>({inv:inviteFor(S.deals[0]).map(o=>o.c.id).sort().join(),aq:aqMatches().length}));
ok(before.inv==='a1,a2,b1'&&before.aq===3,tag+'baseline '+JSON.stringify(before));
// mark Basil (person)
await p.evaluate(()=>go('people','b1'));await p.waitForTimeout(400);
await p.evaluate(()=>$('[data-a=dnc-open]').click());await p.waitForTimeout(200);
ok(await p.evaluate(()=>{const on=$('.dnc-sh .chip.on'),off=$('.dnc-sh .chip:not(.on)');return!!on&&getComputedStyle(on).backgroundColor!==getComputedStyle(off).backgroundColor}),tag+'selected reason is visible');
let ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe sheet '+ax.join());ok(await noOverflow(p),tag+'no overflow sheet');
await p.evaluate(()=>{const r=document.querySelector('[name=dnc-r][value=comp]');r.checked=true;r.dispatchEvent(new Event('change',{bubbles:true}));$('#dnc-n').value='Works for a rival bank';A['dnc-save']({dataset:{id:'b1'}})});await p.waitForTimeout(300);
ok(await p.evaluate(()=>person('b1').dnc?.why==='comp'&&$('.dnc-b')?.textContent.includes(t('Competitor'))&&!$('.actions [data-a=dnc-open]')),tag+'banner on the page');
ax=await axe(p,'#view');ok(!ax.length,tag+'axe person page '+ax.join());
// company-wide for Alpha
await p.evaluate(()=>{A['dnc-open']({dataset:{id:'a1'}});$('#dnc-co').checked=true;A['dnc-save']({dataset:{id:'a1'}})});
const C=await p.evaluate(()=>({co:S.cos['~n:'+normCo('Alpha Capital')]?.why,a2:dncOf(person('a2'))?.src,a1own:'dnc' in person('a1')}));
ok(C.co==='asked'&&C.a2==='co'&&!C.a1own,tag+'everyone at the company '+JSON.stringify(C));
const after=await p.evaluate(()=>({inv:inviteFor(S.deals[0]).length,pool:wiPool(S.deals[0]).some(c=>dncOf(c)),aq:aqMatches().length,ch:chaseList().length}));
ok(after.inv===0&&!after.pool&&after.aq===0&&after.ch===0,tag+'kept out of Who to invite, AI pool, active buyers, buyers to chase '+JSON.stringify(after));
// tracker chip
await p.evaluate(()=>{closeSheet();A['deal-edit']({dataset:{id:'R1'}})});await p.waitForTimeout(250);
ok(await p.evaluate(()=>[...document.querySelectorAll('.rz-row')].some(r=>r.textContent.includes('Basil')&&r.querySelector('.dnc-c'))),tag+'chip in the deal tracker');
// group send
const G=await p.evaluate(()=>{const got=[],w=A.draft;A.draft=el=>{got.push(el.dataset.id)};BULK.q=['a1','k1','b1','a2'];BULK.n=4;BULK.why='';bulkNext();bulkNext();A.draft=w;return{got:got.join(),toast:$('#toast').textContent}});
ok(G.got==='k1'&&G.toast.includes(await p.evaluate(()=>t('{n} skipped (do not contact)',{n:3}))),tag+'group send skips them '+JSON.stringify(G));
ok(await p.evaluate(async()=>{closeSheet();const w=window.ai;window.ai=async()=>'Hello';await A.draft({dataset:{id:'b1'}});window.ai=w;return $('#toast').textContent.includes(t('{name} is on your do-not-contact list ({x}).',{name:fn(person('b1')),x:t('Competitor')}))}),tag+'warning when writing');
// allow again + undo
await p.evaluate(()=>{closeSheet();go('people','a2')});await p.waitForTimeout(400);
ok(await p.evaluate(()=>{A['dnc-off']({dataset:{id:'a2'}});const g=!dncOf(person('a1'))&&S.cos['~n:'+normCo('Alpha Capital')].del;$('#toast button').click();return g&&dncOf(person('a1'))?.src==='co'}),tag+'allow again (company), Undo');
ok(await p.evaluate(()=>{A['dnc-off']({dataset:{id:'b1'}});return!dncOf(person('b1'))&&inviteFor(S.deals[0]).some(o=>o.c.id==='b1')}),tag+'allowed again: suggested again');
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
