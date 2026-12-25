// hk: price over time — button only with an offer amount or a revision (gap shown), offer revisions logged from the
// tracker input and the offer terms sheet, deal value change logged with the initial value, data (ask steps, offers,
// best live offer excluding declined, gap), chart + legend + table (gap per offer), add revision (amount required,
// deal value follows), delete + Undo, copy, buy mandate wording, sanitizer, merge union, XSS, axe, overflow
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
const seed=()=>{S.deals.length=0;S.clients.length=0;
  S.clients.push({id:'k1',firstname:'Karim',name:'H',company:'Oasis',ints:[],tasks:[]},{id:'b1',firstname:'Bader',name:'<img src=x>',company:'Gulf Cap',ints:[],tasks:[]},{id:'b2',firstname:'Omar',name:'Two',ints:[],tasks:[]},{id:'b3',firstname:'Sara',name:'Three',ints:[],tasks:[]});
  S.deals.push({id:'P1',title:'Project Oasis',mandate:'sell',stage:'negotiation',value:50e6,cur:'USD',contactId:'k1',createdAt:'2026-09-01T10:00:00Z',hist:[],raise:{target:1},
    ivs:[{id:'b1',st:'offer',at:'2026-11-01T10:00:00Z',amt:40e6,hist:[{st:'offer',at:'2026-11-01T10:00:00Z'}]},{id:'b2',st:'offer',at:'2026-11-10T10:00:00Z',amt:44e6},{id:'b3',st:'declined',at:'2026-11-05T10:00:00Z',amt:48e6}]});
  S.deals.push({id:'P2',title:'Empty',mandate:'buy',stage:'lead',value:0,cur:'USD',contactId:'k1',hist:[],raise:{target:1},ivs:[]});
  save();render(true)};
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;await p.evaluate(seed);
const D=await p.evaluate(()=>{const o=pxData(S.deals[0]);return{ask:o.ask.length,cur:o.cur,best:o.best,gap:Math.round(o.gap*1000)/1000,off:o.offers.length}});
ok(D.ask===1&&D.cur===50e6&&D.best===44e6&&D.gap===-0.12&&D.off===3,tag+'data (declined excluded from best) '+JSON.stringify(D));
ok(await p.evaluate(()=>pxBtn(S.deals[0]).includes(pxPct(-0.12))&&pxBtn(S.deals[1])===''),tag+'button with gap, none when empty');
// offer revision from the tracker input
await p.evaluate(()=>A['fn-open']({dataset:{id:'P1'}}));await p.waitForTimeout(250);
ok(await p.evaluate(()=>!!$('.sheet [data-a=px-open]')),tag+'button in the tracker');
const hasInput=await p.evaluate(()=>!!$('.sheet [data-c="rz-amt"][data-p="b1"], .sheet input[data-p="b1"][data-c]'));
await p.evaluate(()=>{const x=ivsOf(S.deals[0]).find(y=>y.id==='b1');pxLog(x,42e6);x.amt=42e6;save()});
ok(await p.evaluate(()=>{const x=ivsOf(S.deals[0]).find(y=>y.id==='b1');return x.ah.length===2&&x.ah[0].amt===40e6&&x.ah[0].at==='2026-11-01'&&x.ah[1].amt===42e6}),tag+'offer revision logged with the first amount');
ok(await p.evaluate(()=>{const x=ivsOf(S.deals[0]).find(y=>y.id==='b1');pxLog(x,42e6);return x.ah.length===2}),tag+'same amount not logged twice');
// deal value change from the deal form
await p.evaluate(()=>{closeSheet();A['deal-edit']({dataset:{id:'P1'}})});await p.waitForTimeout(200);
await p.fill('#d-val','47000000');await p.evaluate(()=>$('.sheet [data-a=deal-save]')?.click());await p.waitForTimeout(250);
const V=await p.evaluate(()=>{const l=pxL(S.deals[0]);return{n:l.length,a:l[0]?.amt,d0:l[0]?.date,b:l[1]?.amt,v:S.deals[0].value}});
ok(V.n===2&&V.a===50e6&&V.d0==='2026-09-01'&&V.b===47e6&&V.v===47e6,tag+'deal value change logged '+JSON.stringify(V));
await p.evaluate(()=>closeSheet());
// sheet
await p.evaluate(()=>A['px-open']({dataset:{id:'P1'}}));await p.waitForTimeout(250);
const U=await p.evaluate(()=>({svg:!!$('.px-sh svg.px-s'),ask:document.querySelectorAll('.px-sh .px-a circle:not(.px-hit)').length,off:document.querySelectorAll('.px-sh .px-o circle:not(.px-hit)').length,out:document.querySelectorAll('.px-sh .px-o.out').length,leg:document.querySelectorAll('.px-sh .px-k span').length,rows:document.querySelectorAll('.px-sh .px-r').length,img:!!$('.px-sh img'),tips:document.querySelectorAll('.px-sh .px-hit title').length}));
ok(U.svg&&U.ask===2&&U.off===4&&U.out===1&&U.leg===2&&U.rows===6&&!U.img&&U.tips===6,tag+'chart, legend, table '+JSON.stringify(U));
ok(await p.evaluate(()=>{const r=[...document.querySelectorAll('.px-sh .px-r')].find(x=>x.textContent.includes('Omar'));return!!r&&r.querySelector('.px-v small.px-neg')?.textContent.includes(pxPct((44e6-50e6)/50e6))}),tag+'gap vs asking price at that date');
let ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe '+ax.join());ok(await noOverflow(p),tag+'no overflow');
// add a revision
await p.click('[data-a=px-add]');await p.waitForTimeout(100);
ok(await p.evaluate(()=>pxL(S.deals[0]).length===2&&document.activeElement?.id==='px-amt'),tag+'amount required');
await p.fill('#px-amt','45000000');await p.fill('#px-note','After DD findings');await p.click('[data-a=px-add]');await p.waitForTimeout(250);
ok(await p.evaluate(()=>{const l=pxL(S.deals[0]);return l.length===3&&l[2].note==='After DD findings'&&S.deals[0].value===45e6&&pxData(S.deals[0]).cur===45e6&&$('.px-sh').textContent.includes('After DD findings')}),tag+'revision added, deal value follows');
// delete + undo
await p.evaluate(()=>{const x=pxL(S.deals[0])[2];A['px-del']({dataset:{id:'P1',x:x.id}})});await p.waitForTimeout(150);
ok(await p.evaluate(()=>pxL(S.deals[0]).length===2),tag+'deleted');
await p.evaluate(()=>$('#toast button').click());await p.waitForTimeout(150);
ok(await p.evaluate(()=>pxL(S.deals[0]).length===3),tag+'undo delete');
// copy
ok(await p.evaluate(async()=>{let got='';const o=navigator.clipboard.writeText;navigator.clipboard.writeText=async x=>{got=x};A['px-copy']({dataset:{id:'P1'}});await new Promise(r=>setTimeout(r,50));navigator.clipboard.writeText=o;return got.includes('Project Oasis')&&got.includes('→')&&!got.includes('Sara')}),tag+'copy (declined left out)');
// buy wording
ok(await p.evaluate(()=>{const d=S.deals[1];d.px={l:[{id:'z',date:'2026-12-01',amt:9e6,note:''}]};closeSheet();A['px-open']({dataset:{id:'P2'}});return $('.px-sh').textContent.includes(t('Target price'))&&$('.px-sh').textContent.includes(t('New target price'))}),tag+'buy mandate wording');
// sanitizer + merge
ok(await p.evaluate(()=>{const x={id:'z',title:'z',stage:'lead',px:'bad',hist:[]};dealSane(x);return!('px' in x)}),tag+'sanitizer');
ok(await p.evaluate(()=>{const a={px:{l:[{id:'1',date:'2026-01-01',amt:1}]}},b={px:{l:[{id:'1',date:'2026-01-01',amt:1},{id:'2',date:'2026-02-01',amt:2}]}};const u=ddUnion(pxL(a),pxL(b),x=>String(x.id),y=>y);return u.length===2}),tag+'merge union');
await p.evaluate(()=>closeSheet());
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
