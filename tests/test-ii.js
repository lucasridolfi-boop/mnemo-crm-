// ii: who decides — company sheet block (empty hint, grouped roles, warning when deals are open and nobody decides),
// roles sheet (select per person, saved on change, cleared with "—", Done goes back), call preparation (own part and
// others at the company), merge keeps the role, garbage value ignored, injection, axe, overflow, 0 JS errors
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;
await p.evaluate(()=>{S.deals.length=0;S.clients.length=0;const X='<img src=x onerror="window.__x=1">';
  S.clients.push({id:'a',firstname:'Amal',name:'Ceo'+X,company:'Gulf Foods',role:'CEO',ints:[],tasks:[]},{id:'b',firstname:'Badr',name:'Cfo',company:'Gulf Foods',role:'CFO',ints:[],tasks:[]},{id:'c',firstname:'Carl',name:'Legal',company:'gulf foods',ints:[],tasks:[],dm:'zzz'},{id:'o',firstname:'Omar',name:'Other',company:'Other Co',ints:[],tasks:[]});
  S.deals.push({id:'D1',title:'Deal',stage:'proposal',value:1e6,cur:'USD',contactId:'a',hist:[]});save();render(true)});
await p.evaluate(()=>A.company({dataset:{k:'Gulf Foods'}}));await p.waitForTimeout(250);
ok(await p.evaluate(()=>!!$('.dm-c .hint')&&!!$('.dm-c .tm-warn')&&!!$('.dm-c [data-a=dm-edit]')),tag+'empty: hint, warning (open deal), button');
ok(await p.evaluate(()=>dmOf(person('c'))===''),tag+'garbage role ignored');
await p.evaluate(()=>$('.dm-c [data-a=dm-edit]').click());await p.waitForTimeout(250);
ok(await p.evaluate(()=>document.querySelectorAll('.dm-sh select[data-c=dm]').length===3),tag+'roles sheet lists the 3 people of the company (case-insensitive)');
let ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe roles '+ax.join());ok(await noOverflow(p),tag+'no overflow roles');
const setRole=(id,v)=>p.evaluate(([id,v])=>{const s=document.querySelector('.dm-sh select[data-id="'+id+'"]');s.value=v;s.dispatchEvent(new Event('change',{bubbles:true}))},[id,v]);
await setRole('a','dec');await setRole('b','blk');await setRole('c','inf');
ok(await p.evaluate(()=>person('a').dm==='dec'&&person('b').dm==='blk'&&person('c').dm==='inf'),tag+'roles saved on change');
await setRole('c','');
ok(await p.evaluate(()=>!('dm' in person('c'))),tag+'cleared with —');
await p.evaluate(()=>$('.dm-sh [data-a=company]').click());await p.waitForTimeout(250);
const C=await p.evaluate(()=>({g:document.querySelectorAll('.dm-g').length,warn:!!$('.dm-c .tm-warn'),txt:$('.dm-c').textContent}));
ok(C.g===2&&!C.warn&&C.txt.includes('Badr'),tag+'back on the company: 2 groups, no warning '+JSON.stringify(C));
ok(await p.evaluate(()=>!window.__x&&!document.querySelector('img[src=x]')),tag+'no injection');
ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe company '+ax.join());ok(await noOverflow(p),tag+'no overflow company');
// call prep
await p.evaluate(()=>{closeSheet();A['cx-open']({dataset:{id:'b'}})});await p.waitForTimeout(250);
const X=await p.evaluate(()=>{const sh=$('.sheet');return{me:sh.querySelector('.dm-me')?.textContent,txt:sh.textContent,blk:t('Can block'),dec:t('Decides')}});
ok(X.me===X.blk&&X.txt.includes(X.dec)&&X.txt.includes('Amal'),tag+'call prep: own part and the decision-maker');
ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe call prep '+ax.join());ok(await noOverflow(p),tag+'no overflow call prep');
ok(await p.evaluate(()=>{closeSheet();A['cx-open']({dataset:{id:'o'}});return!$('.sheet').textContent.includes(t('Who decides at {co}',{co:'Other Co'}))}),tag+'nothing shown when no role is known');
ok(await p.evaluate(()=>{closeSheet();const k={id:'m1',firstname:'M',ints:[],tasks:[]},d={id:'m2',firstname:'M',dm:'dec',ints:[],tasks:[]};S.clients.push(k,d);mergePeople(k,d);return k.dm==='dec'}),tag+'merge keeps the role');
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
