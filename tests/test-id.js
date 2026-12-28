// id: closing checklist — "Conditions precedent" template, who each step waits on (sheet with suggestions incl. the
// deal's client, save / clear), shown on the step and on Today ("Waiting on …"), copy for the lawyers (status, owner,
// date, overdue), axe, overflow, 0 JS errors
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;
await p.evaluate(()=>{S.deals.length=0;S.clients.length=0;S.clients.push({id:'k1',firstname:'Kim',name:'Client',ints:[],tasks:[]});
  S.deals.push({id:'C1',title:'Closing Deal',stage:'negotiation',value:1e7,contactId:'k1',hist:[]});save();render(true)});
await p.evaluate(()=>A['deal-edit']({dataset:{id:'C1'}}));await p.waitForTimeout(250);
const n=await p.evaluate(()=>CK_TPL.findIndex(x=>x[0]==='Conditions precedent'));
ok(n>=0&&await p.evaluate(n=>!!$(`#ck-C1 [data-a=ck-tpl][data-n="${n}"]`),n),tag+'conditions precedent template offered');
await p.evaluate(n=>$(`#ck-C1 [data-a=ck-tpl][data-n="${n}"]`).click(),n);await p.waitForTimeout(250);
ok(await p.evaluate(()=>ckOf(S.deals[0]).length===8&&ckOf(S.deals[0])[0].title===t('Competition clearance')&&document.querySelectorAll('#ck-C1 .ck-who.empty').length===8),tag+'8 conditions added, translated, no owner yet');
let ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe deal sheet '+ax.join());ok(await noOverflow(p),tag+'no overflow deal sheet');
// owner
const id0=await p.evaluate(()=>ckOf(S.deals[0])[0].id);
await p.evaluate(id=>$(`#ck-C1 [data-a=ck-who][data-ck="${id}"]`).click(),id0);await p.waitForTimeout(200);
ok(await p.evaluate(()=>[...document.querySelectorAll('#ck-wl option')].map(o=>o.value).includes('Kim Client')&&document.querySelectorAll('.ck-w-sh [data-a=ck-wp]').length>=6),tag+'suggestions include the client');
ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe owner sheet '+ax.join());
await p.evaluate(()=>{$('.ck-w-sh [data-a=ck-wp][data-v="'+t('Regulator')+'"]').click();$('.ck-w-sh [data-a=ck-wsave]:not([data-clear])').click()});await p.waitForTimeout(250);
ok(await p.evaluate(id=>ckOf(S.deals[0]).find(x=>x.id===id).who===t('Regulator')&&$(`#ck-C1 [data-a=ck-who][data-ck="${id}"]`).textContent===t('Regulator'),id0),tag+'owner saved and shown on the step');
// Today
await p.evaluate(id=>{const x=ckOf(S.deals[0]).find(y=>y.id===id);x.due=agAdd(todayISO(),-2);save();closeSheet();go('home')},id0);await p.waitForTimeout(400);
ok(await p.evaluate(()=>[...document.querySelectorAll('.hov')].some(r=>r.textContent.includes(t('Competition clearance'))&&r.textContent.includes(t('Waiting on {x}',{x:t('Regulator')})))),tag+'Today: waiting on the regulator');
// copy
const T=await p.evaluate(()=>{ckOf(S.deals[0])[1].done=true;return ckText(S.deals[0])});
ok(T.split('\n').length===9&&T.includes('○ '+await p.evaluate(()=>t('Competition clearance')))&&T.includes(await p.evaluate(()=>t('Overdue')))&&T.includes('✓ '),tag+'copy for the lawyers: status, owner, overdue');
ok(await p.evaluate(async()=>{let got='';const w=navigator.clipboard.writeText;navigator.clipboard.writeText=async x=>{got=x};A['deal-edit']({dataset:{id:'C1'}});await new Promise(r=>setTimeout(r,200));$('#ck-C1 [data-a=ck-copy]').click();await new Promise(r=>setTimeout(r,50));navigator.clipboard.writeText=w;return got.startsWith('Closing Deal')}),tag+'copy button');
// clear
ok(await p.evaluate(id=>{A['ck-who']({dataset:{id:'C1',ck:id}});$('.ck-w-sh [data-clear]').click();return!('who' in ckOf(S.deals[0]).find(x=>x.id===id))},id0),tag+'owner cleared');
await p.evaluate(()=>closeSheet());
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
