// audit44 (jb) on ix–ja: Today fast with 2 000 people, 400 deals and 50 targets (calls + targets sections); a person
// deleted during a call session is skipped; a phone number with an extension dials the number only; a corrupted job-change
// store does not break Today; a broken d.vc does not break the deal sheet or the comparison; merging two spellings of a
// company keeps its target (and its points); dark mode axe and 320 px Arabic overflow for vc-sh, cq-sh, tg-nsh, yr-sh
const {chromium}=require('playwright');const {open,axe,noOverflow,ok}=require('./lib');
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of [[{width:1280,height:800},'en'],[{width:320,height:640},'ar']]){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;
// scale
const T=await p.evaluate(async()=>{S.clients.length=0;S.deals.length=0;const td=todayISO();
  for(let i=0;i<2000;i++)S.clients.push({id:'c'+i,firstname:'P'+i,name:'X',company:'Co '+(i%300),cadence:i%5?0:7,phone:'+9715'+i,ints:[{id:'i'+i,title:'Call',date:agAdd(td,-(i%90))+'T09:00',src:'call'}],tasks:i%7?[]:[{id:'t'+i,title:'Follow up',due:agAdd(td,-(i%4)),done:false}]});
  for(let i=0;i<400;i++)S.deals.push({id:'d'+i,title:'Deal '+i,stage:['lead','qualified','dd','nego'][i%4],value:1e6,cur:'USD',contactId:'c'+(i*5),hist:[],raise:i%10?null:{target:1},ivs:i%10?[]:[{id:'c'+(i+1),st:'dataroom',at:agAdd(td,-40),hist:[]}]});
  for(let i=0;i<50;i++)tgPut(tgKey('Co '+i),'Co '+i,{why:'w',next:agAdd(td,i%3?20:-1),st:'watch'});
  save();const t0=performance.now();render(true);const r=Math.round(performance.now()-t0);const t1=performance.now();const l=cqList();const c=Math.round(performance.now()-t1);return{r,c,n:l.length,tg:tgTodayL().length}});
ok(T.r<2000&&T.c<400&&T.n===12,tag+'Today with 2 000 people, 400 deals, 50 targets '+JSON.stringify(T));
// deleted person during a call session
const D=await p.evaluate(()=>{A['cq-start']();const first=CQ.q[0].c,second=CQ.q[1].c;S.clients=S.clients.filter(x=>x!==second);CQ.i=0;$('[data-a=cq-r][data-k=skip]').click();const who=$('.cq-who b')?.textContent||'';closeSheet();return{who,second:fn(second)}});
ok(!D.who.includes(D.second),tag+'deleted person skipped in the call session '+JSON.stringify(D));
// phone extension
ok(await p.evaluate(()=>cqTel({phone:'+971 4 123 4567 ext. 22'})==='+97141234567'&&cqTel({phone:'+44 20 7946 0958 x123'})==='+442079460958'&&cqTel({phone:'(04) 123-4567'})==='041234567'),tag+'extensions not dialled');
// corrupted moves
const M=await p.evaluate(()=>{localStorage.setItem('mnemo_moves',JSON.stringify([null,1,{id:'c1',kind:'co',to:'Co 1',from:'Co 2',at:todayISO()},{kind:'co'}]));try{render(true);return{ok:true,sig:tgSig(tgOf('Co 1')).length}}catch(e){return{ok:false,e:e.message}}});
ok(M.ok&&M.sig>=1,tag+'corrupted job-change store ignored '+JSON.stringify(M));
// broken vc
const V=await p.evaluate(()=>{const d=S.deals[0];d.vc={a:123,b:['x'],k:'zz',at:'x',sum:{}};try{A['deal-edit']({dataset:{id:String(d.id)}});A['vc-open']({dataset:{id:String(d.id)}});const r={ok:!!$('.vc-sh')};closeSheet();delete d.vc;return r}catch(e){return{ok:false,e:e.message}}});
ok(V.ok,tag+'broken comparison data does not break the sheet '+JSON.stringify(V));
// company merge keeps the target
const G=await p.evaluate(()=>{S.clients.push({id:'m1',firstname:'M',name:'One',company:'Falcon Holdings',ints:[],tasks:[]},{id:'m2',firstname:'M',name:'Two',company:'Falcon Holding Co',ints:[],tasks:[]});
  tgPut(tgKey('Falcon Holding Co'),'Falcon Holding Co',{why:'target',next:todayISO(),st:'watch',log:[{at:new Date().toISOString(),txt:'seen'}]});coMerge('Falcon Holdings','Falcon Holding Co');const x=tgOf('Falcon Holdings');return{x:!!x,log:x?.log?.length,co:!!(x&&tgCo(x)),old:tgAll().filter(y=>/falcon/i.test(y.name)).length>1,keys:tgAll().filter(y=>/falcon/i.test(y.name)).map(y=>y.k)}});
ok(G.x&&G.log===1&&G.co&&!G.old,tag+'company merge keeps its target and points '+JSON.stringify(G));
// dark mode + narrow
await p.evaluate(()=>{S.clients.length=200;S.deals.length=40;save();render(true);document.documentElement.dataset.theme='dark';document.documentElement.classList.add('dark')});
const d0=await p.evaluate(()=>{const d=S.deals[1];d.vc={k:'ts',a:'Price: USD 10 m.\nExclusivity 30 days.',b:'Price: USD 12 m.\nExclusivity 45 days.\nNew escrow clause.',at:new Date().toISOString()};save();return String(d.id)});
for(const [run,cls] of [[`A['vc-open']({dataset:{id:'${d0}'}})`,'vc-sh'],["A['cq-start']()",'cq-sh'],["A['tg-note']({dataset:{k:tgAll()[0].k,b:''}})",'tg-nsh'],["A.year()",'yr-sh']]){
  await p.evaluate(run);await p.waitForTimeout(250);const ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe dark '+cls+' '+ax.join());ok(await noOverflow(p),tag+'no overflow '+cls);await p.evaluate(()=>closeSheet())}
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
