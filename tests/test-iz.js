// iz: calls for today — one row per person with every reason (birthday, follow-up overdue / due today, buyers gone quiet,
// slowing deals, introductions waiting, closing anniversaries, keep-in-touch due), most urgent first, do-not-contact /
// inactive / promised-by-them / later follow-ups left out, 12 at most; Today card and ⌘K; one call at a time: call and
// WhatsApp links, reasons, last exchange, follow-ups ticked; Spoke logs the call with the note, No answer adds a call-back
// tomorrow, Skip; Undo; end screen with counts; what was done today leaves the list (until tomorrow); injection, axe,
// overflow, 0 JS errors
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;
await p.evaluate(()=>{S.clients.length=0;S.deals.length=0;delete S.cfg.cq;const X='<img src=x onerror="window.__x=1">',td=todayISO(),D=n=>agAdd(td,n),ago=n=>new Date(Date.now()-n*864e5).toISOString().slice(0,16);
  const P=(id,o)=>S.clients.push({id,firstname:id[0].toUpperCase()+id.slice(1),name:'Test',ints:[],tasks:[],...o});
  P('bday',{birthday:'1980-'+td.slice(5),phone:'+971 50 123 4567'});
  P('late',{company:'Gulf Co',phone:'+971501112222',tasks:[{id:'t1',title:'Send the teaser '+X,due:D(-3),done:false}],cadence:7,ints:[{id:'i1',title:'Lunch',date:ago(30),src:'meeting',sum:'Talked about the IPO'}]});
  P('today',{tasks:[{id:'t2',title:'Confirm the meeting',due:td,done:false}]});
  P('keep',{cadence:14,ints:[{id:'i2',title:'Call',date:ago(20),src:'call'}]});
  P('dnc',{tasks:[{id:'t3',title:'X',due:D(-1),done:false}],dnc:{why:'asked',at:td}});
  P('gone',{status:'inactive',tasks:[{id:'t4',title:'X',due:D(-1),done:false}]});
  P('owes',{tasks:[{id:'t5',title:'Send me the model',due:D(-1),done:false,who:'them'}]});
  P('later',{tasks:[{id:'t6',title:'Next week',due:D(5),done:false}]});
  save();go('today')});
