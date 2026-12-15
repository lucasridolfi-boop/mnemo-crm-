// ez: process calendar — every key date of a deal on one timeline, grouped, done / late / to come; sheet with bar + list
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;
await p.evaluate(()=>{const D=n=>agAdd(todayISO(),n),T=n=>D(n)+'T10:00:00Z';
  ['z1','z2','z3'].forEach((id,i)=>S.clients.push({id,firstname:['Lina','Tarek','Yusuf'][i],name:'Q',ints:[],createdAt:T(-60)}));
  S.deals.push({id:'zd',title:'Desert Solar sale',stage:'negotiation',value:3e7,cur:'USD',mandate:'sell',stageAt:T(-60),createdAt:T(-60),hist:[],closeDate:D(45),raise:{target:3e7},
    tzSent:{z1:D(-50),z2:D(-50),z3:D(-48)},pl:{z1:D(-20),z2:D(-20)},plDue:D(-5),
    ivs:[{id:'z1',st:'offer',at:T(-6),amt:3e7,hist:[{st:'nda',at:T(-40)},{st:'dataroom',at:T(-30)},{st:'offer',at:T(-6)}],terms:{until:D(10)}},
         {id:'z2',st:'dataroom',at:T(-30),hist:[{st:'nda',at:T(-40)},{st:'dataroom',at:T(-30)}]},
         {id:'z3',st:'declined',at:T(-10),hist:[{st:'declined',at:T(-10)}]}],
    excl:{id:'z1',from:D(-2),until:D(28)},
    check:[{id:1,title:'Vendor DD report',done:true,due:D(-25)},{id:2,title:'SPA first draft',done:false,due:D(-3)},{id:3,title:'Signing',done:false,due:D(30)}],
    cps:[{id:1,txt:'Grid connection consent',st:'open',due:D(20)},{id:2,txt:'Lender consent',st:'met',due:D(-1)}],
    qa:[{q:'a',st:'open',due:D(-1)},{q:'b',st:'open',due:D(-1)},{q:'c',st:'done',a:'x',due:D(-8)}]});
  S.deals.push({id:'ze',title:'Empty',stage:'lead',value:1,cur:'USD',hist:[]});
  save();render(true)});
const c=await p.evaluate(()=>calOf(S.deals.find(d=>d.id==='zd')).map(x=>x.k+'|'+x.st+'|'+x.n+'|'+x.label));
const has=(re)=>c.some(x=>re.test(x));
ok(has(/^tz\|done\|2\|/)&&has(/^tz\|done\|1\|/),tag+'teasers grouped by day (2 + 1)');
ok(has(/^nda\|done\|2\|/)&&has(/^dr\|done\|2\|/)&&has(/^pl\|done\|2\|/),tag+'NDA, data room, process letters grouped');
ok(has(/^od\|late\|/),tag+'offer deadline passed with a party still waiting → late');
ok(has(/^of\|done\|1\|/)&&has(/^ou\|next\|.*Lina/),tag+'offer received + validity');
ok(c.filter(x=>/^ex\|/.test(x)).length===2,tag+'exclusivity start and end');
ok(has(/^ck\|done\|.*Vendor DD/)&&has(/^ck\|late\|.*SPA/)&&has(/^ck\|next\|.*Signing/),tag+'milestones done / late / next');
ok(has(/^cl\|next\|.*Grid/)&&has(/^cl\|done\|.*Lender/),tag+'closing conditions');
ok(has(/^qa\|late\|2\|/)&&!c.some(x=>/^qa\|.*\|1\|/.test(x)),tag+'DD answers grouped, answered ones out');
ok(has(/^close\|next\|/)&&/^start\|/.test(c[0])&&/^close\|/.test(c[c.length-1]),tag+'starts with mandate, ends with target closing');
// button + sheet
await p.evaluate(()=>A['deal-edit']({dataset:{id:'zd'}}));await p.waitForTimeout(300);
ok(/3/.test(await p.evaluate(()=>$('[data-a=cal-open]').textContent)),tag+'button shows 3 late');
await p.click('[data-a=cal-open]');await p.waitForTimeout(300);
const sh=await p.evaluate(()=>({late:document.querySelectorAll('.cal-r.late').length,dots:document.querySelectorAll('.cal-dot').length,today:!!$('.cal-today'),more:!!$('[data-a=cal-past]'),first:$('.cal-r b')?.textContent}));
ok(sh.late===3&&sh.dots===c.length&&sh.today,tag+'sheet: 3 missed on top, one dot per date '+JSON.stringify(sh)+' '+c.length);
ok(sh.more,tag+'older past dates folded');
let ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe '+ax.join());
const n0=await p.evaluate(()=>document.querySelectorAll('.cal-r').length);await p.click('[data-a=cal-past]');await p.waitForTimeout(200);
ok(await p.evaluate(()=>document.querySelectorAll('.cal-r').length)>n0,tag+'show all past');
const pos=await p.evaluate(()=>[...document.querySelectorAll('.cal-dot')].map(x=>parseFloat(x.style.insetInlineStart)));ok(pos.every(v=>v>=0&&v<=100)&&pos[0]===0&&pos[pos.length-1]===100,tag+'dots within the bar');
ok(await noOverflow(p),tag+'no horizontal overflow');
await p.click('.sheet [data-a=rz-back]');await p.waitForTimeout(200);ok(await p.evaluate(()=>!!$('#rz-zd')),tag+'back to the deal');
// empty + corrupt
await p.evaluate(()=>A['cal-open']({dataset:{id:'ze'}}));await p.waitForTimeout(200);ok(await p.evaluate(()=>!!$('.sheet .empty')),tag+'empty state');
const z=await p.evaluate(()=>{try{return calOf({id:'x',stage:'lost',stageAt:'bad',tzSent:'x',pl:[1],plDue:'2026-02-30',ivs:[null,{id:'nobody',st:'offer',terms:{until:'2026-13-01'},hist:'x'}],check:{},cps:5,qa:'q',excl:{id:'nobody'},closeDate:'soon'}).length}catch(e){return e.message}});
ok(z===0,tag+'corrupt deal → no dates, no crash ('+z+')');
const w=await p.evaluate(()=>calOf({id:'w',stage:'won',stageAt:agAdd(todayISO(),-1)+'T1:00:00Z',closeDate:agAdd(todayISO(),-30),check:[{id:1,title:'x',done:false,due:agAdd(todayISO(),-40)}],hist:[]}).map(x=>x.k+'|'+x.st));
ok(!w.some(x=>/late/.test(x))&&w.includes('end|done'),tag+'closed deal: nothing late, ends with Won');
errs=errs.concat(p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
