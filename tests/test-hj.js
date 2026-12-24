// hj: target companies — add (name required, no duplicate, normalized key), list order (due first), checked (+30 days,
// Undo), make it a lead (deal with sector / geo / notes, best contact, status contacted, link), company page line,
// agenda item (overdue on today) opens the form, Deals header count, palette command, passed toggle, remove + Undo,
// sync merge per key, CSV quoting, XSS, axe, overflow
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
const seed=()=>{S.deals.length=0;S.clients.length=0;S.cos={};const td=todayISO();
  S.clients.push({id:'k1',firstname:'Omar',name:'Saleh',company:'Desert Rose Hotels LLC',ints:[{id:'i',title:'x',date:agAdd(td,-2)+'T10:00',src:'call'}],tasks:[]},{id:'k2',firstname:'Lina',name:'Two',company:'Desert Rose Hotels',ints:[],tasks:[]});
  S.cos['~t:gulf ports']={name:'Gulf Ports',t:{sec:'Logistics',geo:'UAE',size:'$40m',why:'Family owned; <b>succession</b>',trig:'new CEO',next:agAdd(td,-2),st:'watch'},at:new Date().toISOString()};
  S.cos['~t:old one']={name:'Old one',t:{st:'pass'},at:new Date().toISOString()};
  save();render(true)};
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;await p.evaluate(seed);
await p.evaluate(()=>{go('deals');render()});await p.waitForTimeout(300);
ok(await p.evaluate(()=>$('[data-a=tg-open] .tg-n')?.textContent==='1'),tag+'Deals header shows 1 due');
await p.click('[data-a=tg-open]');await p.waitForTimeout(250);
ok(await p.evaluate(()=>document.querySelectorAll('.tg-sh .tg-l .tg-r').length===1&&!!$('.tg-sh .tg-late')&&!$('.tg-sh .tg-l b b')&&$('.tg-sh').textContent.includes('succession')),tag+'list, due flagged, escaped');
let ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe list '+ax.join());ok(await noOverflow(p),tag+'no overflow');
await p.click('[data-a=tg-pass]');await p.waitForTimeout(150);
ok(await p.evaluate(()=>document.querySelectorAll('.tg-sh .tg-r').length===2&&$('[data-a=tg-pass]').getAttribute('aria-expanded')==='true'),tag+'passed toggle');
// add
await p.click('.tg-sh .sheet-f [data-a=tg-edit]');await p.waitForTimeout(200);
ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe form '+ax.join());
await p.click('[data-a=tg-save]');await p.waitForTimeout(150);
ok(await p.evaluate(()=>!!$('#tg-n')&&document.activeElement?.id==='tg-n'),tag+'name required');
await p.fill('#tg-n','Gulf Ports LLC');await p.click('[data-a=tg-save]');await p.waitForTimeout(150);
ok(await p.evaluate(()=>!!$('#tg-n')&&tgAll().length===2),tag+'duplicate refused (normalized)');
await p.fill('#tg-n','Desert Rose Hotels');await p.fill('#tg-why','Hospitality roll-up');await p.fill('#tg-trig','results');await p.click('[data-a=tg-save]');await p.waitForTimeout(250);
const X=await p.evaluate(()=>{const x=tgOf('desert rose hotels llc');return x&&{k:x.k,why:x.why,next:x.next===agAdd(todayISO(),30),st:x.st,rows:document.querySelectorAll('.tg-sh .tg-l .tg-r').length,first:$('.tg-sh .tg-l .tg-r b')?.textContent}});
ok(X&&X.k==='~t:desert rose hotels'&&X.why==='Hospitality roll-up'&&X.next&&X.st==='watch'&&X.first.startsWith('Gulf Ports'),tag+'added, due first '+JSON.stringify(X));
ok(await p.evaluate(()=>$('.tg-sh').textContent.includes(t('{n} in Mnemo',{n:2}))),tag+'people in Mnemo counted');
// checked + undo
await p.click('.tg-sh [data-a=tg-chk][data-k="~t:gulf ports"]');await p.waitForTimeout(150);
ok(await p.evaluate(()=>tgOf('Gulf Ports').next===agAdd(todayISO(),30)&&!tgDue().length),tag+'checked: +30 days');
await p.evaluate(()=>$('#toast button').click());await p.waitForTimeout(150);
ok(await p.evaluate(()=>tgOf('Gulf Ports').next===agAdd(todayISO(),-2)),tag+'undo checked');
// lead
await p.click('.tg-sh [data-a=tg-lead][data-k="~t:desert rose hotels"]');await p.waitForTimeout(300);
const L=await p.evaluate(()=>{const d=S.deals.at(-1),x=tgOf('Desert Rose Hotels');return{title:d.title,stage:d.stage,c:d.contactId,notes:d.notes,st:x.st,did:String(x.did)===String(d.id),form:$('#d-title')?.value}});
ok(L.title==='Desert Rose Hotels'&&L.stage==='lead'&&L.c==='k1'&&/roll-up/.test(L.notes)&&L.st==='contacted'&&L.did&&L.form==='Desert Rose Hotels',tag+'lead '+JSON.stringify(L));
await p.evaluate(()=>{closeSheet();A['tg-open']()});await p.waitForTimeout(150);
ok(await p.evaluate(()=>!!$('.tg-sh [data-a=deal-edit]')),tag+'lead linked in the list');
// company page
ok(await p.evaluate(()=>{closeSheet();A.company({dataset:{k:'Desert Rose Hotels'}});return!!$('.tg-co .chip')}),tag+'company page shows the target');
// agenda: overdue → today, opens the form
const G=await p.evaluate(()=>{const it=agItems(todayISO(),todayISO()).find(o=>o.k==='tg');return it&&{key:it.key,late:it.late}});
ok(G&&G.key==='~t:gulf ports'&&G.late,tag+'agenda item '+JSON.stringify(G));
ok(await p.evaluate(()=>{closeSheet();AG.mode='week';AG.at=todayISO();agSheet();const b=$('.ag-it .k-tg')?.closest('button');b?.click();return $('#tg-n')?.value==='Gulf Ports'}),tag+'agenda opens the form');
ok(await p.evaluate(()=>{closeSheet();A.palette();const i=$('#pal-q');i.value=t('Target companies');I.pal(i);const x=PAL.items.find(y=>y.title===t('Target companies'));x?.run();return!!$('.tg-sh')}),tag+'palette command');
// remove + undo
await p.evaluate(()=>A['tg-del']({dataset:{k:'~t:gulf ports'}}));
ok(await p.evaluate(()=>!tgOf('Gulf Ports')&&S.cos['~t:gulf ports'].del===1),tag+'removed (tombstone for sync)');
await p.evaluate(()=>$('#toast button').click());await p.waitForTimeout(100);
ok(await p.evaluate(()=>!!tgOf('Gulf Ports')),tag+'undo remove');
// CSV quoting
const C=await p.evaluate(()=>{let out='';const o=window.download;window.download=(n,txt)=>{out=txt};A['tg-csv']();window.download=o;return out});
ok(/"Family owned; <b>succession<\/b>"|"Family owned; <b>succession<\/b>"/.test(C)&&C.startsWith('\ufeff'),tag+'CSV quoted');
// company notes never clobber a target and vice versa
ok(await p.evaluate(()=>{S.cos['gulf ports']={name:'Gulf Ports',note:'ctx',at:new Date().toISOString()};return!!tgOf('Gulf Ports')&&coNote('Gulf Ports')?.note==='ctx'&&!cfAll().some(f=>f.id.startsWith('t:'))}),tag+'separate from company notes and fields');
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
