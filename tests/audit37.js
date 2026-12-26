// audit37 (hs) on ho–hr: past tentative holds are not contact and leave the agenda; confirming one releases the others
// (Undo); change log cost on a large book; HTML injection in the slots, change log, responsiveness follow-up and
// presentation; the presentation survives a re-render; Arabic city names; CSV formula injection; dark mode axe
const {chromium}=require('playwright');const {open,axe,noOverflow,ok}=require('./lib');
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of [[{width:1280,height:800},'en'],[{width:320,height:640},'ar']]){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;
await p.evaluate(()=>{S.deals.length=0;S.clients.length=0;const X='<img src=x onerror="window.__x=1">';
  S.clients.push({id:'h1',firstname:'Hana'+X,name:'Test',city:'الرياض',ints:[],tasks:[]},{id:'b1',firstname:'Evil'+X,name:'=HYPERLINK("x")',company:X,ints:[],tasks:[]});
  S.deals.push({id:'D1',title:'Deal '+X,mandate:'sell',stage:'proposal',value:1e6,contactId:'h1',hist:[],raise:{target:0},check:[{id:'c1',title:'Step '+X,due:agAdd(todayISO(),3),done:false}],ivs:[]});save();render(true)});
// 1) holds
const H=await p.evaluate(()=>{const c=person('h1');c.ints.push({id:'old',title:'Hold',src:'meeting',date:agAdd(todayISO(),-3)+'T10:00',hold:'B0'});DV++;
  const past=lastTouch(c),inAg=agItems(agAdd(todayISO(),-5),todayISO()).some(o=>o.c===c);return{past,inAg}});
ok(H.past===null&&!H.inAg,tag+'a past hold is not contact and leaves the agenda '+JSON.stringify(H));
ok(await p.evaluate(()=>slWhere(person('h1')).tz==='Asia/Riyadh'),tag+'Arabic city name gives the time zone');
ok(await p.evaluate(()=>{A['sl-open']({dataset:{id:'h1'}});A['sl-hold']({dataset:{id:'h1'}});const c=person('h1'),h=c.ints.filter(x=>x.hold&&x.hold!=='B0');if(h.length!==3)return false;
  A['sl-ok']({dataset:{id:'h1',e:h[1].id}});const after=c.ints.filter(x=>x.hold&&x.hold!=='B0').length,kept=c.ints.find(x=>x.id===h[1].id);const r1=after===0&&kept&&!kept.hold&&c.ints.some(x=>x.id==='old');
  $('#toast button').click();return r1&&c.ints.filter(x=>x.hold&&x.hold!=='B0').length===3}),tag+'confirm keeps one, releases the others, Undo restores');
await p.evaluate(()=>{closeSheet();A['sl-open']({dataset:{id:'h1'}});A['sl-hold']({dataset:{id:'h1'}});go('people','h1');render()});await p.waitForTimeout(300);
ok(await p.evaluate(async()=>{const b=document.querySelectorAll('[data-a=sl-ok]');if(b.length!==6)return'n='+b.length;b[0].click();await new Promise(r=>setTimeout(r,200));return document.querySelectorAll('[data-a=sl-ok]').length===3}).then(v=>v===true),tag+'timeline: Tentative + Confirm this slot');
// 2) injection
for(const a of ["A['sl-open']({dataset:{id:'h1'}})","(()=>{const d=S.deals[0];d.ivs=[{id:'b1',st:'ndasent',at:new Date(Date.now()-40*864e5).toISOString(),hist:[{st:'contacted',at:new Date(Date.now()-45*864e5).toISOString()},{st:'ndasent',at:new Date(Date.now()-40*864e5).toISOString()}]}];save();setStage(d,'negotiation');save();A['jl-open']({dataset:{id:'D1'}})})()","A['sw-open']({dataset:{id:'D1'}})","A['pm-open']({dataset:{id:'D1'}})"]){
  await p.evaluate(x=>{closeSheet();eval(x)},a);await p.waitForTimeout(500);
  ok(await p.evaluate(()=>!window.__x&&!document.querySelector('.sheet img[src=x],#pm img[src=x]')&&!($('#pm-f')?.contentDocument?.querySelector('img[src=x]'))),tag+'no injection '+a.slice(0,30))}
// 3) presentation survives a re-render, dark mode axe
ok(await p.evaluate(()=>{render(true);return!!$('#pm.on')&&!!$('#pm-f')}),tag+'presentation survives a re-render');
await p.evaluate(()=>{document.documentElement.dataset.theme='dark';document.documentElement.classList.add('dark')});
let ax=await axe(p,'#pm');ok(!ax.length,tag+'axe dark presentation '+ax.join());
await p.evaluate(()=>{A['pm-exit']();A['jl-open']({dataset:{id:'D1'}})});await p.waitForTimeout(200);
ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe dark change log '+ax.join());ok(await noOverflow(p),tag+'no overflow change log');
await p.evaluate(()=>{document.documentElement.dataset.theme='';document.documentElement.classList.remove('dark')});
// 4) CSV formula injection
const csv=await p.evaluate(()=>{let o='';const dl=window.download;window.download=(n,c)=>{o=c};A['jl-csv']({dataset:{id:'D1'}});window.download=dl;return o});
ok(csv.length>20&&!/(^|[,;\n"])=HYPERLINK/.test(csv),tag+'CSV neutralises formulas');
// 5) change log cost on a large book
const ms=await p.evaluate(()=>{closeSheet();for(let i=0;i<400;i++)S.deals.push({id:'L'+i,title:'L'+i,stage:'proposal',value:i,hist:[],fee:{pct:2,tiers:[{upTo:1e7,pct:3}]},ivs:Array.from({length:30},(_,j)=>({id:'b1',st:'contacted'}))});jlBase();
  const t0=performance.now();for(let k=0;k<5;k++){S.deals[5].value=k+1;save()}return(performance.now()-t0)/5});
ok(ms<120,tag+'save with 400 deals × 30 parties '+Math.round(ms)+' ms');
await p.evaluate(()=>closeSheet());
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
