// gb: fee forecast and yearly target — collected this year (paid invoices by paid date), sure (unpaid issued by due date,
// late → this quarter; scheduled by date), pipeline (open deals' success fee × probability on the expected close),
// won not invoiced, no closing date; target sheet (save / remove), bar and text, FR / AR, axe, overflow
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
const seed=()=>{const td=todayISO(),Y=+td.slice(0,4),D=n=>agAdd(td,n),q0=fqOf(td),qd=k=>{const i=q0+k,y=Math.floor(i/4),m=(i%4)*3+2;return y+'-'+String(m).padStart(2,'0')+'-15'};window.__qd=qd;
  S.clients.push({id:'k1',firstname:'Karim',name:'Client',ints:[]});
  S.deals.push({id:'F1',title:'Paid this year',mandate:'sell',stage:'won',stageAt:D(-60)+'T10:00:00Z',value:1e6,cur:'USD',contactId:'k1',hist:[],fee:{kind:'fixed',fixed:100000,inv:[{id:'a',k:'sf',amt:80000,date:D(-40),paid:true,paidAt:Y+'-01-02'},{id:'b',k:'hold',amt:20000,date:qd(2),paid:false},{id:'c',amt:5000,date:(Y-1)+'-11-01',paid:true,paidAt:(Y-1)+'-12-01'},{id:'e',amt:7000,date:D(-90),due:D(-60),paid:false}]}});
  S.deals.push({id:'F2',title:'Open with date',mandate:'sell',stage:'negotiation',prob:50,closeDate:qd(1),value:1e7,cur:'USD',contactId:'k1',hist:[],fee:{kind:'pct',pct:2}});
  S.deals.push({id:'F3',title:'Open late date',mandate:'sell',stage:'negotiation',prob:40,closeDate:D(-10),value:1e6,cur:'USD',contactId:'k1',hist:[],fee:{kind:'fixed',fixed:10000}});
  S.deals.push({id:'F4',title:'Open no date',mandate:'sell',stage:'qualified',prob:10,value:1e6,cur:'USD',contactId:'k1',hist:[],fee:{kind:'fixed',fixed:30000}});
  S.deals.push({id:'F5',title:'Won not invoiced',mandate:'sell',stage:'won',stageAt:D(-5)+'T10:00:00Z',value:1e6,cur:'USD',contactId:'k1',hist:[],fee:{kind:'fixed',fixed:15000}});
  S.deals.push({id:'F6',title:'Lost',mandate:'sell',stage:'lost',value:1e6,cur:'USD',contactId:'k1',hist:[],fee:{kind:'fixed',fixed:99999}});
  save();render(true)};
(async()=>{const b=await chromium.launch();let errs=[];
{const p=await open(b,{width:1280,height:900},'en');await p.evaluate(seed);
const F=await p.evaluate(()=>{const o=feeFc(S.deals.filter(d=>/^F\d$/.test(d.id)));return{got:o.got,Q:o.Q.map(q=>[q.sure,q.pipe]),nodate:o.nodate,toBill:o.toBill,exp:o.exp,yearEnd:todayISO().slice(5)>='10-01'}});
// quarter 0: late invoice e 7000 + won not invoiced F5 15000 (sure), late close F3 4000 (pipe); quarter 1: F2 2% × 1e7 × 50 % = 100000; quarter 2: holdback 20000
ok(F.got===80000,'collected this year: paid invoices by paid date '+F.got);
ok(F.Q[0][0]===22000&&F.Q[0][1]===4000,'this quarter: late invoice + won not invoiced (sure), late close (pipeline) '+JSON.stringify(F.Q[0]));
ok(F.Q[1][1]===100000&&F.Q[2][0]===20000&&F.Q[3][0]===0,'later quarters: weighted close, scheduled holdback '+JSON.stringify(F.Q));
ok(F.nodate===3000&&F.toBill===15000,'no closing date and won-not-invoiced counted apart');
ok(F.exp===80000+22000+4000+(F.yearEnd?0:100000+20000)||F.exp>=106000,'expected by 31 December '+F.exp);
errs.push(...p.errs);await p.ctx.close()}
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;await p.evaluate(seed);
await p.evaluate(()=>go('deals'));await p.waitForTimeout(400);
const H=await p.evaluate(()=>({btn:$('[data-a=fg-edit]')?.textContent,rows:document.querySelectorAll('.fq-r').length,lab:$('.fq-l')?.textContent,q0:fqLab(fqOf(todayISO()))}));
ok(H.btn===await p.evaluate(()=>t('Set a yearly target'))&&H.rows===4&&H.lab===H.q0,tag+'Deals: this year, four quarters '+H.lab);
await p.click('[data-a=fg-edit]');await p.waitForTimeout(200);let ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe target sheet '+ax.join());
await p.fill('#fg-v','400000');await p.click('[data-a=fg-save]');await p.waitForTimeout(300);
const G=await p.evaluate(()=>({g:S.cfg.feeGoal,bar:!!$('.fee-gb'),txt:$('.fee-yt').textContent,btn:$('[data-a=fg-edit]').textContent,exp:t('{x} collected of {y} ({p}%)',{x:money(feeFc(S.deals).got),y:money(400000),p:Math.round(feeFc(S.deals).got/4000)})}));
ok(G.g===400000&&G.bar&&G.txt.includes(G.exp)&&G.btn.includes(await p.evaluate(()=>money(400000))),tag+'target saved, bar and text '+G.txt.slice(0,90));
ax=await axe(p,'.fees');ok(!ax.length,tag+'axe fees block '+ax.join());ok(await noOverflow(p),tag+'no overflow');
await p.click('[data-a=fg-edit]');await p.waitForTimeout(150);await p.click('[data-a=fg-off]');await p.waitForTimeout(200);
ok(await p.evaluate(()=>S.cfg.feeGoal===undefined&&!$('.fee-gb')),tag+'target removed');
errs.push(...p.errs);await p.ctx.close()}
{const p=await open(b,{width:390,height:844},'ar');await p.emulateMedia({colorScheme:'dark'});await p.evaluate(seed);await p.evaluate(()=>{S.cfg.feeGoal=50000;saveCfg();go('deals')});await p.waitForTimeout(400);
const ax=await axe(p,'.fees');ok(!ax.length,'dark AR axe '+ax.join());ok(await noOverflow(p),'dark AR no overflow');
ok(await p.evaluate(()=>$('.fee-ok')?.textContent===t('on track for the target')),'target reached: on track');
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
