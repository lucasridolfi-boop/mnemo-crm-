// audit23: ex / ey / ez — injection, dark mode + axe, report anonymity, scale, backup round-trip, keyboard
const {chromium}=require('playwright');const {open,axe,ok}=require('./lib');
(async()=>{const b=await chromium.launch();let errs=[];const p=await open(b,{width:1280,height:900},'en');
const X='<img src=x onerror="window.__x=1">';
await p.evaluate(X=>{window.__x=0;const D=n=>agAdd(todayISO(),n),T=n=>D(n)+'T10:00:00Z';
  S.clients.push({id:'a1',firstname:'Rania',name:'Haddad',company:'Cedar Partners',ints:[],createdAt:T(-30)},{id:'a2',firstname:'Omar',name:'Q'+X,company:'Q Co',ints:[],createdAt:T(-30)});
  S.deals.push({id:'ad',title:'Inj deal'+X,stage:'negotiation',value:1e7,cur:'USD',mandate:'sell',contactId:'a2',createdAt:T(-30),stageAt:T(-30),hist:[],raise:{target:1e7},closeDate:D(20),
    ivs:[{id:'a1',st:'offer',at:T(-3),amt:9e6,hist:[{st:'offer',at:T(-3)}],terms:{cond:'Rania Haddad wants Cedar Partners to keep 2 board seats '+X,until:D(5)}},{id:'a2',st:'offer',at:T(-2),amt:8e6,hist:[{st:'offer',at:T(-2)}],terms:{cond:'Omar needs a 6-month earn-out'}}],
    excl:{id:'a1',from:D(-1),until:D(3)},check:[{id:1,title:'Step'+X,done:false,due:D(-2)}],cps:[{id:1,txt:'CP'+X,who:'Who'+X,due:D(-1),st:'open'}],qa:[{q:'q'+X,st:'open',due:D(-1)}]});
  save();render(true)},X);
for(const v of ['today','deals']){await p.evaluate(v=>go(v),v);await p.waitForTimeout(250)}
for(const a of ['deal-edit','cl-open','cal-open']){await p.evaluate(a=>A[a]({dataset:{id:'ad'}}),a);await p.waitForTimeout(250)}
await p.evaluate(()=>{const f=document.createElement('iframe');f.srcdoc=prHtml(S.deals.find(d=>d.id==='ad'));document.body.appendChild(f)});await p.waitForTimeout(600);
ok(await p.evaluate(()=>!window.__x&&!document.querySelector('iframe')?.contentWindow.__x),'no HTML injection in tracker, closing conditions, calendar, Today, report');
// report anonymity: names written inside offer conditions
const h=await p.evaluate(()=>prHtml(S.deals.find(d=>d.id==='ad')));
ok(!/Rania|Haddad|Cedar Partners/.test(h),'report: no buyer name inside offer conditions');
ok(!/Omar/.test(h.replace(/Prepared for[^<]*/,'')),'report: client-side party name not leaked in conditions');
// dark mode + axe on the new sheets
await p.emulateMedia({colorScheme:'dark'});await p.evaluate(()=>{S.cfg.theme='dark';saveCfg?.();render(true)});
for(const a of ['cl-open','cal-open']){await p.evaluate(a=>A[a]({dataset:{id:'ad'}}),a);const v=await axe(p,'.sheet');ok(!v.length,'dark axe '+a+' '+v.join())}
await p.evaluate(()=>{closeSheet();go('today')});const vt=await axe(p,'main');ok(!vt.length,'dark axe today '+vt.join());
await p.emulateMedia({colorScheme:'light'});
// keyboard: add a condition with Enter only, focus stays in the field
await p.evaluate(()=>A['cl-open']({dataset:{id:'ad'}}));await p.focus('#cl-in');await p.keyboard.type('Keyboard CP');await p.keyboard.press('Enter');await p.waitForTimeout(200);
ok(await p.evaluate(()=>S.deals.find(d=>d.id==='ad').cps.some(x=>x.txt==='Keyboard CP')&&document.activeElement?.id==='cl-in'),'keyboard add, focus kept');
// backup round-trip keeps cps
const rt=await p.evaluate(()=>{const j=JSON.parse(JSON.stringify(S));return j.deals.find(d=>d.id==='ad').cps.length});ok(rt===2,'state serialises closing conditions');
const bk=await p.evaluate(()=>typeof backupJSON==='function'?JSON.parse(backupJSON()).deals?.find(d=>d.id==='ad')?.cps?.length:'n/a');ok(bk===2||bk==='n/a','backup keeps closing conditions ('+bk+')');
// scale: 300 deals × 30 parties, 10 conditions each
const tm=await p.evaluate(()=>{const now=new Date().toISOString();for(let i=0;i<300;i++){S.deals.push({id:'s'+i,title:'Scale '+i,stage:'qualified',value:1e6,cur:'USD',createdAt:now,stageAt:now,hist:[],raise:{target:1},ivs:S.clients.slice(0,30).map(c=>({id:c.id,st:'nda',at:now,hist:[{st:'nda',at:now}]})),cps:Array.from({length:10},(_,k)=>({id:k,txt:'c'+k,st:'open',due:agAdd(todayISO(),k-5)})),check:Array.from({length:10},(_,k)=>({id:k,title:'s',due:agAdd(todayISO(),k)}))})}
  let t0=performance.now();go('today');render(true);const today=performance.now()-t0;t0=performance.now();S.deals.slice(-300).forEach(calOf);const cal=performance.now()-t0;t0=performance.now();prHtml(S.deals[S.deals.length-1]);const rep=performance.now()-t0;
  return{today:Math.round(today),cal:Math.round(cal),rep:Math.round(rep)}});
ok(tm.today<1500,'Today with 300 processes '+tm.today+' ms');ok(tm.cal<800,'300 calendars '+tm.cal+' ms');ok(tm.rep<100,'report '+tm.rep+' ms');
ok(await p.evaluate(()=>{const s=[...document.querySelectorAll('.section h2')].find(h=>/Closing conditions due/.test(h.textContent));return!s||s.closest('section').querySelectorAll('.row-main').length<=6}),'Today: closing conditions capped at 6');
errs=errs.concat(p.errs);ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
// 320 px: new sheets, RTL and French, no overflow; calendar with all dates on one day
(async()=>{const b=await chromium.launch();for(const lang of ['ar','fr']){const p=await open(b,{width:320,height:640},lang);
await p.evaluate(()=>{const td=todayISO(),now=new Date().toISOString();S.clients.push({id:'n1',firstname:'Abdulrahman',name:'Al Mansouri-Khalifa',ints:[]});
  S.deals.push({id:'nd',title:'A very long deal title for a narrow phone screen',stage:'qualified',value:1,cur:'USD',createdAt:now,stageAt:now,hist:[],raise:{target:1},ivs:[{id:'n1',st:'offer',at:now,amt:5,hist:[{st:'offer',at:now}],terms:{until:td}}],
  excl:{id:'n1',from:td,until:td},cps:[{id:1,txt:'Approval from the competition authority of the Kingdom',who:'Regulator and lawyers',due:td,st:'open'}],closeDate:td});save();render(true)});
for(const a of ['deal-edit','cl-open','cal-open']){await p.evaluate(a=>A[a]({dataset:{id:'nd'}}),a);await p.waitForTimeout(300);
  ok(await p.evaluate(()=>{const s=document.querySelector('.sheet');return document.documentElement.scrollWidth<=innerWidth+1&&s.scrollWidth<=s.clientWidth+1}),`[320 ${lang}] no overflow in ${a}`)}
ok(await p.evaluate(()=>[...document.querySelectorAll('.cal-dot')].every(x=>{const v=parseFloat(x.style.insetInlineStart);return v>=0&&v<=100})),`[320 ${lang}] same-day calendar dots in range`);
ok(!p.errs.length,`[320 ${lang}] no JS errors `+p.errs.join('|'));await p.ctx.close()}await b.close()})();
