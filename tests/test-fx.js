// fx: Gulf calendar — Ramadan / Eids / Islamic new year (Umm al-Qura), national days per country (from the deal's
// geography and the cities of the client and the parties), summer, Gulf weekends; warning + suggested Monday–Thursday
// on the deal's expected close, offers due, meeting date and process letter deadline; "Use" button; calendar rows
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
const seed=()=>{const Y=+todayISO().slice(0,4)+1;
  S.clients.push({id:'k1',firstname:'Karim',name:'Client',company:'Desert Foods',city:'Dubai',ints:[]},{id:'b1',firstname:'Bader',name:'Buyer',company:'Gulf Holdings',city:'Riyadh',ints:[]},{id:'l1',firstname:'Liam',name:'London',city:'London',ints:[]});
  // the first day of Eid al-Adha next year
  let eid='';for(let i=0;i<366&&!eid;i++){const x=agAdd(Y+'-01-01',i),h=gcHij(x);if(h&&h.m===12&&h.d===10)eid=x}
  S.deals.push({id:'G1',title:'Project Falcon',mandate:'sell',stage:'negotiation',sector:'Logistics',geo:'UAE',value:3e7,cur:'USD',contactId:'k1',hist:[],plDue:eid,closeDate:Y+'-12-02',ivs:[{id:'b1',st:'nda'}],raise:{target:1}});
  S.deals.push({id:'G2',title:'Project Thames',mandate:'sell',stage:'qualified',geo:'United Kingdom',value:1e6,cur:'GBP',contactId:'l1',hist:[]});
  save();render(true);window.__eid=eid;window.__Y=Y;
  // a plain Wednesday in mid-October of that year (a fixed date can fall on a weekend)
  {let x=Y+'-10-11';while(new Date(x+'T12:00:00Z').getUTCDay()!==3)x=agAdd(x,1);window.__wed=x}};
