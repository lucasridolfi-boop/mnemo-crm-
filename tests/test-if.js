// if: prospecting pace — weekly goal of first conversations (first exchange ever logged falls in the week), streak of
// weeks met, people added but never contacted suggested (newest first, never do-not-contact), invitation only once the
// relationship goal is set, edit / validate / remove, kept in the backup (CFG_SAFE), axe, overflow, 0 JS errors
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;
await p.evaluate(()=>{S.deals.length=0;S.clients.length=0;delete S.cfg.pgoal;delete S.cfg.goal;
  const W=(o,h)=>new Date(+weekStart(o)+h*36e5).toISOString(),I=(d,id)=>({id:id||uid(),src:'call',date:d,sum:'Call'});
  // this week: n1 and n2 first contacts; old1 known since long ago and spoken to this week (does not count)
  S.clients.push({id:'n1',firstname:'Nora',name:'New',ints:[I(W(0,1))],tasks:[]},{id:'n2',firstname:'Nabil',name:'New',ints:[I(W(0,2))],tasks:[]},
    {id:'o1',firstname:'Omar',name:'Old',ints:[I(W(10,5)),I(W(0,3))],tasks:[]},
    // last two weeks: 2 first contacts each, 3 weeks ago only 1
    {id:'p1',firstname:'P1',name:'x',ints:[I(W(1,30))],tasks:[]},{id:'p2',firstname:'P2',name:'x',ints:[I(W(1,40))],tasks:[]},
    {id:'q1',firstname:'Q1',name:'x',ints:[I(W(2,30))],tasks:[]},{id:'q2',firstname:'Q2',name:'x',ints:[I(W(2,40))],tasks:[]},{id:'r1',firstname:'R1',name:'x',ints:[I(W(3,30))],tasks:[]},
    // never contacted
    {id:'z1',firstname:'Zed',name:'Older',createdAt:'2026-10-01T00:00:00Z',ints:[],tasks:[]},{id:'z2',firstname:'Zara',name:'Newer',createdAt:'2026-12-20T00:00:00Z',ints:[],tasks:[]},
    {id:'z3',firstname:'Zoe',name:'Blocked',createdAt:'2026-12-25T00:00:00Z',ints:[],tasks:[],dnc:{why:'asked'}},
    {id:'z4',firstname:'Zain',name:'Planned',createdAt:'2026-12-26T00:00:00Z',ints:[],tasks:[],meetings:[{id:'m',date:new Date(Date.now()+3*864e5).toISOString(),title:'Intro'}]});
  save();render(true)});
const C=await p.evaluate(()=>pgCounts().slice(0,4).join());
ok(C==='2,2,2,1',tag+'first conversations per week (old contact and planned meeting do not count) '+C);
await p.evaluate(()=>go('home'));await p.waitForTimeout(400);
ok(await p.evaluate(()=>!$('[data-a=pg-edit]')),tag+'no invitation before the relationship goal');
await p.evaluate(()=>{S.cfg.goal={n:3,scope:'all'};saveCfg();render()});await p.waitForTimeout(200);
ok(await p.evaluate(()=>!!$('.wk-goal-off [data-a=pg-edit]')),tag+'invitation once the relationship goal is set');
await p.evaluate(()=>$('.wk-goal-off [data-a=pg-edit]').click());await p.waitForTimeout(200);
let ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe sheet '+ax.join());
ok(await p.evaluate(()=>{$('#pg-n').value='40';A['pg-save']();return!!$('.pg-sh')&&$('#toast').textContent.includes(t('Choose between 1 and 30.'))}),tag+'out of range refused');
await p.evaluate(()=>{$('#pg-n').value='2';A['pg-save']()});await p.waitForTimeout(250);
const B=await p.evaluate(()=>({txt:$('.pg-goal')?.textContent||'',chips:[...document.querySelectorAll('.pg-goal [data-a=draft]')].map(x=>x.dataset.id).join()}));
ok(B.txt.includes('2/2')&&B.txt.includes(await p.evaluate(()=>t('{n}-week streak',{n:3})))&&B.txt.includes(await p.evaluate(()=>t('Goal reached this week. Well done.'))),tag+'reached, 3-week streak '+B.txt.slice(0,90));
await p.evaluate(()=>{S.cfg.pgoal={n:4};saveCfg();render()});await p.waitForTimeout(200);
const B2=await p.evaluate(()=>({txt:$('.pg-goal').textContent,chips:[...document.querySelectorAll('.pg-goal [data-a=draft]')].map(x=>x.dataset.id).join()}));
ok(B2.chips==='z2,z1'&&B2.txt.includes(await p.evaluate(()=>t('{n} more to go, {d} days left.',{n:2,d:7-((new Date().getDay()+6)%7)}))),tag+'2 to go, never-contacted suggestions without the blocked or planned ones '+JSON.stringify(B2.chips));
ax=await axe(p,'#view');ok(!ax.length,tag+'axe Today '+ax.join());ok(await noOverflow(p),tag+'no overflow Today');
ok(await p.evaluate(()=>CFG_SAFE.includes('pgoal')),tag+'kept in the backup');
ok(await p.evaluate(()=>{A['pg-edit']();A['pg-off']();return!S.cfg.pgoal&&!!$('.wk-goal-off [data-a=pg-edit]')}),tag+'goal removed');
await p.evaluate(()=>{delete S.cfg.goal;saveCfg()});
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
