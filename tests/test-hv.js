// hv: signatures — add documents (NDA to a contacted party moves it to "NDA sent"), mark signed (NDA → "NDA signed",
// engagement letter → signed date), Undo, agenda item after 7 days (5 after a reminder), reminder opens an AI draft
// (codename before NDA), not signed / delete with Undo, sanitizer and merge, axe, overflow, 0 JS errors
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;
await p.evaluate(()=>{S.deals.length=0;S.clients.length=0;const D=n=>new Date(Date.now()-n*864e5).toISOString();
  S.clients.push({id:'k1',firstname:'Karim',name:'Client',ints:[],tasks:[]},{id:'b1',firstname:'Bea',name:'Buyer',company:'Buyer Co',email:'b@x.co',ints:[],tasks:[]},{id:'b2',firstname:'Ben',name:'Other',email:'o@x.co',ints:[],tasks:[]});
  S.deals.push({id:'G1',title:'Project Real Name',tz:{codename:'Heron'},mandate:'sell',stage:'proposal',value:1e7,contactId:'k1',hist:[],raise:{target:0},ivs:[{id:'b1',st:'contacted',at:D(3)},{id:'b2',st:'ndasent',at:D(12),hist:[{st:'ndasent',at:D(12)}]}]});save();render(true);
  window.__p=[];window.ai=async pr=>{window.__p.push(pr);return 'Kind reminder text.'}});
await p.evaluate(()=>A['deal-edit']({dataset:{id:'G1'}}));await p.waitForTimeout(200);
ok(await p.evaluate(()=>!!$('.sheet [data-a=sgn-open]')),tag+'button in the deal sheet');
await p.evaluate(()=>$('.sheet [data-a=sgn-open]').click());await p.waitForTimeout(200);
ok(await p.evaluate(()=>!!$('#sgn-k')&&[...$('#sgn-p').options].length===4),tag+'empty: form open, client and parties offered');
let ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe form '+ax.join());
const A1=await p.evaluate(()=>{$('#sgn-k').value='nda';$('#sgn-p').value='b1';A['sgn-add']({dataset:{id:'G1'}});const d=S.deals[0];return{n:sgnL(d).length,st:ivsOf(d)[0].st}});
ok(A1.n===1&&A1.st==='ndasent',tag+'NDA sent to a contacted party: NDA sent '+JSON.stringify(A1));
const A2=await p.evaluate(()=>{A['sgn-new']({dataset:{id:'G1'}});$('#sgn-k').value='nda';$('#sgn-p').value='b2';$('#sgn-d').value=agAdd(todayISO(),-9);A['sgn-add']({dataset:{id:'G1'}});
  A['sgn-new']({dataset:{id:'G1'}});$('#sgn-k').value='eng';$('#sgn-p').value='k1';$('#sgn-d').value=agAdd(todayISO(),-2);A['sgn-add']({dataset:{id:'G1'}});const d=S.deals[0];return{n:sgnL(d).length,late:sgnL(d).filter(sgnLate).length,btn:sgnBtn(d)}});
ok(A2.n===3&&A2.late===1,tag+'one waiting 9 days is late');
ok(await p.evaluate(()=>agItems(todayISO(),agAdd(todayISO(),10)).filter(o=>o.k==='sgn').map(o=>o.late+':'+o.d).join()===`true:${todayISO()},false:${agAdd(todayISO(),5)},false:${agAdd(todayISO(),7)}`),tag+'agenda items: late today, others on day 7');
ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe list '+ax.join());ok(await noOverflow(p),tag+'no overflow');
const S1=await p.evaluate(()=>{const d=S.deals[0],x=sgnL(d).find(y=>y.pid==='b2');A['sgn-ok']({dataset:{id:'G1',x:x.id}});const r={st:ivsOf(d)[1].st,signed:x.signed===todayISO()};$('#toast button').click();const d2=S.deals[0];r.undo=ivsOf(d2)[1].st==='ndasent'&&!sgnL(d2).find(y=>y.pid==='b2').signed;return r});
ok(S1.st==='nda'&&S1.signed&&S1.undo,tag+'NDA signed moves the party, Undo restores '+JSON.stringify(S1));
ok(await p.evaluate(()=>{const d=S.deals[0],x=sgnL(d).find(y=>y.k==='eng');A['sgn-ok']({dataset:{id:'G1',x:x.id}});return engSigned(d)===todayISO()}),tag+'engagement letter signed date filled');
await p.evaluate(()=>{const d=S.deals[0],x=sgnL(d).find(y=>y.pid==='b2');A['sgn-open']({dataset:{id:'G1'}});$(`[data-a=sgn-rem][data-x="${x.id}"]`).click()});await p.waitForTimeout(500);
const R=await p.evaluate(()=>{const x=sgnL(S.deals[0]).find(y=>y.pid==='b2');return{rem:x.rem===todayISO(),pr:window.__p.at(-1)||'',tx:$('.sheet textarea')?.value||'',late:sgnLate(x),due:sgnDue(x)}});
ok(R.rem&&/NDA I sent them/.test(R.pr)&&/Heron/.test(R.pr)&&!/Project Real Name/.test(R.pr)&&R.tx.includes('Kind reminder'),tag+'reminder: AI draft, codename only');
ok(!R.late&&R.due===await p.evaluate(()=>agAdd(todayISO(),5)),tag+'next chase 5 days after the reminder');
ok(await p.evaluate(()=>{closeSheet();const d=S.deals[0],x=sgnL(d)[0];A['sgn-open']({dataset:{id:'G1'}});A['sgn-del']({dataset:{id:'G1',x:x.id}});const n=sgnL(d).length;$('#toast button').click();return n===2&&sgnL(S.deals[0]).length===3}),tag+'delete with Undo');
ok(await p.evaluate(()=>{const a=dealSane({id:'z',title:'x',sgn:[{id:'1',k:'nda',sent:'2026-01-01'},'bad',{k:'x'}]});const k={id:'1',title:'a',hist:[],sgn:[{id:'s',k:'nda',sent:'2026-01-01'}]},dr={id:'1',title:'a',hist:[],sgn:[{id:'s',k:'nda',sent:'2026-01-01',signed:'2026-01-05'},{id:'t',k:'loi',sent:'2026-01-02'}]};mergeDeals(k,dr);return a.sgn.length===1&&k.sgn.length===2&&k.sgn.find(x=>x.id==='s').signed==='2026-01-05'}),tag+'sanitizer and merge (signature kept)');
await p.evaluate(()=>closeSheet());
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
