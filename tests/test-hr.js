// hr: present to the client — full screen process report from the deal sheet, never a party name, never an internal or
// confidential note, larger / smaller text, Esc and Exit return focus, Tab stays inside, axe, overflow, 0 JS errors
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;
await p.evaluate(()=>{S.deals.length=0;S.clients.length=0;const D=n=>new Date(Date.now()-n*864e5).toISOString(),td=todayISO();
  S.clients.push({id:'k1',firstname:'Karim',name:'Haddad',ints:[{id:'n1',src:'note',title:'Secret',date:agAdd(td,-1)+'T10:00',tr:'Founder wants to sell below asking',conf:true}],tasks:[]},{id:'b1',firstname:'Zoran',name:'Bidwell',company:'Zenith Equity',ints:[],tasks:[]},{id:'b2',firstname:'Lina',name:'Quartz',company:'Quartz Holdings',ints:[],tasks:[]});
  S.deals.push({id:'P1',title:'Project Atlas',mandate:'sell',stage:'negotiation',value:3e7,contactId:'k1',notes:'INTERNAL: client floor is 25m',hist:[],raise:{target:3e7},
    check:[{id:'c1',title:'Management presentation',due:agAdd(td,5),done:false}],
    ivs:[{id:'b1',st:'offer',amt:28e6,at:D(3),terms:{cond:'Zenith Equity requires a 12 month lock-up'},hist:[{st:'offer',at:D(3)}]},{id:'b2',st:'dataroom',at:D(10),hist:[{st:'dataroom',at:D(10)}]}]});save();render(true)});
await p.evaluate(()=>A['deal-edit']({dataset:{id:'P1'}}));await p.waitForTimeout(250);
ok(await p.evaluate(()=>!!$('.sheet [data-a=pm-open]')),tag+'button in the deal sheet');
await p.evaluate(()=>$('.sheet [data-a=pm-open]').click());await p.waitForTimeout(700);
const V=await p.evaluate(()=>{const f=$('#pm-f'),txt=f.contentDocument.body.innerText;return{on:!!$('#pm.on'),sheet:$('#scrim').classList.contains('on'),focus:document.activeElement?.id,
  names:/Zoran|Bidwell|Zenith|Lina|Quartz/i.test(txt),internal:/INTERNAL|floor|Founder wants/i.test(txt),party:txt.includes(t('Party {x}',{x:'A'})),step:txt.includes('Management presentation'),title:txt.includes('Project Atlas')}});
ok(V.on&&!V.sheet&&V.focus==='pm-x',tag+'full screen, sheet closed, focus on Exit');
ok(!V.names&&!V.internal&&V.party&&V.step&&V.title,tag+'no names, no internal notes, Party A, next steps '+JSON.stringify(V));
let ax=await axe(p,'#pm');ok(!ax.length,tag+'axe '+ax.join());ok(await noOverflow(p),tag+'no overflow');
ok(await p.evaluate(async()=>{const z0=PM.z;A['pm-z']({dataset:{k:'1'}});await new Promise(r=>setTimeout(r,300));const z1=PM.z;for(let i=0;i<10;i++)A['pm-z']({dataset:{k:'1'}});const zmax=PM.z;A['pm-z']({dataset:{k:'-1'}});return z0===(innerWidth<700?1:1.25)&&Math.abs(z1-z0-.15)<1e-9&&zmax===2&&PM.z===1.85&&$('#pm-f').srcdoc.includes('zoom:1.85')}),tag+'larger / smaller text, bounded');
await p.keyboard.press('Shift+Tab');await p.waitForTimeout(50);
ok(await p.evaluate(()=>$('#pm').contains(document.activeElement)),tag+'Tab stays inside');
await p.keyboard.press('Escape');await p.waitForTimeout(150);
ok(await p.evaluate(()=>!$('#pm.on')&&!document.documentElement.classList.contains('pm-on')),tag+'Esc leaves');
ok(await p.evaluate(()=>{A['pm-open']({dataset:{id:'P1'}});A['pm-exit']();return!$('#pm.on')&&!PM.id}),tag+'Exit leaves');
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
