// fl: approach waves — plan, add (template / custom), assign parties, results per wave, launch → teaser limited to the wave,
// row label, "ready for the next wave" after 14 days, calendar, delete + undo, guards, XSS, merge, closed deal
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
const seed=()=>{const td=todayISO(),T=n=>agAdd(td,-n)+'T10:00:00Z';
  S.clients.push(...[1,2,3,4,5,6,7,8].map(i=>({id:'v'+i,firstname:'Party'+i,name:'Test',company:'Firm '+i,ints:[]})));
  S.deals.push({id:'V1',title:'Falcon Logistics',mandate:'sell',stage:'qualified',value:1,cur:'USD',hist:[],raise:{target:1},tz:{codename:'Project Azure',headline:'A regional leader',overview:'Strong growth.'},
    ivs:[...[1,2,3,4,5,6].map(i=>({id:'v'+i,st:'contacted',at:T(3),hist:[{st:'contacted',at:T(3)}]})),{id:'v7',st:'nda',at:T(2),hist:[{st:'contacted',at:T(5)},{st:'nda',at:T(2)}]},{id:'v8',st:'declined',at:T(1),hist:[{st:'declined',at:T(1)}]}]});
  S.deals.push({id:'V2',title:'Closed',stage:'won',value:1,hist:[],raise:{target:1},ivs:[{id:'v1',st:'offer'},{id:'v2',st:'declined'}]});
  save();render(true)};
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;
await p.evaluate(seed);
await p.evaluate(()=>A['fn-open']({dataset:{id:'V1'}}));await p.waitForTimeout(300);
ok(await p.evaluate(()=>!!$('#rz-V1 [data-a=wv-open]')),tag+'Plan in waves offered');
await p.click('#rz-V1 [data-a=wv-open]');await p.waitForTimeout(200);
ok(await p.evaluate(()=>$('.sheet').classList.contains('wv-sh')&&document.querySelectorAll('.wv-tpl .chip').length===4),tag+'wave sheet with 4 suggestions');
await p.click('.wv-tpl .chip[data-k="Strategic buyers"]');await p.waitForTimeout(200);
ok(await p.evaluate(()=>{const d=S.deals.find(x=>x.id==='V1');return d.waves.length===1&&d.ivs.every(x=>x.wv===d.waves[0].id)}),tag+'first wave takes everyone');
ok(await p.evaluate(()=>document.querySelectorAll('.wv-tpl .chip').length===3),tag+'used suggestion disappears');
await p.click('.wv-new [data-a=wv-add]');ok(await p.evaluate(()=>document.activeElement?.id==='wv-n'&&S.deals.find(x=>x.id==='V1').waves.length===1),tag+'empty name → focus');
await p.fill('#wv-n','Asian strategics');await p.press('#wv-n','Enter');await p.waitForTimeout(200);
ok(await p.evaluate(()=>{const d=S.deals.find(x=>x.id==='V1');return d.waves.length===2&&d.waves[1].name==='Asian strategics'&&d.ivs.every(x=>x.wv===d.waves[0].id)}),tag+'second wave by name (Enter), nobody moved');
for(const id of ['v4','v5','v6']){await p.selectOption(`.wv-sh [data-c=wv-set][data-p=${id}]`,await p.evaluate(()=>String(S.deals.find(x=>x.id==='V1').waves[1].id)));await p.waitForTimeout(150)}
ok(await p.evaluate(()=>{const d=S.deals.find(x=>x.id==='V1'),w2=d.waves[1].id;return['v4','v5','v6'].every(id=>String(d.ivs.find(x=>x.id===id).wv)===String(w2))}),tag+'parties moved to wave 2');
const R=await p.evaluate(()=>{const d=S.deals.find(x=>x.id==='V1');return{t:wvResTxt(wvRes(wvIn(d,d.waves[0]))),exp:[t('{n} parties',{n:5}),t('{n} NDA signed',{n:1}),t('1 declined')].join(' · ')}});
ok(R.t===R.exp,tag+'wave 1 result '+R.t);
await p.selectOption('.wv-sh [data-c=wv-set][data-p=v6]','');await p.waitForTimeout(150);
ok(await p.evaluate(()=>!('wv' in S.deals.find(x=>x.id==='V1').ivs.find(x=>x.id==='v6'))&&$('.wv-sh').textContent.includes(t('Not in a wave'))),tag+'no wave → listed apart');
let ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe waves sheet '+ax.join());ok(await noOverflow(p),tag+'no overflow waves sheet');
// launch wave 1 → teaser to wave 1 only
await p.click('.wv-c [data-a=wv-go]');await p.waitForTimeout(250);
const L=await p.evaluate(()=>({at:S.deals.find(x=>x.id==='V1').waves[0].at,ids:[...document.querySelectorAll('[data-tzs]')].map(e=>e.dataset.tzs).sort().join(),title:$('.sheet-h h2').textContent}));
ok(!L.at,tag+'not launched until the messages are prepared');
ok(await p.evaluate(()=>{const f=window.bulkNext;window.bulkNext=()=>{};A['tzs-go']();window.bulkNext=f;return S.deals.find(x=>x.id==='V1').waves[0].at===todayISO()}),tag+'launch date recorded');
ok(L.ids==='v1,v2,v3',tag+'teaser limited to the wave\'s contacted parties '+L.ids);
ok(L.title.includes(await p.evaluate(()=>t('Wave {n}',{n:1}))),tag+'teaser sheet names the wave');
// tracker row + next-wave hint
await p.evaluate(()=>{const d=S.deals.find(x=>x.id==='V1');d.waves[0].at=agAdd(todayISO(),-15);save();closeSheet();A['fn-open']({dataset:{id:'V1'}})});await p.waitForTimeout(300);
ok(await p.evaluate(()=>[...document.querySelectorAll('#rz-V1 .wv-t')].length===7),tag+'wave label on rows in a wave');
ok(await p.evaluate(()=>!!$('#rz-V1 .wv-nx')&&$('#rz-V1 .wv-b [data-a=wv-go]').textContent.includes(t('Launch wave {n}',{n:2}))),tag+'ready for wave 2 after 14 days');
ax=await axe(p,'#rz-V1');ok(!ax.length,tag+'axe tracker '+ax.join());ok(await noOverflow(p),tag+'no overflow tracker');
ok(await p.evaluate(()=>calOf(S.deals.find(x=>x.id==='V1')).some(x=>x.k==='wv'&&x.st==='done')),tag+'launch in the process calendar');
// delete + undo
await p.evaluate(()=>A['wv-open']({dataset:{id:'V1'}}));await p.waitForTimeout(150);
const w2=await p.evaluate(()=>String(S.deals.find(x=>x.id==='V1').waves[1].id));
await p.click(`.wv-sh [data-a=wv-del][data-w="${w2}"]`);await p.waitForTimeout(150);
ok(await p.evaluate(()=>{const d=S.deals.find(x=>x.id==='V1');return d.waves.length===1&&!('wv' in d.ivs.find(x=>x.id==='v4'))}),tag+'wave removed, its parties freed');
await p.click('#toast button');await p.waitForTimeout(150);
ok(await p.evaluate(w2=>{const d=S.deals.find(x=>x.id==='V1');return d.waves.length===2&&String(d.ivs.find(x=>x.id==='v4').wv)===w2},w2),tag+'undo');
// XSS
await p.fill('#wv-n','<img src=x onerror=window.__x=1>');await p.click('.wv-new [data-a=wv-add]');await p.waitForTimeout(200);
await p.evaluate(()=>{closeSheet();A['fn-open']({dataset:{id:'V1'}})});await p.waitForTimeout(250);
ok(await p.evaluate(()=>!window.__x&&!document.querySelector('.wv-b img, .wv-sh img')),tag+'wave names escaped');
// closed deal, merge
await p.evaluate(()=>{closeSheet();A['fn-open']({dataset:{id:'V2'}})});await p.waitForTimeout(250);
ok(await p.evaluate(()=>!$('#rz-V2 [data-a=wv-open]')),tag+'no planning on a closed deal');
ok(await p.evaluate(()=>{const a={id:'m1',title:'M',stage:'lead',hist:[],ivs:[{id:'v1',st:'nda'}]},z={id:'m2',title:'M',stage:'lead',hist:[],waves:[{id:'w9',name:'X'}],ivs:[{id:'v1',st:'nda',wv:'w9'}]};S.deals.push(a,z);mergeDeals(a,z);return a.waves.length===1&&a.ivs[0].wv==='w9'}),tag+'merge keeps waves and assignments');
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
