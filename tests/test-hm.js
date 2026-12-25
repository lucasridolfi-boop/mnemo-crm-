// hm: responsiveness — step durations from the history (their moves only), live wait, medians across processes with
// defaults below 3 samples, slow flag (>1.5× and +5 days) on the tracker row, in the deal review and the sheet, button
// count, declined parties never slow, axe, overflow
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
const seed=()=>{S.deals.length=0;S.clients.length=0;const D=n=>new Date(Date.now()-n*864e5).toISOString();
  const P=(id,f)=>({id,firstname:f,name:'X',company:f+' Capital',ints:[],tasks:[]});
  S.clients.push({id:'k1',firstname:'Karim',name:'H',ints:[],tasks:[]},P('b1','Fast'),P('b2','Slow'),P('b3','Gone'),P('b4','Mid'));
  S.deals.push({id:'Q1',title:'Project Quick',mandate:'sell',stage:'negotiation',value:1e7,cur:'USD',contactId:'k1',hist:[],raise:{target:0},ivs:[
    {id:'b1',st:'dataroom',at:D(10),hist:[{st:'contacted',at:D(40)},{st:'ndasent',at:D(37)},{st:'nda',at:D(33)},{st:'dataroom',at:D(10)}]},
    {id:'b2',st:'ndasent',at:D(25),hist:[{st:'contacted',at:D(40)},{st:'ndasent',at:D(25)}]},
    {id:'b3',st:'declined',at:D(5),hist:[{st:'contacted',at:D(60)},{st:'declined',at:D(5)}]},
    {id:'b4',st:'nda',at:D(20),hist:[{st:'contacted',at:D(30)},{st:'ndasent',at:D(26)},{st:'nda',at:D(20)}]}]});
  save();render(true)};
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;await p.evaluate(seed);
const O=await p.evaluate(()=>{const l=ivsOf(S.deals[0]);return l.map(x=>JSON.stringify(swOf(x)))});
ok(O[0]==='{"done":{"contacted":3,"ndasent":4},"wait":{"k":"dataroom","d":10}}'&&O[1]==='{"done":{"contacted":15},"wait":{"k":"ndasent","d":25}}'&&O[2]==='{"done":{"contacted":55},"wait":null}',tag+'durations '+O.join(' '));
const N=await p.evaluate(()=>swNorm());
ok(N.contacted.n===4&&N.contacted.d===4&&N.ndasent.n===2&&N.ndasent.d===7&&N.dataroom.d===21,tag+'medians, defaults below 3 '+JSON.stringify(N));
ok(await p.evaluate(()=>swSlow(S.deals[0]).map(o=>o.x.id).join()==='b2'),tag+'slow: NDA unsigned for 25 days, declined never slow');
ok(await p.evaluate(()=>swBtn(S.deals[0]).includes(t('1 slow'))),tag+'button count');
await p.evaluate(()=>A['deal-edit']({dataset:{id:'Q1'}}));await p.waitForTimeout(300);
ok(await p.evaluate(()=>document.querySelectorAll('.sheet .sw-slow').length===1&&$('.sheet .sw-slow').textContent.includes(t('NDA signature'))&&!!$('.sheet [data-a=sw-open]')),tag+'tracker row flag');
await p.evaluate(()=>A['sw-open']({dataset:{id:'Q1'}}));await p.waitForTimeout(250);
const U=await p.evaluate(()=>({rows:document.querySelectorAll('.sw-sh .sw-r:not(.sw-hd)').length,first:$('.sw-sh .sw-r:not(.sw-hd) b')?.textContent,bad:document.querySelectorAll('.sw-sh .sw-c.bad').length,wait:document.querySelectorAll('.sw-sh .sw-c small').length}));
ok(U.rows===4&&U.first.startsWith('Slow')&&U.bad===3&&U.wait===2,tag+'sheet '+JSON.stringify(U));
let ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe '+ax.join());ok(await noOverflow(p),tag+'no overflow');
ok(await p.evaluate(()=>{closeSheet();A['wr-open']();return[...document.querySelectorAll('.wr-sh .wr-w .chip')].some(c=>c.textContent===t('1 slow party'))}),tag+'deal review signal');
ok(await p.evaluate(()=>{closeSheet();const x=ivsOf(S.deals[0])[1];ivSet(S.deals[0],x.id,'nda');return!swSlow(S.deals[0]).length}),tag+'flag clears once they move');
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
