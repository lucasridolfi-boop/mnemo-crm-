// hg: ⌘K palette — deals found by title / client / company / sector (open ones first), multi-word match, deals to watch
// when empty, "Go to" navigation with shortcut, new commands (new deal, review, fees, cash, my year, shortcuts),
// keyboard run, and the palette no longer hijacks Enter / arrows in the sheet it opened; XSS, axe
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
const seed=()=>{S.deals.length=0;S.clients.length=0;const td=todayISO();
  S.clients.push({id:'k1',firstname:'Karim',name:'Haddad',company:'Oasis Foods',ints:[],tasks:[]});
  S.deals.push({id:'P1',title:'Project Falcon',mandate:'sell',stage:'proposal',stageAt:new Date().toISOString(),value:3e7,cur:'USD',sector:'Logistics',contactId:'k1',hist:[],closeDate:agAdd(td,-3)});
  S.deals.push({id:'P2',title:'Falcon <img src=x> old',mandate:'sell',stage:'won',value:9e9,cur:'USD',contactId:'k1',hist:[]});
  S.deals.push({id:'P3',title:'Desert Rose',mandate:'buy',stage:'lead',value:1e6,cur:'USD',sector:'Hospitality',contactId:'',hist:[]});
  save();render(true)};
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;await p.evaluate(seed);
const pal=async q=>{await p.evaluate(q=>{if(!PAL.open)A.palette();const i=$('#pal-q');i.value=q;I.pal(i)},q);await p.waitForTimeout(80);return p.evaluate(()=>PAL.items.map(x=>({h:x.h,t:x.title.replace(/<[^>]+>/g,'')})))};
let r=await pal('falcon');const dl=r.filter(x=>x.h==='Deals');
ok(dl.length===2&&dl[0].t==='Project Falcon',tag+'deals by title, open first '+JSON.stringify(dl));
ok(!(await p.evaluate(()=>!!$('#pal-list img'))),tag+'no XSS in deal title');
r=await pal('oasis');ok(r.some(x=>x.h==='Deals'&&x.t==='Project Falcon'),tag+'deal by client company');
r=await pal('hospitality');ok(r.some(x=>x.h==='Deals'&&x.t==='Desert Rose'),tag+'deal by sector');
r=await pal('rose desert');ok(r.some(x=>x.h==='Deals'&&x.t==='Desert Rose'),tag+'multi-word match in any order');
r=await pal('');ok(r.some(x=>x.h==='Deals to watch'&&x.t==='Project Falcon')&&r.some(x=>x.h==='Go to'),tag+'empty: deals to watch and Go to');
const lbl=await p.evaluate(()=>({nd:t('New deal'),rv:t('Review my deals'),ca:t('Cash forecast · next 90 days'),yr:t('My year'),dl:t('Deals'),st:t('Settings')}));
ok(['nd','rv','ca','yr'].every(k=>r.some(x=>x.h==='Actions'&&x.t===lbl[k])),tag+'new commands listed');
let ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe '+ax.join());ok(await noOverflow(p),tag+'no overflow');
// Go to Deals by typing
r=await pal(lbl.dl.slice(0,4));ok(r.some(x=>x.h==='Go to'&&x.t.startsWith(lbl.dl)),tag+'Go to found by typing');
await p.evaluate(()=>{PAL.idx=PAL.items.findIndex(x=>x.h==='Go to');palDraw()});await p.keyboard.press('Enter');await p.waitForTimeout(250);
ok(await p.evaluate(()=>S.view==='deals'&&!PAL.open&&!$('#scrim').classList.contains('on')),tag+'Enter runs Go to Deals');
// open a deal from the palette, then Enter / arrows in that sheet no longer run the palette
await pal('falcon');await p.keyboard.press('Enter');await p.waitForTimeout(300);
ok(await p.evaluate(()=>$('#d-title')?.value==='Project Falcon'&&!PAL.open),tag+'Enter opens the deal');
await p.evaluate(()=>{$('#d-title').blur()});await p.keyboard.press('ArrowDown');await p.keyboard.press('Enter');await p.waitForTimeout(250);
ok(await p.evaluate(()=>$('#d-title')?.value==='Project Falcon'),tag+'palette does not hijack the next sheet');
await p.evaluate(()=>closeSheet());
// commands run
r=await pal(lbl.ca.split(' ')[0]);await p.evaluate(t0=>{PAL.idx=PAL.items.findIndex(x=>x.title===t0);PAL.items[PAL.idx].run()},lbl.ca);await p.waitForTimeout(250);
ok(await p.evaluate(()=>!!$('.ca-sh')),tag+'cash forecast from the palette');
await pal('');await p.evaluate(t0=>PAL.items.find(x=>x.title===t0).run(),lbl.rv);await p.waitForTimeout(250);
ok(await p.evaluate(()=>!!$('.wr-sh')),tag+'deal review from the palette');
await pal('');await p.evaluate(t0=>PAL.items.find(x=>x.title===t0).run(),lbl.nd);await p.waitForTimeout(250);
ok(await p.evaluate(()=>!!$('#d-title')&&$('#d-title').value===''),tag+'new deal from the palette');
await pal('');await p.evaluate(t0=>PAL.items.find(x=>x.h==='Go to'&&x.title===t0).run(),lbl.st);await p.waitForTimeout(250);
ok(await p.evaluate(()=>$('#scrim').classList.contains('on')),tag+'Settings from the palette');
await p.evaluate(()=>closeSheet());
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
