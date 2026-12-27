// ia: active buyers — record acquisitions on a person (sheet, edit, remove + Undo), a recent note mentioning an
// acquisition offers to record it prefilled, match with open sale mandates of the same sector (not raise/buy, not
// already in the deal, last 12 months), Today section (open the person, add to the tracker + Undo, dismiss + Undo),
// "Who to invite" bonus, people merge keeps both, axe, overflow, 0 JS errors
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;
await p.evaluate(()=>{S.deals.length=0;S.clients.length=0;const td=todayISO();
  S.clients.push({id:'b1',firstname:'Omar',name:'Buyer',company:'Gulf Health Partners',ints:[],tasks:[],acq:[{id:'a1',target:'Clinic One',date:agAdd(td,-40),sector:'Healthcare',geo:'UAE'},{id:'a0',target:'Old Co',date:agAdd(td,-500),sector:'Logistics'}]},
    {id:'b2',firstname:'Lina',name:'Lead',ints:[{id:'i1',src:'meeting',date:agAdd(td,-3),sum:'Lina told me her fund acquired a logistics platform in Jeddah last week.'}],tasks:[]},
    {id:'k1',firstname:'Kim',name:'Client',ints:[],tasks:[]});
  S.deals.push({id:'S1',title:'Sale Healthcare',mandate:'sell',stage:'proposal',sector:'Healthcare',value:2e7,contactId:'k1',hist:[]},{id:'S2',title:'Sale Logistics',mandate:'sell',stage:'proposal',sector:'Logistics',value:2e7,contactId:'k1',hist:[]},
    {id:'R1',title:'Raise Healthcare',mandate:'raise',stage:'proposal',sector:'Healthcare',value:2e7,contactId:'k1',hist:[],raise:{target:2e7}});save();render(true)});
ok(await p.evaluate(()=>aqMatches().map(o=>o.c.id+'>'+o.d.id).join()==='b1>S1'),tag+'match: same sector, sale only, last 12 months');
ok(await p.evaluate(()=>inviteFor(S.deals[0]).find(x=>String(x.c.id)==='b1')?.why.join().includes(t('Bought {x}',{x:'Clinic One'}))),tag+'"Who to invite" bonus');
// person page with note detection
await p.evaluate(()=>go('people','b2'));await p.waitForTimeout(400);
ok(await p.evaluate(()=>!!$('.aq-n [data-a=aq-new][data-n]')),tag+'note mentioning an acquisition offers to record it');
await p.evaluate(()=>$('.aq-n [data-a=aq-new]').click());await p.waitForTimeout(250);
ok(await p.evaluate(()=>$('#aq-n').value.includes('acquired a logistics')&&$('#aq-d').value===agAdd(todayISO(),-3)),tag+'sheet prefilled from the note');
let ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe sheet '+ax.join());ok(await noOverflow(p),tag+'no overflow sheet');
ok(await p.evaluate(()=>{A['aq-save']({dataset:{id:'b2'}});return $('.sheet #aq-t')&&$('#toast').textContent.includes(t('Enter the company bought.'))}),tag+'company required');
await p.evaluate(()=>{$('#aq-t').value='Red Sea Logistics';$('#aq-s').value='Logistics';A['aq-save']({dataset:{id:'b2'}})});await p.waitForTimeout(250);
ok(await p.evaluate(()=>$('#toast').textContent.includes(t('Acquisition saved · fits 1 of your mandates'))&&!$('.aq-n')&&document.querySelectorAll('.aq-r').length===1),tag+'saved: toast says it fits a mandate, note hint gone');
ax=await axe(p,'#view');ok(!ax.length,tag+'axe person page '+ax.join());
ok(await p.evaluate(()=>{$('[data-a=aq-del]').click();const g=!aqOf(person('b2')).length;$('#toast button').click();return g&&aqOf(person('b2')).length===1}),tag+'remove, Undo');
// Today
await p.evaluate(()=>go('home'));await p.waitForTimeout(400);
const T=await p.evaluate(()=>[...document.querySelectorAll('.aq-r')].map(r=>r.textContent).join('|'));
ok(T.includes('Clinic One')&&T.includes('Red Sea Logistics'),tag+'Today: active buyers '+T.slice(0,120));
ax=await axe(p,'#view');ok(!ax.length,tag+'axe Today '+ax.join());ok(await noOverflow(p),tag+'no overflow Today');
ok(await p.evaluate(()=>{$('.aq-r [data-a=aq-add][data-c=b2]').click();const inn=ivsOf(S.deals[1]).some(x=>x.id==='b2'&&x.st==='contacted');$('#toast button').click();return inn&&!ivsOf(S.deals[1]).length}),tag+'add to the tracker, Undo');
ok(await p.evaluate(()=>{$('.aq-r [data-a=aq-skip][data-c=b1]').click();const g=!aqMatches().some(o=>o.c.id==='b1');$('#toast button').click();return g&&aqMatches().some(o=>o.c.id==='b1')}),tag+'dismiss, Undo');
await p.evaluate(()=>$('.aq-r [data-a=go][data-id=b1]').click());await p.waitForTimeout(400);
ok(await p.evaluate(()=>S.view==='people'&&!!$('.aq-r')),tag+'row opens the person');
ok(await p.evaluate(()=>{S.deals[0].aqSkip=['x9'];const k={id:'x1',firstname:'A',ints:[],tasks:[],acq:[{id:'q1',target:'A Co'}]},dr={id:'x9',firstname:'A',ints:[],tasks:[],acq:[{id:'q2',target:'B Co'}]};S.clients.push(k,dr);mergePeople(k,dr);return aqOf(k).length===2&&S.deals[0].aqSkip[0]==='x1'}),tag+'people merge keeps both acquisitions, remaps dismissals');
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
