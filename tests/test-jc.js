// jc: org chart of a company — "reports to" kept on the person (c.rt), chosen among people of the same company in the
// "Who decides" sheet; a loop is refused; tree on the company sheet (nested, with the decision role chip), people not placed
// listed apart; gaps pointed out (nobody above a non-top role, no contact at the top); another company or a deleted manager
// ignored; call preparation shows the manager and the team; merging two duplicates keeps the reporting line;
// injection, axe, overflow, 0 JS errors
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;
await p.evaluate(()=>{S.clients.length=0;S.deals.length=0;const X='<img src=x onerror="window.__x=1">';
  const P=(id,f,l,role,co,x={})=>({id,firstname:f,name:l,role,company:co,ints:[],tasks:[],...x});
  S.clients.push(P('ceo','Amal','Chief','Group CEO','Falcon Holdings'),P('cfo','Basil','Money','CFO','Falcon Holdings',{dm:'inf'}),P('ctl','Cyrus','Control','Financial Controller '+X,'Falcon Holdings'),
    P('hr','Dana','People','Head of HR','Falcon Holdings'),P('oth','Eli','Else','CEO','Other Co'),
    P('m1','Maya','Mid','Head of M&A','Orca Group'),P('m2','Nader','Low','Analyst','Orca Group'));
  save();A.company({dataset:{k:'Falcon Holdings'}})});
await p.waitForTimeout(300);
const E=await p.evaluate(()=>({h:!!$('.oc-c'),tree:!!$('.oc'),hint:$('.oc-c .hint')?.textContent||'',warn:[...document.querySelectorAll('.oc-c .tm-warn')].length}));
ok(E.h&&!E.tree&&E.hint.length>10&&E.warn===0,tag+'no link yet: hint, no warning (the CEO is known) '+JSON.stringify(E));
// set the links in the sheet
await p.evaluate(()=>$('.oc-c [data-a=dm-edit]').click());await p.waitForTimeout(200);
ok(await p.evaluate(()=>{const s=$('.dm-sh [data-c=oc-rt][data-id=cfo]');return!!s&&[...s.options].map(o=>o.value).filter(Boolean).sort().join()==='ceo,ctl,hr'}),tag+'manager chosen among the same company only');
ok(!(await axe(p,'.sheet')).length,tag+'axe edit sheet '+(await axe(p,'.sheet')).join());
ok(await noOverflow(p),tag+'no overflow edit sheet');
await p.selectOption('.dm-sh [data-c=oc-rt][data-id=cfo]','ceo');await p.selectOption('.dm-sh [data-c=oc-rt][data-id=ctl]','cfo');await p.waitForTimeout(100);
ok(await p.evaluate(()=>person('cfo').rt==='ceo'&&person('ctl').rt==='cfo'),tag+'links saved on the person');
// loop refused
await p.selectOption('.dm-sh [data-c=oc-rt][data-id=ceo]','ctl');await p.waitForTimeout(100);
const L=await p.evaluate(()=>({rt:person('ceo').rt,sel:$('.dm-sh [data-c=oc-rt][data-id=ceo]').value,toast:$('#toast')?.textContent||''}));
ok(L.rt===undefined&&L.sel===''&&L.toast.includes('Cyrus'),tag+'loop refused '+JSON.stringify(L));
// tree
await p.evaluate(()=>$('.dm-sh [data-a=company]').click());await p.waitForTimeout(250);
const T=await p.evaluate(()=>{const o=$('.oc');const top=o?.querySelector(':scope>li>.oc-n b')?.textContent,l2=o?.querySelector(':scope>li>ul>li>.oc-n b')?.textContent,l3=o?.querySelector(':scope>li>ul>li>ul>li>.oc-n b')?.textContent;
  return{top,l2,l3,chip:o?.querySelector(':scope>li>ul>li>.oc-n .chip')?.textContent||'',al:$('.oc-al')?.textContent||'',inj:!!$('.oc img')}});
ok(T.top==='Amal Chief'&&T.l2==='Basil Money'&&T.l3==='Cyrus Control',tag+'tree: CEO › CFO › controller '+JSON.stringify(T));
ok(T.chip.length>0&&T.al.includes('Dana'),tag+'decision chip, person not placed listed apart');
ok(!T.inj,tag+'escaped');
ok(!(await axe(p,'.sheet')).length,tag+'axe company sheet '+(await axe(p,'.sheet')).join());
ok(await noOverflow(p),tag+'no overflow company sheet');
// click a node opens the person
// gaps at Orca: nobody above the head of M&A, no contact at the top
const G=await p.evaluate(()=>{person('m2').rt='m1';save();A.company({dataset:{k:'Orca Group'}});return[...document.querySelectorAll('.oc-c .tm-warn')].map(x=>x.textContent)});
ok(G.length===2&&G[0].includes('Maya')&&G[0].includes('Head of M&A'),tag+'gaps: nobody above, no one at the top '+JSON.stringify(G));
// another company or a deleted manager ignored
ok(await p.evaluate(()=>{const c=person('m2');c.rt='oth';const a=rtOf(c);c.rt='gone';const b=rtOf(c);c.rt='m1';return a===null&&b===null&&rtOf(c)===person('m1')}),tag+'another company or a missing manager ignored');
ok(await p.evaluate(()=>{const c=person('m1');c.rt='m2';const r=rtOf(c);delete c.rt;return r===null}),tag+'loop stored by a sync ignored');
// call preparation
await p.evaluate(()=>{closeSheet();A['cx-open']({dataset:{id:'cfo'}})});await p.waitForTimeout(250);
const C=await p.evaluate(()=>$('.oc-cx')?.textContent||'');
ok(C.includes('Amal Chief')&&C.includes('Group CEO')&&C.includes('Cyrus Control'),tag+'call preparation: manager and team '+C);
// merge keeps the reporting line
const M=await p.evaluate(()=>{closeSheet();S.clients.push({id:'ceo2',firstname:'Amal',name:'Chief',company:'Falcon Holdings',ints:[],tasks:[]});mergePeople(person('ceo2'),person('ceo'));S.clients=S.clients.filter(c=>c.id!=='ceo');return{cfo:person('cfo').rt,ok:rtOf(person('cfo'))===person('ceo2')}});
ok(M.cfo==='ceo2'&&M.ok,tag+'merge keeps the reporting line '+JSON.stringify(M));
ok(!(await p.evaluate(()=>window.__x)),tag+'no injection');
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
