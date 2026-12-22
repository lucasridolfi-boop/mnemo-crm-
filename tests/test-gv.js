// gv: rebillable expenses — add (amount required, receipt link checked), rebillable toggle, not rebillable total, one invoice
// for what is left to rebill (expenses marked rebilled, undo frees them), remove with undo, CSV export, exclusivity block
// still works (no name clash), XSS, axe, overflow
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
const seed=()=>{S.deals.length=0;S.clients.length=0;
  S.clients.push({id:'k1',firstname:'Karim',name:'Client',ints:[]},{id:'b1',firstname:'Bader',name:'Buyer',ints:[]});
  S.deals.push({id:'X1',title:'Project Oasis',mandate:'sell',stage:'negotiation',value:2e7,cur:'USD',contactId:'k1',hist:[],raise:{target:1},fee:{kind:'pct',pct:2,terms:30,inv:[]},
    ivs:[{id:'b1',st:'offer',amt:1.9e7}],excl:{id:'b1',from:todayISO(),until:agAdd(todayISO(),30)}});
  save();render(true)};
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;await p.evaluate(seed);
await p.evaluate(()=>A['deal-edit']({dataset:{id:'X1'}}));await p.waitForTimeout(300);
ok(await p.evaluate(()=>!!$('#fee-X1 .xp-add')&&!$('#fee-X1 [data-a=xp-bill]')),tag+'expenses in the fees block');
await p.fill('#xp-l-X1','Flight to Riyadh');await p.click('#fee-X1 [data-a=xp-add]');await p.waitForTimeout(200);
ok(await p.evaluate(()=>!xpOf(S.deals[0]).length&&document.activeElement?.id==='xp-a-X1'),tag+'amount required');
await p.fill('#xp-a-X1','1200');await p.fill('#xp-u-X1','javascript:alert(1)');await p.click('#fee-X1 [data-a=xp-add]');await p.waitForTimeout(200);
ok(await p.evaluate(()=>!xpOf(S.deals[0]).length&&document.activeElement?.id==='xp-u-X1'),tag+'bad receipt link refused');
await p.fill('#xp-u-X1','drive.example.com/r1');await p.click('#fee-X1 [data-a=xp-add]');await p.waitForTimeout(300);
await p.fill('#xp-l-X1','Translation <b>x</b>');await p.fill('#xp-a-X1','800');await p.click('#fee-X1 [data-a=xp-add]');await p.waitForTimeout(300);
await p.fill('#xp-l-X1','Client dinner');await p.fill('#xp-a-X1','300');await p.uncheck('#xp-r-X1');await p.click('#fee-X1 [data-a=xp-add]');await p.waitForTimeout(300);
const A1=await p.evaluate(()=>{const l=xpOf(S.deals[0]);return{n:l.length,url:l[0].url,re:l.map(xpRe),bill:xpSum(xpToBill(S.deals[0])),link:$('#fee-X1 .xp-r a')?.getAttribute('href'),xss:!$('#fee-X1 .xp-r b b'),btn:$('#fee-X1 [data-a=xp-bill]')?.textContent||'',focus:document.activeElement?.id}});
ok(A1.n===3&&A1.url==='https://drive.example.com/r1'&&A1.re.join()==='true,true,false'&&A1.bill===2000&&A1.link==='https://drive.example.com/r1'&&A1.xss&&/2[\s,.  ]?000/.test(A1.btn)&&A1.focus==='xp-l-X1',tag+'3 expenses, 2,000 to rebill '+JSON.stringify(A1));
let ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe '+ax.join());ok(await noOverflow(p),tag+'no overflow');
// toggle rebillable
await p.evaluate(()=>{const x=xpOf(S.deals[0])[1];A['xp-re']({dataset:{id:'X1',x:x.id}})});await p.waitForTimeout(200);
ok(await p.evaluate(()=>xpSum(xpToBill(S.deals[0]))===1200),tag+'toggle → not rebillable');
await p.evaluate(()=>{const x=xpOf(S.deals[0])[1];A['xp-re']({dataset:{id:'X1',x:x.id}})});await p.waitForTimeout(200);
// bill
await p.click('#fee-X1 [data-a=xp-bill]');await p.waitForTimeout(300);
const B=await p.evaluate(()=>{const d=S.deals[0],v=feeInv(d).find(x=>x.k==='exp');return{amt:v?.amt,due:v?.due===agAdd(todayISO(),30),marked:xpOf(d).filter(x=>x.inv===v?.id).length,left:xpToBill(d).length,btn:!!$('#fee-X1 [data-a=xp-bill]'),row:!!$('#fee-X1 .fee-i')}});
ok(B.amt===2000&&B.due&&B.marked===2&&B.left===0&&!B.btn&&B.row,tag+'one invoice, expenses marked rebilled '+JSON.stringify(B));
await p.evaluate(()=>$('#toast button')?.click());await p.waitForTimeout(300);
ok(await p.evaluate(()=>!feeInv(S.deals[0]).length&&xpToBill(S.deals[0]).length===2),tag+'undo frees the expenses');
await p.click('#fee-X1 [data-a=xp-bill]');await p.waitForTimeout(300);
// remove + undo
await p.evaluate(()=>{const x=xpOf(S.deals[0])[2];A['xp-del']({dataset:{id:'X1',x:x.id}})});await p.waitForTimeout(200);
ok(await p.evaluate(()=>xpOf(S.deals[0]).length===2),tag+'remove');
await p.evaluate(()=>$('#toast button')?.click());await p.waitForTimeout(200);
ok(await p.evaluate(()=>xpOf(S.deals[0]).length===3),tag+'undo remove');
// exclusivity block still there (no name clash)
ok(await p.evaluate(()=>{closeSheet();A['fn-open']({dataset:{id:'X1'}});const r=!!$('[data-a=ex-end]')||!!$('.sheet').textContent.includes(t('Exclusivity'));closeSheet();return r}),tag+'exclusivity block intact');
// CSV
const C=await p.evaluate(()=>{let csv='';const od=window.download;window.download=(n,txt)=>{csv=txt};A['fe-open']();const btn=!!$('[data-a=xp-csv]');A['xp-csv']();window.download=od;closeSheet();return{btn,rows:csv.split('\r\n').length,url:csv.includes('https://drive.example.com/r1')}});
ok(C.btn&&C.rows===4&&C.url,tag+'expenses CSV '+JSON.stringify(C));
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
