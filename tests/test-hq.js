// hq: follow up with slow parties — button in Responsiveness with the count, opens one draft per slow party in turn
// (BULK why='slow'), the AI prompt asks for the step that is late (NDA signature) with its delay, codename before NDA,
// sending marks them followed up so they leave the button for 3 days, axe, 0 JS errors
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;
await p.evaluate(()=>{S.deals.length=0;S.clients.length=0;const D=n=>new Date(Date.now()-n*864e5).toISOString();
  S.clients.push({id:'k1',firstname:'Karim',name:'H',ints:[],tasks:[]},{id:'b1',firstname:'Sami',name:'Slow',company:'Slow Capital',email:'s@x.co',ints:[],tasks:[]},{id:'b2',firstname:'Dana',name:'Late',company:'Late Partners',email:'d@x.co',ints:[],tasks:[]},{id:'b3',firstname:'Fay',name:'Fast',email:'f@x.co',ints:[],tasks:[]});
  S.deals.push({id:'Q1',title:'Project Secret Real Name',tz:{codename:'Falcon'},mandate:'sell',stage:'negotiation',value:1e7,contactId:'k1',hist:[],raise:{target:0},ivs:[
    {id:'b1',st:'ndasent',at:D(25),hist:[{st:'contacted',at:D(30)},{st:'ndasent',at:D(25)}]},
    {id:'b2',st:'dataroom',at:D(50),hist:[{st:'contacted',at:D(70)},{st:'ndasent',at:D(66)},{st:'nda',at:D(60)},{st:'dataroom',at:D(50)}]},
    {id:'b3',st:'ndasent',at:D(2),hist:[{st:'contacted',at:D(5)},{st:'ndasent',at:D(2)}]}]});save();render(true);
  window.__p=[];window.ai=async(pr)=>{window.__p.push(pr);return 'Hello, a gentle follow-up.'}});
await p.evaluate(()=>A['sw-open']({dataset:{id:'Q1'}}));await p.waitForTimeout(250);
ok(await p.evaluate(()=>$('.sw-sh [data-a=sw-chase]')?.textContent.includes(t('Follow up with {n} slow parties',{n:2}))),tag+'button with count');
let ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe '+ax.join());ok(await noOverflow(p),tag+'no overflow');
await p.evaluate(()=>$('.sw-sh [data-a=sw-chase]').click());await p.waitForTimeout(600);
const P1=await p.evaluate(()=>({q:BULK.why,left:BULK.q.length,pr:window.__p.at(-1)||'',tx:$('.sheet textarea')?.value||''}));
ok(P1.q==='slow'&&P1.left===1,tag+'queue of slow parties '+JSON.stringify({q:P1.q,l:P1.left}));
ok(/review the NDA/.test(P1.pr)&&/pending on their side for 25 days/.test(P1.pr)&&/Falcon/.test(P1.pr)&&!/Secret Real Name/.test(P1.pr),tag+'prompt: NDA step, delay, codename only');
ok(P1.tx.includes('gentle follow-up'),tag+'draft shown');
await p.evaluate(()=>A['bulk-skip']());await p.waitForTimeout(600);
const P2=await p.evaluate(()=>window.__p.at(-1)||'');
ok(/indicative offer/.test(P2)&&/50 days/.test(P2)&&/Secret Real Name/.test(P2),tag+'second party: offer step, deal name after NDA');
ok(await p.evaluate(()=>{const x=ivsOf(S.deals[0])[0];x.chased=todayISO();closeSheet();BULK.q=[];BULK.n=0;A['sw-open']({dataset:{id:'Q1'}});return $('.sw-sh [data-a=sw-chase]')?.textContent.includes(t('Follow up with the slow party'))&&$('.sw-sh').textContent.includes(t('Followed up {d}',{d:fmtDate(todayISO())}))}),tag+'followed up today: left out for 3 days, still shown in the table');
ok(await p.evaluate(()=>{ivsOf(S.deals[0]).forEach(x=>x.chased=todayISO());A['sw-open']({dataset:{id:'Q1'}});return!$('.sw-sh [data-a=sw-chase]')}),tag+'no button when everyone was followed up');
await p.evaluate(()=>closeSheet());
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
