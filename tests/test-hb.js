// hb: time in one tap — note on the client of an open fee-tracked mandate offers "+1 h on {deal}" (adds 1 h with the
// note title, undo); no offer when two mandates are ambiguous or for a planned note; Today "Time to record this week"
// (mandates with time history or a retainer, nothing in 7 days): +30 min / +1 h / +2 h, "None this week" hides for 7 days
// (undo); axe, overflow
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
const seed=()=>{S.deals.length=0;S.clients.length=0;const td=todayISO();
  S.clients.push({id:'k1',firstname:'Karim',name:'Client',ints:[],tasks:[]},{id:'k2',firstname:'Nadia',name:'Two',ints:[],tasks:[]},{id:'k3',firstname:'Omar',name:'None',ints:[],tasks:[]});
  S.deals.push({id:'T1',title:'Project Oasis',mandate:'sell',stage:'negotiation',value:2e7,cur:'USD',contactId:'k1',hist:[],fee:{kind:'pct',pct:2,inv:[],hrs:[{id:'h0',h:3,date:agAdd(td,-10)}]}});
  S.deals.push({id:'T2',title:'Retainer deal',mandate:'buy',stage:'lead',value:1e7,cur:'USD',contactId:'k2',hist:[],fee:{kind:'pct',pct:1,ret:5000,inv:[]}});
  S.deals.push({id:'T3',title:'Second of Nadia',mandate:'sell',stage:'lead',value:1e6,cur:'USD',contactId:'k2',hist:[],fee:{kind:'pct',pct:1,inv:[]}});
  S.deals.push({id:'T4',title:'Fresh',mandate:'sell',stage:'lead',value:1e6,cur:'USD',contactId:'k3',hist:[],fee:{kind:'pct',pct:1,inv:[],hrs:[{id:'h1',h:1,date:td}]}});
  save();render(true)};
const note=async(p,pid,title,date)=>{await p.evaluate(([pid,title,date])=>{A.capture({dataset:{tab:'note'}});CAP.pid=pid;const set=(id,v)=>{const e=$(id);if(e)e.value=v};set('#n-text','Discussed the buyer list');set('#n-title',title);if(date)set('#n-date',date);A['note-save']()},[pid,title,date]);await p.waitForTimeout(250)};
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;await p.evaluate(seed);
ok(await p.evaluate(()=>tqDeal(person('k1'))?.id==='T1'&&tqDeal(person('k3'))?.id==='T4'&&tqDeal(person('k2'))===null),tag+'mandate found for the client, ambiguous = none');
await note(p,'k1','Call with Karim');
const T=await p.evaluate(()=>({btn:$('#toast button')?.textContent||'',want:t('+1 h on {deal}',{deal:'Project Oasis'})}));
ok(T.btn===T.want,tag+'toast offers +1 h '+JSON.stringify(T));
await p.evaluate(()=>$('#toast button').click());await p.waitForTimeout(200);
ok(await p.evaluate(()=>{const l=pfHrs(S.deals[0]);return l.length===2&&l[1].h===1&&l[1].note==='Call with Karim'&&l[1].date===todayISO()}),tag+'1 h added with the note title');
await p.evaluate(()=>$('#toast button')?.click());await p.waitForTimeout(200);
ok(await p.evaluate(()=>pfHrs(S.deals[0]).length===1),tag+'undo');
await note(p,'k2','Call with Nadia');
ok(await p.evaluate(()=>!$('#toast button')),tag+'no offer when two mandates');
const fut=await p.evaluate(()=>agAdd(todayISO(),3)+'T10:00');await note(p,'k1','Planned',fut);
ok(await p.evaluate(()=>!$('#toast button')),tag+'no offer for a planned note');
// Today
await p.evaluate(()=>{closeSheet();go('today');render()});await p.waitForTimeout(300);
const D=await p.evaluate(()=>{const sec=[...document.querySelectorAll('.section')].find(s=>s.querySelector('h2')?.textContent===t('Time to record this week'));return{ids:sec?[...sec.querySelectorAll('[data-a=tq-skip]')].map(e=>e.dataset.id):[],n:tqDue().map(d=>d.id)}});
ok(D.ids.join()==='T1,T2'&&D.n.join()==='T1,T2',tag+'Today: history or retainer, nothing in 7 days '+JSON.stringify(D));
let ax=await axe(p,'.section');ok(!ax.length,tag+'axe '+ax.join());ok(await noOverflow(p),tag+'no overflow');
await p.click('[data-a=tq-add][data-id=T1][data-h="0.5"]');await p.waitForTimeout(200);
ok(await p.evaluate(()=>{const l=pfHrs(S.deals[0]);return l.at(-1).h===.5&&tqDue().map(d=>d.id).join()==='T2'}),tag+'+30 min recorded, row gone');
await p.click('[data-a=tq-skip][data-id=T2]');await p.waitForTimeout(200);
ok(await p.evaluate(()=>!tqDue().length&&S.deals[1].fee.hrsSkip===todayISO()),tag+'None this week hides it');
await p.evaluate(()=>$('#toast button').click());await p.waitForTimeout(200);
ok(await p.evaluate(()=>tqDue().length===1&&!('hrsSkip' in S.deals[1].fee)),tag+'undo skip');
ok(await p.evaluate(()=>{S.deals[1].fee.hrsSkip=agAdd(todayISO(),-8);return tqDue().length===1}),tag+'skip expires after a week');
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
