// audit43 (iw) on is–iv: figures masked in Arabic digits too; answer library fast with thousands of answers (open + typing);
// merging two people keeps their introductions (the "to" side remapped) and meeting next-step tasks; deleting a meeting
// removes its open next-step task (Undo brings it back); intro with a deleted person ignored; dark mode axe and 320 px
// Arabic for qbl-sh, mmp-sh, ob-sh and the intro sheet
const {chromium}=require('playwright');const {open,axe,noOverflow,ok}=require('./lib');
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of [[{width:1280,height:800},'fr'],[{width:320,height:640},'ar']]){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;
await p.evaluate(()=>{S.clients.length=0;S.deals.length=0;const D=n=>agAdd(todayISO(),n),now=new Date().toISOString();
  S.clients.push({id:'a',firstname:'Amal',name:'A',ints:[],tasks:[]},{id:'b',firstname:'Bilal',name:'B',ints:[],tasks:[]},{id:'b2',firstname:'Bilal',name:'B',ints:[],tasks:[]},{id:'k',firstname:'Kim',name:'Client',ints:[],tasks:[]});
  S.clients[0].intros=[{id:'i1',to:'b2',why:'',sa:'yes',sb:'asked',status:'asked',at:now},{id:'i2',to:'gone',status:'asked',at:now}];
  S.deals.push({id:'D1',title:'Deal',mandate:'sell',stage:'dd',value:1,cur:'USD',contactId:'k',hist:[],ivs:[{id:'b',st:'dataroom',hist:[]}],
    qa:[{id:1,q:'What is the EBITDA margin?',a:'الهامش ٢٣٪ وإيرادات ٤٫٥ مليون',st:'done',at:now,by:'b'}],fb:[{id:'f',pid:'b',at:D(-1),src:'call',cc:['val'],note:'pricey'}],
    mms:[{id:'m1',pid:'b',day:D(-1),ag:'Intro',qs:[],next:'Visit',nextDay:D(3)}]});save();mmNextTask(S.deals[0],S.deals[0].mms[0]);save();render(true)});
// Arabic digits
const AR=await p.evaluate(()=>qbNum('الهامش ٢٣٪ وإيرادات ٤٫٥ مليون في ٢٠٢٤'));
ok(!/[٠-٩]{2}٪|٤٫٥/.test(AR)&&AR.includes('[…]'),tag+'Arabic digits masked '+AR);
// delete meeting removes the open next-step task, undo restores
const M=await p.evaluate(()=>{const b=S.clients[1];const before=b.tasks.length;MM.deal='D1';A['mm-del']({dataset:{id:'D1',m:'m1'}});const after=b.tasks.filter(t=>!t.done).length;$('#toast button')?.click();return{before,after,back:b.tasks.filter(t=>!t.done).length,mm:S.deals[0].mms.length}});
ok(M.before===1&&M.after===0&&M.back===1&&M.mm===1,tag+'deleting a meeting removes its next-step task, Undo restores '+JSON.stringify(M));
// intro with a deleted person ignored
ok(await p.evaluate(()=>introPending().length===1&&introsOf(S.clients[0]).length===1),tag+'intro to a deleted person ignored');
// merge b2 into b: intro remapped
const G=await p.evaluate(()=>{mergePeople(S.clients[1],S.clients[2]);const x=S.clients[0].intros.find(y=>y.id==='i1');return{to:x?.to,n:introPending().length}});
ok(G.to==='b'&&G.n===1,tag+'merge keeps the introduction '+JSON.stringify(G));
// scale: answer library
const T=await p.evaluate(()=>{for(let i=0;i<300;i++){const qa=[];for(let j=0;j<20;j++)qa.push({id:j,q:'Question '+j+' about customers revenue litigation contract '+i,a:'Answer '+i+'-'+j+' with USD '+(j+1)+'m and Client'+i+' named',st:'done',at:'2026-12-01'});
    S.clients.push({id:'s'+i,firstname:'Client'+i,name:'X',company:'Co'+i,ints:[],tasks:[]});S.deals.push({id:'S'+i,title:'S'+i,stage:'won',value:1,cur:'USD',contactId:'s'+i,hist:[],qa})}
  let t0=performance.now();A['qbl-open-lib']();const open=performance.now()-t0;const i=$('#qbl-q');t0=performance.now();i.value='litig';i.dispatchEvent(new Event('input',{bubbles:true}));const type=performance.now()-t0;closeSheet();
  S.deals.splice(1);S.clients.splice(4);return{open:Math.round(open),type:Math.round(type)}});
ok(T.open<1500&&T.type<500,tag+'library with 6 000 answers: open and search fast '+JSON.stringify(T));
// dark mode sheets
await p.evaluate(()=>{document.documentElement.dataset.theme='dark';document.documentElement.classList.add('dark')});
for(const [run,cls] of [["A['qbl-open-lib']()",'qbl-sh'],["(S.deals[0].mms.length||S.deals[0].mms.push({id:'m9',pid:'b',day:agAdd(todayISO(),2),qs:[]})),A['mmp-open']({dataset:{id:'D1',m:S.deals[0].mms[0].id}})",'mmp-sh'],["A['ob-open']({dataset:{id:'D1'}})",'ob-sh'],["A.intro({dataset:{iid:'i1'}})",'intro']]){
  await p.evaluate(run);await p.waitForTimeout(250);const ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe dark '+cls+' '+ax.join());ok(await noOverflow(p),tag+'no overflow '+cls);await p.evaluate(()=>closeSheet())}
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