await p.waitForTimeout(500);
const L=await p.evaluate(()=>cqList().map(o=>({id:o.c.id,n:o.why.length,why:o.why})));
ok(L.map(o=>o.id).join()==='bday,late,today,keep',tag+'order and exclusions '+L.map(o=>o.id).join());
ok(L[1].n===2&&L[1].why.some(w=>w.includes('Send the teaser'))&&L[1].why.some(w=>/14|7|\d/.test(w)),tag+'one row per person with all reasons '+JSON.stringify(L[1].why));
ok(await p.evaluate(()=>chaseList().every(o=>cqList().some(x=>x.c===o.c))&&S.deals.every(d=>{const h=hlOf(d);return!(h&&h.lv!=='ok'&&h.act?.k==='call')||cqList().some(x=>x.c===h.act.c)})),tag+'quiet buyers and slowing deals included');
const C=await p.evaluate(()=>({t:$('.cq-ban')?.textContent||'',inj:!!$('.cq-ban img')}));
ok(/4/.test(C.t)&&C.t.includes('Bday')&&!C.inj,tag+'Today card '+C.t);
ok(await p.evaluate(()=>{const e=palMore().find(x=>x[0]==='Calls for today');if(!e)return false;e[2]();const r=!!$('.cq-sh');closeSheet();return r}),tag+'⌘K entry opens the calls');
// start
await p.evaluate(()=>$('[data-a=cq-start]').click());await p.waitForTimeout(250);
const S1=await p.evaluate(()=>({who:$('.cq-who b').textContent,tel:$('.cq-acts a[href^="tel:"]')?.getAttribute('href'),wa:$('.cq-acts a[href*="wa.me"]')?.getAttribute('href'),why:$('.cq-why').textContent,prog:$('.cq-top .hint').textContent}));
ok(S1.who.includes('Bday')&&S1.tel==='tel:+971501234567'&&S1.wa==='https://wa.me/971501234567',tag+'call and WhatsApp links '+JSON.stringify(S1));
ok(/1/.test(S1.prog)&&/4/.test(S1.prog),tag+'progress '+S1.prog);
ok(!(await axe(p,'.sheet')).length,tag+'axe call sheet '+(await axe(p,'.sheet')).join());
ok(await noOverflow(p),tag+'no overflow');
// skip birthday
await p.evaluate(()=>$('[data-a=cq-r][data-k=skip]').click());await p.waitForTimeout(150);
// late: spoke with note, follow-up ticked
const S2=await p.evaluate(()=>({who:$('.cq-who b').textContent,tk:document.querySelectorAll('[data-c=cq-tk]').length,last:$('.cq-last').textContent,inj:!!$('.cq-sh img')}));
ok(S2.who.includes('Late')&&S2.tk===1&&S2.last.includes('Lunch')&&S2.last.includes('IPO')&&!S2.inj,tag+'second call: follow-up to tick, last exchange '+S2.last);
await p.fill('#cq-note','Teaser goes out Monday');await p.evaluate(()=>$('[data-a=cq-r][data-k=spoke]').click());await p.waitForTimeout(150);
const S3=await p.evaluate(()=>{const c=person('late');const it=c.ints[c.ints.length-1];return{src:it.src,sum:it.sum,done:c.tasks[0].done,mark:S.cfg.cq.r.late}});
ok(S3.src==='call'&&S3.sum==='Teaser goes out Monday'&&S3.done&&S3.mark==='spoke',tag+'Spoke: call logged with the note, follow-up done '+JSON.stringify(S3));
// undo spoke
await p.evaluate(()=>$('#toast button').click());await p.waitForTimeout(150);
const U=await p.evaluate(()=>{const c=person('late');return{n:c.ints.length,done:c.tasks[0].done,mark:S.cfg.cq.r.late,who:$('.cq-who b')?.textContent||''}});
ok(U.n===1&&!U.done&&!U.mark&&U.who.includes('Late'),tag+'Undo puts everything back and returns to the call '+JSON.stringify(U));
// spoke without ticking
await p.evaluate(()=>{$('[data-c=cq-tk]').checked=false;$('[data-a=cq-r][data-k=spoke]').click()});await p.waitForTimeout(150);
ok(await p.evaluate(()=>!person('late').tasks[0].done&&person('late').ints.length===2),tag+'unticked follow-up stays open');
// today: no answer → call-back tomorrow
await p.evaluate(()=>$('[data-a=cq-r][data-k=na]').click());await p.waitForTimeout(150);
const N=await p.evaluate(()=>{const c=person('today');const x=c.tasks.find(y=>y.due===agAdd(todayISO(),1));return{x:!!x,title:x?.title,ints:c.ints.length}});
ok(N.x&&N.title.includes('Today')&&N.ints===0,tag+'No answer: call-back tomorrow, nothing logged '+JSON.stringify(N));
// keep: spoke → end screen
await p.evaluate(()=>$('[data-a=cq-r][data-k=spoke]').click());await p.waitForTimeout(150);
const E=await p.evaluate(()=>({end:!!$('.cq-end'),t:$('.cq-end .hint')?.textContent||''}));
ok(E.end&&/2/.test(E.t)&&/1/.test(E.t),tag+'end screen with counts '+E.t);
await p.evaluate(()=>closeSheet());await p.waitForTimeout(200);
// list after: everyone done today, card gone; tomorrow the list comes back
ok(await p.evaluate(()=>!cqList().length&&!$('.cq-ban')),tag+'what was done today leaves the list '+await p.evaluate(()=>JSON.stringify({l:cqList().map(o=>o.c.id+':'+o.why.join('|')),r:S.cfg.cq.r,ban:!!$('.cq-ban')})));
ok(await p.evaluate(()=>{S.cfg.cq.day='2000-01-01';return cqList().some(o=>o.c.id==='bday')}),tag+'a new day starts a new list');
// keep-in-touch no longer due after the call
ok(await p.evaluate(()=>!cqList().some(o=>o.c.id==='keep')),tag+'logged call resets the keep-in-touch rhythm');
// cap at 12
ok(await p.evaluate(()=>{for(let i=0;i<20;i++)S.clients.push({id:'x'+i,firstname:'X'+i,name:'Y',cadence:7,ints:[],tasks:[]});return cqList().length===12}),tag+'12 at most');
// no phone
await p.evaluate(()=>{S.cfg.cq={day:todayISO(),r:{}};CQ.q=[{c:person('today'),why:['x'],tasks:[],deal:null}];CQ.i=0;cqSheet()});
ok(await p.evaluate(()=>!$('.cq-acts a')&&/./.test($('.cq-acts .hint').textContent)),tag+'no phone: says so');
await p.evaluate(()=>closeSheet());
ok(!(await p.evaluate(()=>window.__x)),tag+'no injection');
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
