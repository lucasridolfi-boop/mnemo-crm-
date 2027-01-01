// gn: fee shares — add (person matched by name, introducer prefilled, % or fixed, checks), due on what the client paid
// (% or fixed capped by collected), mark paid with undo, remove with undo, owed on Today and in the fees block, forecast net
// of shares, My year line, people merge, XSS, axe, overflow
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
const seed=()=>{S.deals.length=0;S.clients.length=0;const td=todayISO();
  S.clients.push({id:'k1',firstname:'Karim',name:'Client',ints:[]},{id:'i1',firstname:'Ines',name:'Intro',ints:[]});
  const cy=n=>{const x=agAdd(td,n);return x.slice(0,4)===td.slice(0,4)?x:td};S.deals.push({id:'S1',title:'Project Oasis',mandate:'sell',stage:'won',stageAt:new Date().toISOString(),value:2e7,cur:'USD',contactId:'k1',by:'i1',hist:[],
    fee:{kind:'pct',pct:2,inv:[{id:'v1',k:'sf',label:'Success fee',amt:4e5,date:cy(-5),paid:true,paidAt:cy(-2)},{id:'v2',label:'Retainer',amt:1e5,date:cy(-3)}]}});
  S.deals.push({id:'S2',title:'Open',mandate:'sell',stage:'negotiation',value:1e7,cur:'USD',contactId:'k1',hist:[],prob:50,closeDate:agAdd(td,30),fee:{kind:'pct',pct:2,inv:[],sh:[{id:'z',name:'Co Adviser',pct:25}]}});
  save();render(true)};
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;await p.evaluate(seed);
await p.evaluate(()=>A['deal-edit']({dataset:{id:'S1'}}));await p.waitForTimeout(300);
ok(await p.evaluate(()=>$('#sh-n-S1')?.value==='Ines Intro'),tag+'introducer prefilled');
await p.click('[data-a=sh-add][data-id=S1]');await p.waitForTimeout(200);
ok(await p.evaluate(()=>!shOf(S.deals[0]).length&&document.activeElement?.id==='sh-v-S1'),tag+'share required');
await p.fill('#sh-v-S1','10');await p.click('[data-a=sh-add][data-id=S1]');await p.waitForTimeout(300);
const A1=await p.evaluate(()=>{const d=S.deals[0],x=shOf(d)[0];return{pid:x.pid,due:shDue(d,x),owe:shOwe(d,x),row:!!$('.sh-r [data-a=sh-paid]')}});
ok(A1.pid==='i1'&&A1.due===4e4&&A1.owe===4e4&&A1.row,tag+'matched to the person, 10% of collected '+JSON.stringify(A1));
let ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe '+ax.join());ok(await noOverflow(p),tag+'no overflow');
await p.click('.sh-r [data-a=sh-paid]');await p.waitForTimeout(300);
ok(await p.evaluate(()=>{const d=S.deals[0],x=shOf(d)[0];return x.paid===4e4&&x.paidAt===todayISO()&&shOwe(d,x)===0&&!$('.sh-r [data-a=sh-paid]')}),tag+'marked paid');
// client pays the retainer → more due
ok(await p.evaluate(()=>{const d=S.deals[0];d.fee.inv[1].paid=true;d.fee.inv[1].paidAt=todayISO();save();return shOwe(d,shOf(d)[0])===1e4}),tag+'new collection → new amount owed');
await p.evaluate(()=>{closeSheet();go('today')});await p.waitForTimeout(400);
ok(await p.evaluate(()=>!!$('main [data-a=sh-paid][data-id=S1]')),tag+'Today: share to pay');
ax=await axe(p,'main');ok(!ax.length,tag+'axe today '+ax.join());
await p.evaluate(()=>{const b=$('main [data-a=sh-paid][data-id=S1]');b.click()});await p.waitForTimeout(300);
ok(await p.evaluate(()=>{const x=shOf(S.deals[0])[0];return x.paid===5e4&&!$('main [data-a=sh-paid][data-id=S1]')}),tag+'paid from Today');
errs.push(...p.errs);await p.ctx.close()}
{const p=await open(b,{width:1280,height:900},'en');await p.evaluate(seed);
ok(await p.evaluate(()=>{const d=S.deals[0];d.fee.sh=[{id:'f',name:'Fixed Co',fixed:5e5}];return shDue(d,d.fee.sh[0])===4e5}),'fixed share capped by what was collected');
ok(await p.evaluate(()=>{const d=S.deals[0];d.fee.inv.forEach(x=>{x.paid=false});return shDue(d,d.fee.sh[0])===0&&!shToPay().length}),'nothing due before the client pays');
ok(await p.evaluate(()=>{const d=S.deals[0];d.fee.sh=[{id:'q',name:'Q',pct:10}];d.fee.inv[0].paid=true;save();A['deal-edit']({dataset:{id:'S1'}});A['sh-paid']({dataset:{id:'S1',x:'q'}});const a=d.fee.sh[0].paid;$('#toast button').click();return a===4e4&&!d.fee.sh[0].paid}),'mark paid undone');
ok(await p.evaluate(()=>{const d=S.deals[0];A['sh-del']({dataset:{id:'S1',x:'q'}});const gone=!d.fee.sh;$('#toast button').click();return gone&&d.fee.sh.length===1}),'remove undone');
// forecast: S2 weighted success fee 2%×10m×50% = 100k, net 75%
ok(await p.evaluate(()=>{const o=feeFc([S.deals[1]]);const net=o.Q.reduce((s,q)=>s+q.pipe,0);return Math.round(net)===75000&&o.net===true}),'forecast net of shares');
ok(await p.evaluate(()=>new Promise(r=>{go('deals');setTimeout(()=>r($('.fq-k')?.textContent.includes('Net of fee shares')&&!!$('.sh-p')),400)})),'fees block: net label, shares to pay');
ok(await p.evaluate(()=>{const d=S.deals[0];d.fee.sh=[{id:'q',name:'Q',pct:10,paid:4e4,paidAt:todayISO()}];save();return yrHtml(new Date().getFullYear()).includes(t('Fee shares paid to introducers and co-advisers: {x} · net collected {y}',{x:money(4e4),y:money(4e5-4e4)}))}),'My year: shares paid and net collected');
ok(await p.evaluate(()=>{S.clients.push({id:'i2',firstname:'Ines',name:'Dup',ints:[]});const d=S.deals[0];d.fee.sh=[{id:'m',pid:'i2',pct:5}];mergePeople(person('i1'),person('i2'));return d.fee.sh[0].pid==='i1'}),'people merge moves the share');
ok(await p.evaluate(()=>{const d=S.deals[0];d.fee.sh=[{id:'x',name:'<img src=x onerror=window.__x=1>',pct:5}];save();A['deal-edit']({dataset:{id:'S1'}});go('today');return!window.__x&&!document.querySelector('.sh-r img')}),'escaped');
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.slice(0,3).join(' | '));
await b.close();console.log('DONE')})();
