// audit40 (ih) on id–ig: do-not-contact people unchecked and labelled in the pick lists (investor update, process
// letter, change several), HTML injection (step owner, do-not-contact note and company, announcement fields), dark mode
// axe and 320 px Arabic for ck-w-sh / dnc-sh / pg-sh / nw-sh, edge cases (sample people never suggested for
// prospecting, a do-not-contact company with an odd name, announcement for a buy-side and a raise, owner cleared on a
// deleted step, garbage dnc value)
const {chromium}=require('playwright');const {open,axe,noOverflow,ok}=require('./lib');
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of [[{width:1280,height:800},'fr'],[{width:320,height:640},'ar']]){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;
await p.evaluate(()=>{S.deals.length=0;S.clients.length=0;const X='<img src=x onerror="window.__x=1">',td=todayISO();
  S.clients.push({id:'k1',firstname:'Kim'+X,name:'Client',company:'Acme '+X,ints:[],tasks:[]},{id:'i1',firstname:'Ivy',name:'Inv',company:'Fund A',ints:[],tasks:[]},
    {id:'i2',firstname:'Ian',name:'Blocked',company:'Fund B',ints:[],tasks:[],dnc:{why:'asked',note:'Note '+X}},{id:'s1',firstname:'Sam',name:'Sample',sample:true,ints:[],tasks:[]},{id:'g1',firstname:'Gary',name:'Bad',ints:[],tasks:[],dnc:'yes'});
  S.cos['~n:'+normCo('Acme '+X)]={name:'Acme '+X,why:'conflict',at:new Date().toISOString()};
  S.deals.push({id:'R1',title:'Raise '+X,stage:'proposal',value:2e7,cur:'USD',contactId:'k1',hist:[],raise:{target:2e7},ivs:[{id:'i1',st:'nda',hist:[]},{id:'i2',st:'nda',hist:[]}],
    check:[{id:'c1',title:'Step '+X,who:'Who '+X,due:agAdd(td,-1)}]},
    {id:'W1',title:'Buy '+X,mandate:'buy',stage:'won',value:1e7,cur:'USD',contactId:'k1',hist:[],tomb:{ok:td,cp:'Target '+X,cl:'Client '+X}},
    {id:'W2',title:'Raise won',stage:'won',value:1e7,cur:'USD',contactId:'k1',hist:[],raise:{target:1e7},tomb:{ok:td,amt:true}});
  S.cfg.goal={n:2,scope:'all'};S.cfg.pgoal={n:2};saveCfg();save();render(true)});
// edge
ok(await p.evaluate(()=>!pgState().next.some(c=>c.sample)),tag+'sample people never suggested for prospecting');
ok(await p.evaluate(()=>dncOf(person('g1'))===null&&dncOf(person('k1'))?.src==='co'),tag+'garbage dnc ignored, odd company name matched');
const N=await p.evaluate(()=>{NW.k='li';NW.lg='';return[nwPlain(S.deals[1],'en'),nwPlain(S.deals[2],'en')]});
ok(N[0].includes('has acquired Target <img')&&N[1].includes('has raised')&&N[1].includes('10')&&N[1].includes('Placement adviser'),tag+'announcement for buy-side and raise (amount shown when allowed)');
// pick lists
for(const a of ['rz-upd','pl-new']){await p.evaluate(x=>{closeSheet();A[x]({dataset:{id:'R1'}})},a);await p.waitForTimeout(250);
  const r=await p.evaluate(()=>{const box=document.querySelector('.sheet input[type=checkbox][data-upd="i2"],.sheet input[type=checkbox][data-pl="i2"]'),ok1=document.querySelector('.sheet input[type=checkbox][data-upd="i1"],.sheet input[type=checkbox][data-pl="i1"]');return{has:!!box,checked:box?.checked,label:!!box?.closest('label')?.querySelector('.dnc-c'),other:ok1?.checked}});
  ok(r.has&&r.checked===false&&r.label&&r.other===true,tag+a+': do-not-contact unchecked and labelled '+JSON.stringify(r))}
ok(await p.evaluate(()=>{closeSheet();bsSheet(S.deals[0],['i1','i2']);const b2=$('.sheet [data-bs="i2"]'),b1=$('.sheet [data-bs="i1"]');return b2&&!b2.checked&&b1.checked}),tag+'change several: preselection skips do-not-contact');
// injection + dark axe + overflow
await p.evaluate(()=>{document.documentElement.dataset.theme='dark';document.documentElement.classList.add('dark')});
for(const [a,cls] of [["A['ck-who']({dataset:{id:'R1',ck:'c1'}})",'ck-w-sh'],["A['dnc-open']({dataset:{id:'i2'}})",'dnc-sh'],["A['pg-edit']()",'pg-sh'],["A['nw-open']({dataset:{id:'W1'}})",'nw-sh'],["A['deal-edit']({dataset:{id:'R1'}})",'deal']]){
  await p.evaluate(x=>{closeSheet();eval(x)},a);await p.waitForTimeout(250);
  ok(await p.evaluate(()=>!window.__x&&!document.querySelector('img[src=x]')),tag+'no injection '+cls);
  const ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe dark '+cls+' '+ax.join());ok(await noOverflow(p),tag+'no overflow '+cls)}
await p.evaluate(()=>{closeSheet();go('people','i2')});await p.waitForTimeout(400);
ok(await p.evaluate(()=>!window.__x&&!document.querySelector('img[src=x]')&&!!$('.dnc-b')),tag+'person page banner: no injection');
let ax=await axe(p,'#view');ok(!ax.length,tag+'axe dark person page '+ax.join());
await p.evaluate(()=>go('home'));await p.waitForTimeout(400);
ok(await p.evaluate(()=>!window.__x&&!document.querySelector('img[src=x]')),tag+'Today: no injection');
ax=await axe(p,'#view');ok(!ax.length,tag+'axe dark Today '+ax.join());ok(await noOverflow(p),tag+'no overflow Today');
await p.evaluate(()=>{delete S.cfg.goal;delete S.cfg.pgoal;saveCfg();document.documentElement.dataset.theme='';document.documentElement.classList.remove('dark')});
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
