// hw: what makes the difference — open deals with a fee ranked by success fee, weighted value and upside if won, flags
// (no closing date, closing date passed, next year), gap to the yearly target and how many top deals close it, rows
// open the deal, button in the fees year block, axe, overflow, 0 JS errors
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;
await p.evaluate(()=>{S.deals.length=0;const td=todayISO(),Y=+td.slice(0,4),dec31=Y+'-12-31',soon=td<dec31?agAdd(td,1)<=dec31?agAdd(td,1):dec31:dec31;S.cfg.cur='USD';
  const D=(id,v,stage,cd,prob)=>({id,title:'Deal '+id,stage,value:v,cur:'USD',closeDate:cd,prob,hist:[],fee:{kind:'pct',pct:2}});
  S.deals.push(D('A',50e6,'negotiation',soon,50),D('B',20e6,'proposal','',40),D('C',10e6,'proposal',agAdd(td,-5),30),D('E',80e6,'qualified',(Y+1)+'-03-31',20),{id:'N',title:'No fee',stage:'proposal',value:9e9,hist:[]},{id:'W',title:'Won',stage:'won',value:1e6,hist:[],fee:{kind:'pct',pct:2}});
  delete S.cfg.feeGoal;save();render(true)});
const L=await p.evaluate(()=>fdList(S.deals).map(x=>x.d.id+':'+x.sf+':'+Math.round(x.w)+':'+x.fl).join('|'));
ok(L==='E:1600000:320000:next|A:1000000:500000:|B:400000:160000:nodate|C:200000:60000:past',tag+'ranking, weights and flags '+L);
await p.evaluate(()=>go('deals'));await p.waitForTimeout(300);
ok(await p.evaluate(()=>!!$('[data-a=fd-open]')),tag+'button in the fees year block');
await p.evaluate(()=>$('[data-a=fd-open]').click());await p.waitForTimeout(250);
const U=await p.evaluate(()=>({n:document.querySelectorAll('.fd-sh .fd-l li').length,fl:document.querySelectorAll('.fd-sh .fd-fl').length,goalBtn:!!$('.fd-sh [data-a=fg-edit]'),hint:$('.fd-sh .hint').textContent}));
ok(U.n===4&&U.fl===3&&U.goalBtn,tag+'sheet without a target '+JSON.stringify(U));
let ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe '+ax.join());ok(await noOverflow(p),tag+'no overflow');
const G=await p.evaluate(()=>{const o=feeFc(S.deals);S.cfg.feeGoal=Math.round(o.exp+700000);fdSheet();const k=document.querySelectorAll('.fd-sh .fd-l li.key').length,h=$('.fd-sh .hint').textContent;return{k,h,exp:o.exp}});
ok(G.k===2&&G.h.includes(await p.evaluate(()=>t('Winning the first {n} deals this year would be enough.',{n:2}))),tag+'gap closed by the top 2 deals (next-year deal skipped) '+JSON.stringify(G));
ok(await p.evaluate(()=>{S.cfg.feeGoal=1e9;fdSheet();return $('.fd-sh .hint').textContent.includes(t('Even winning every deal this year would not be enough.'))}),tag+'target out of reach');
ok(await p.evaluate(()=>{S.cfg.feeGoal=1;fdSheet();return $('.fd-sh .hint').textContent.includes(t('The expected fees already reach the target.'))&&!$('.fd-sh li.key')}),tag+'target already reached');
ok(await p.evaluate(()=>{$('.fd-sh .fd-m[data-id=B]').click();return!!$('.sheet [data-a=deal-save][data-id=B]')}),tag+'a row opens the deal');
await p.evaluate(()=>{closeSheet();delete S.cfg.feeGoal});
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