(async()=>{const b=await chromium.launch();let errs=[];
// rules
{const p=await open(b,{width:1280,height:900},'en');await p.evaluate(seed);
const R=await p.evaluate(()=>{const Y=__Y,G1=S.deals.find(d=>d.id==='G1'),G2=S.deals.find(d=>d.id==='G2'),wd=x=>new Date(x+'T12:00:00Z').getUTCDay();
  let ram='';for(let i=0;i<366&&!ram;i++){const x=agAdd(Y+'-01-01',i),h=gcHij(x);if(h&&h.m===9&&h.d===10)ram=x}
  const fri=(()=>{let x=Y+'-10-01';while(wd(x)!==5)x=agAdd(x,1);return x})(),sat=agAdd(fri,1),sun=agAdd(fri,2);
  const nd=gcOf(Y+'-12-02',G1);
  return{cc:gcCc(G1).sort().join(),cc2:gcCc(G2).join(),cc0:gcCc(null).join(),eid:gcOf(__eid,G1)?.k,eidTo:gcOf(__eid,G1)?.to,ram:gcOf(ram,G1),nd,ndTo:nd&&[wd(nd.to),!!gcDay(nd.to,['ae','sa'])],
    sa:gcDay(Y+'-09-23',['sa'])?.label,saAe:gcDay(Y+'-09-23',['ae'])?.k||'',sum:gcDay(Y+'-07-14',['ae']),uk:gcOf(__eid,G2),
    fri:[gcDay(fri,['ae'])?.k||'',gcDay(fri,['sa'])?.k],sat:gcDay(sat,['ae'])?.k,sun:[gcDay(sun,['ae'])?.k,gcDay(sun,['sa'])?.k||''],
    ok:gcDay(__wed,['ae','sa'])}});
ok(R.cc==='ae,sa','countries from geo + cities of client and parties '+R.cc);ok(R.cc2===''&&R.cc0==='ae','UK deal: no Gulf rules; nothing known: UAE');
ok(R.eid==='adha'&&R.eidTo>await p.evaluate(()=>__eid),'Eid al-Adha flagged with a later suggestion '+R.eidTo);
ok(R.ram?.k==='ramadan'&&R.ram.soft,'Ramadan: soft warning');ok(R.nd?.label==='UAE National Day'&&R.ndTo[0]>=1&&R.ndTo[0]<=4&&!R.ndTo[1],'national day → next clear Monday–Thursday '+R.nd?.to);
ok(R.sa==='Saudi National Day'&&R.saAe!=='nd','national days per country');ok(R.sum?.k==='summer','summer warning');ok(R.uk===null,'nothing for a London deal');
ok(R.fri[0]===''&&R.fri[1]==='we'&&R.sat==='we'&&R.sun[0]==='we'&&R.sun[1]==='','weekends: UAE Sat–Sun, Saudi Fri–Sat');ok(R.ok===null,'a plain Wednesday is fine');
// deal edit: expected close
await p.evaluate(()=>A['deal-edit']({dataset:{id:'G1'}}));await p.waitForTimeout(300);
const h1=await p.evaluate(()=>$('#d-close').closest('label').querySelector('.gc-h').textContent);
ok(h1.includes('UAE National Day')&&h1.includes('Use'),'deal form: warning on the expected close '+h1.slice(0,80));
let ax=await axe(p,'.sheet');ok(!ax.length,'axe deal form '+ax.join());
await p.fill('#d-close',await p.evaluate(()=>__wed));await p.waitForTimeout(150);
ok(await p.evaluate(()=>$('#d-close').closest('label').querySelector('.gc-h').textContent===''),'hint clears on a clear date');
await p.fill('#d-close',await p.evaluate(()=>__eid));await p.waitForTimeout(150);
const to=await p.evaluate(()=>$('#d-close').closest('label').querySelector('[data-a=gc-use]').dataset.to);
await p.click('#d-close ~ .gc-h [data-a=gc-use]');await p.waitForTimeout(150);
ok(await p.evaluate(to=>$('#d-close').value===to&&$('#d-close').closest('label').querySelector('.gc-h').textContent==='',to),'Use: suggested date set, warning gone');
await p.evaluate(()=>closeSheet());
// tracker: offers due
await p.evaluate(()=>A['fn-open']({dataset:{id:'G1'}}));await p.waitForTimeout(400);
const rz=await p.evaluate(()=>{const i=$('[data-c=rz-due]');return i?i.closest('label').querySelector('.gc-h')?.textContent:null});
ok(rz&&rz.includes('Eid al-Adha'),'tracker: warning on offers due '+rz);
if(rz){await p.click('[data-c=rz-due] ~ .gc-h [data-a=gc-use]');await p.waitForTimeout(300);
ok(await p.evaluate(()=>{const d=S.deals.find(x=>x.id==='G1');return d.plDue>__eid&&!gcOf(d.plDue,d)}),'tracker: Use saves the new offers date')}
await p.waitForTimeout(200);ax=await axe(p,'.sheet');ok(!ax.length,'axe tracker '+ax.join());ok(await noOverflow(p),'no overflow tracker');
// calendar row
await p.evaluate(()=>{const d=S.deals.find(x=>x.id==='G1');d.plDue=__eid;save();A['cal-open']({dataset:{id:'G1'}})});await p.waitForTimeout(300);
ok(await p.evaluate(()=>[...document.querySelectorAll('.cal-r .gc-n')].map(x=>x.textContent).join('|')).then(x=>/Eid al-Adha · suggested/.test(x)&&/UAE National Day/.test(x)),'calendar: Gulf notes on the coming dates');
// meeting form
await p.evaluate(()=>{closeSheet();A['mm-open']({dataset:{id:'G1'}});A['mm-new']({dataset:{id:'G1'}})});await p.waitForTimeout(300);
await p.fill('#mm-d',await p.evaluate(()=>__eid));await p.waitForTimeout(150);
ok(await p.evaluate(()=>$('#mm-d').closest('label').querySelector('.gc-h').textContent.includes('Eid al-Adha')),'meeting form: warning');
// past dates: no warning
ok(await p.evaluate(()=>gcHint(agAdd(todayISO(),-400),S.deals[0])===''),'no warning for past dates');
await p.evaluate(()=>closeSheet());errs.push(...p.errs);await p.ctx.close()}
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;await p.evaluate(seed);
await p.evaluate(()=>A['deal-edit']({dataset:{id:'G1'}}));await p.waitForTimeout(300);
const tx=await p.evaluate(()=>$('#d-close').closest('label').querySelector('.gc-h').textContent);
ok(tx.includes(await p.evaluate(()=>t('UAE National Day')))&&!/\{|\}/.test(tx),tag+'translated warning '+tx.slice(0,70));
ok(await noOverflow(p),tag+'no overflow');const ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe '+ax.join());
errs.push(...p.errs);await p.ctx.close()}
{const p=await open(b,{width:390,height:844},'ar');await p.emulateMedia({colorScheme:'dark'});await p.evaluate(seed);await p.evaluate(()=>A['cal-open']({dataset:{id:'G1'}}));await p.waitForTimeout(300);
const ax=await axe(p,'.sheet');ok(!ax.length,'dark AR axe calendar '+ax.join());ok(await noOverflow(p),'dark AR no overflow');
await p.evaluate(()=>{closeSheet();A['deal-edit']({dataset:{id:'G1'}})});await p.waitForTimeout(300);
const ax2=await axe(p,'.sheet');ok(!ax2.length,'dark AR axe deal form '+ax2.join());
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
