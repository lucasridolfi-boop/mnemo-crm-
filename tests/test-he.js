// he: deal review — entry on Today (highlighted when never done or > 7 days), order (deals to watch first, then by value),
// card content (signals, last contact, next step), stage change with undo, close date, next step added as a client task
// (text required), mark the next step done with undo, previous / next, finish summary and wrAt, no deal = toast, axe
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
const seed=()=>{S.deals.length=0;S.clients.length=0;const td=todayISO();delete S.cfg.wrAt;
  S.clients.push({id:'k1',firstname:'Karim',name:'Client',company:'Oasis',ints:[{id:'i1',title:'Call',date:agAdd(td,-3)+'T10:00',src:'call',tr:'',sum:''}],tasks:[{id:'t1',title:'Send teaser',due:agAdd(td,-1),pri:'med',done:false}]},{id:'k2',firstname:'Nadia',name:'Two',ints:[],tasks:[]});
  S.deals.push({id:'R1',title:'Big calm',mandate:'sell',stage:'proposal',stageAt:new Date().toISOString(),value:5e7,cur:'USD',contactId:'k1',hist:[]});
  S.deals.push({id:'R2',title:'Late one',mandate:'sell',stage:'negotiation',stageAt:new Date().toISOString(),value:1e6,cur:'USD',contactId:'k2',hist:[],closeDate:agAdd(td,-5)});
  S.deals.push({id:'R3',title:'Small calm',mandate:'buy',stage:'lead',stageAt:new Date().toISOString(),value:2e6,cur:'USD',contactId:'k1',hist:[]});
  S.deals.push({id:'R4',title:'Won',mandate:'sell',stage:'won',value:9e9,cur:'USD',contactId:'k1',hist:[]});
  save();render(true)};
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;await p.evaluate(seed);
await p.evaluate(()=>{go('today');render()});await p.waitForTimeout(300);
ok(await p.evaluate(()=>{const b=$('[data-a=wr-open]');return!!b&&!b.classList.contains('ghost')}),tag+'Today entry, highlighted');
ok(await p.evaluate(()=>wrList().map(d=>d.id).join()==='R2,R1,R3'),tag+'order: to watch first, then by value');
await p.click('[data-a=wr-open]');await p.waitForTimeout(300);
const C=await p.evaluate(()=>({title:$('.wr-sh .wr-h b')?.textContent,chips:document.querySelectorAll('.wr-sh .wr-w .chip').length,last:$('.wr-sh').textContent.includes(t('No contact logged yet')),head:$('.wr-sh .sheet-h, .wr-sh h2, .wr-sh h3')?.textContent||'',prev:$('[data-a=wr-prev]')?.disabled}));
ok(C.title==='Late one'&&C.chips>=1&&C.last&&C.prev,tag+'first card '+JSON.stringify(C));
let ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe '+ax.join());ok(await noOverflow(p),tag+'no overflow');
// stage + undo
await p.click('.wr-sh [data-a=wr-stage][data-k=won]');await p.waitForTimeout(200);
ok(await p.evaluate(()=>S.deals[1].stage==='won'&&$('.wr-sh [data-k=won]').getAttribute('aria-pressed')==='true'),tag+'stage changed');
await p.evaluate(()=>$('#toast button').click());await p.waitForTimeout(200);
ok(await p.evaluate(()=>S.deals[1].stage==='negotiation'),tag+'undo stage');
// close date
const nd=await p.evaluate(()=>agAdd(todayISO(),45));await p.fill('.wr-sh [data-c=wr-close]',nd);await p.press('.wr-sh [data-c=wr-close]','Tab');await p.waitForTimeout(300);
ok(await p.evaluate(d=>S.deals[1].closeDate===d,nd),tag+'close date');
// next step required, then added as a task on the client
await p.click('.wr-sh [data-a=wr-add][data-n="7"]');await p.waitForTimeout(150);
ok(await p.evaluate(()=>!person('k2').tasks.length&&document.activeElement?.id==='wr-t'),tag+'next step text required');
await p.fill('#wr-t','Call the buyer <b>');await p.click('.wr-sh [data-a=wr-add][data-n="7"]');await p.waitForTimeout(250);
ok(await p.evaluate(()=>{const x=person('k2').tasks[0];return x&&x.title==='Call the buyer <b>'&&x.due===agAdd(todayISO(),7)&&!x.done&&!!$('.wr-sh .wr-nx')&&!$('.wr-sh .wr-nx b b')}),tag+'next step added as a client task');
// next
await p.click('[data-a=wr-next]');await p.waitForTimeout(250);
const D=await p.evaluate(()=>({title:$('.wr-sh .wr-h b')?.textContent,nx:$('.wr-sh .wr-nx b')?.textContent,last:$('.wr-sh').textContent.includes(t('Last contact {d}',{d:rel(agAdd(todayISO(),-3)+'T10:00')}))}));
ok(D.title==='Big calm'&&D.nx==='Send teaser'&&D.last,tag+'second card with the existing next step '+JSON.stringify(D));
await p.click('.wr-sh [data-a=wr-done]');await p.waitForTimeout(200);
ok(await p.evaluate(()=>person('k1').tasks[0].done&&!$('.wr-sh .wr-nx')),tag+'next step done');
await p.evaluate(()=>$('#toast button').click());await p.waitForTimeout(200);
ok(await p.evaluate(()=>!person('k1').tasks[0].done),tag+'undo done');
await p.click('[data-a=wr-prev]');await p.waitForTimeout(200);
ok(await p.evaluate(()=>$('.wr-sh .wr-h b')?.textContent==='Late one'),tag+'previous');
await p.click('[data-a=wr-next]');await p.waitForTimeout(150);await p.click('[data-a=wr-next]');await p.waitForTimeout(150);
ok(await p.evaluate(()=>$('[data-a=wr-next]')?.textContent===t('Finish')),tag+'last card says Finish');
await p.click('[data-a=wr-next]');await p.waitForTimeout(250);
const E=await p.evaluate(()=>({txt:$('.wr-sh .wr-end')?.textContent||'',at:S.cfg.wrAt===todayISO()}));
ok(E.txt.includes(await p.evaluate(()=>t('{n} deals reviewed',{n:3})))&&E.txt.includes(await p.evaluate(()=>t('{n} updated',{n:2})))&&E.at,tag+'summary '+JSON.stringify(E));
ok(await p.evaluate(()=>{closeSheet();render();const b=$('[data-a=wr-open]');return b.classList.contains('ghost')&&b.textContent.includes(fmtDate(todayISO()))}),tag+'entry quiet after a review');
ok(await p.evaluate(()=>{S.deals.length=0;A['wr-open']();return!$('.wr-sh')&&($('#toast')?.textContent||'')===t('No open deal to review.')}),tag+'no deal');
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
