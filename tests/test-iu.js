// iu: introductions with both sides' OK — new intro asks A and B (two messages, two reminders at +3 days), "A asked me"
// skips A, do-not-contact refused and tagged in the list, per-side send records the ask (date, exchange on that person),
// per-side yes / no, the introduction is written only when both said yes, a no from either side declines and closes both
// reminders, legacy intros (B only) keep working, Today "Introductions in progress" (ready first, late answers after 3 days),
// ⌘K entry, injection, axe, overflow, 0 JS errors
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;
await p.evaluate(()=>{S.clients.length=0;S.deals.length=0;const X='<img src=x onerror="window.__x=1">';
  S.clients.push({id:'a',firstname:'Amal',name:'Asker'+X,email:'a@x.io',phone:'+971500000001',role:'CEO',company:'Alpha',ints:[],tasks:[]},{id:'b',firstname:'Bilal',name:'Bee',email:'b@x.io',company:'Beta',ints:[],tasks:[]},
    {id:'n',firstname:'Nora',name:'Nocontact',ints:[],tasks:[],dnc:{why:'asked'}},{id:'l',firstname:'Lea',name:'Legacy',ints:[],tasks:[],intros:[{id:'old',to:'b',why:'',status:'asked',at:'2026-12-01T10:00:00Z'}]});save();go('people','a')});
await p.waitForTimeout(300);
// new intro, both asked
await p.evaluate(()=>A.intro({dataset:{id:'a'}}));
ok(await p.evaluate(()=>!!$('#in-req')&&[...$('#in-b').options].some(o=>o.value==='n'&&o.textContent.length>'Nora Nocontact'.length)),tag+'"asked me" box, do-not-contact tagged');
ok(await p.evaluate(()=>{$('#in-b').value='n';$('[data-a=intro-new]').click();return!(S.clients[0].intros||[]).length}),tag+'do-not-contact refused');
await p.evaluate(()=>{$('#in-b').value='b';$('#in-why').value='both in logistics';$('[data-a=intro-new]').click()});await p.waitForTimeout(150);
const N=await p.evaluate(()=>{const x=S.clients[0].intros[0];return{sa:x.sa,sb:x.sb,st:x.status,ta:$('#in-t-a')?.value,tb:$('#in-t-b')?.value,tk:[S.clients[0].tasks.length,S.clients[1].tasks.length],due:S.clients[1].tasks[0]?.due}});
ok(N.sa==='asked'&&N.sb==='asked'&&N.st==='asked'&&N.ta.includes('Bilal Bee')&&N.tb.includes('Amal'),tag+'two messages, one per side');
ok(N.tk[0]===1&&N.tk[1]===1&&N.due===await p.evaluate(()=>agAdd(todayISO(),3)),tag+'a reminder on each side at +3 days');
ok(await p.evaluate(()=>!window.__x&&!document.querySelector('img[src=x]')),tag+'no injection');
let ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe ask both '+ax.join());ok(await noOverflow(p),tag+'no overflow ask both');
// send to A (copy), A says yes → only B left, single-message layout
const S1=await p.evaluate(async()=>{const w=navigator.clipboard.writeText;navigator.clipboard.writeText=async()=>{};document.querySelector('[data-a=intro-send][data-step=ask-a][data-k=copy]').click();navigator.clipboard.writeText=w;const x=S.clients[0].intros[0];
  const r={askAtA:x.askAtA,askA:!!x.askA,ints:S.clients[0].ints.length,bInts:S.clients[1].ints.length};document.querySelector('[data-a=intro-st][data-side=a][data-s=yes]').click();return{...r,sa:x.sa,st:x.status,one:!!$('#in-t')&&!$('#in-t-a'),taskA:S.clients[0].tasks[0].done,taskB:S.clients[1].tasks[0].done}});
ok(S1.askAtA===await p.evaluate(()=>todayISO())&&S1.askA&&S1.ints===1&&S1.bInts===0,tag+'ask to A recorded on A only');
ok(S1.sa==='yes'&&S1.st==='asked'&&S1.one&&S1.taskA&&!S1.taskB,tag+'A said yes: A reminder done, B still asked');
// Today: waiting for Bilal
await p.evaluate(()=>{closeSheet();go('today')});await p.waitForTimeout(300);
const T=await p.evaluate(()=>{return[...document.querySelectorAll('.in-r')].map(x=>x.textContent)});
ok(T.length===2&&T.some(x=>x.includes('Amal')&&x.includes('Bilal')),tag+'Today lists the intro and the legacy one '+JSON.stringify(T));
ax=await axe(p,'#view');ok(!ax.length,tag+'axe Today '+ax.join());ok(await noOverflow(p),tag+'no overflow Today');
// late answer
ok(await p.evaluate(()=>{const x=S.clients[0].intros[0];x.askAtB=agAdd(todayISO(),-4);render();return introPending().find(o=>o.x===x).late&&document.body.textContent.includes('4')}),tag+'no answer for 4 days flagged');
// B yes → accepted → introduction message for both, made
const M=await p.evaluate(async()=>{A.intro({dataset:{iid:S.clients[0].intros[0].id}});document.querySelector('[data-a=intro-st][data-side=b][data-s=yes]').click();const x=S.clients[0].intros[0];const st=x.status,msg=$('#in-t')?.value||'';
  const w=navigator.clipboard.writeText;navigator.clipboard.writeText=async()=>{};document.querySelector('[data-a=intro-send][data-step=intro][data-k=copy]').click();navigator.clipboard.writeText=w;return{st,msg,made:x.status,tb:S.clients[1].tasks[0].done,linked:!!linkMap}});
ok(M.st==='accepted'&&M.msg.includes('Amal')&&M.msg.includes('Bilal')&&M.made==='made'&&M.tb,tag+'both yes → introduction written and sent');
// a no from one side declines and closes both reminders
const D=await p.evaluate(()=>{A.intro({dataset:{id:'b'}});$('#in-b').value='l';$('[data-a=intro-new]').click();const x=S.clients[1].intros[0];document.querySelector('[data-a=intro-st][data-side=a][data-s=no]').click();
  return{st:x.status,open:[...S.clients[1].tasks,...S.clients[3].tasks].filter(t=>t.intro===x.id&&!t.done).length}});
ok(D.st==='declined'&&D.open===0,tag+'a no declines and closes both reminders');
// "A asked me" skips A; legacy intro still works
ok(await p.evaluate(()=>{A.intro({dataset:{id:'a'}});$('#in-b').value='l';$('#in-req').checked=true;$('[data-a=intro-new]').click();const x=S.clients[0].intros[1];return x.sa==='yes'&&!!$('#in-t')&&S.clients[0].tasks.filter(t=>t.intro===x.id).length===0}),tag+'"asked me": only B asked, no reminder on A');
ok(await p.evaluate(()=>{A.intro({dataset:{iid:'old'}});const one=!!$('#in-t');document.querySelector('[data-a=intro-st][data-s=yes]').click();return one&&S.clients[3].intros[0].status==='accepted'}),tag+'legacy intro: B yes → ready to introduce');
ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe intro '+ax.join());ok(await noOverflow(p),tag+'no overflow intro');
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
