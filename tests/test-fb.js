// fb: due diligence request list — standard lists, paste, status, owner/date inline, delete+undo, Today, calendar,
// client update, process report, merge, corrupt data
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;
await p.evaluate(()=>{const now=new Date().toISOString();S.clients.push({id:'f1',firstname:'Noor',name:'K',ints:[]});
  S.deals.push({id:'fd',title:'Falcon Dairy sale',stage:'proposal',value:2e7,cur:'USD',mandate:'sell',contactId:'f1',createdAt:now,stageAt:now,hist:[]});
  S.deals.push({id:'fz',title:'Corrupt',stage:'lead',value:1,cur:'USD',hist:[],docs:[null,3,'x',{txt:' '},{id:9,txt:'Odd',st:'nope',cat:'zzz',due:'2026-02-30'}]});save();render(true);A['deal-edit']({dataset:{id:'fd'}})});
await p.waitForTimeout(300);
ok(await p.evaluate(()=>!!$('[data-a=dc-open]')),tag+'Documents button on the deal');
await p.click('[data-a=dc-open]');await p.waitForTimeout(300);
ok(await p.evaluate(()=>$('.sheet').classList.contains('dc-sh')&&document.querySelectorAll('[data-a=dc-tpl]').length===6),tag+'empty sheet with 6 standard lists (IT and IP added in jg)');
let ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe empty '+ax.join());
await p.click('[data-a=dc-tpl][data-k=fin]');await p.waitForTimeout(200);
ok(await p.evaluate(()=>S.deals.find(d=>d.id==='fd').docs.length===4&&document.querySelectorAll('[data-a=dc-tpl]').length===5),tag+'financial list loaded (4), its chip gone');
// paste a list with bullets and a duplicate
const late=await p.evaluate(()=>agAdd(todayISO(),-2));
await p.selectOption('#dc-c','legal');await p.fill('#dc-in','- Board minutes 2024\n• Shareholders agreement\n\n1. Board minutes 2024\n');await p.fill('#dc-w','Seller counsel');await p.fill('#dc-d',late);await p.click('[data-a=dc-add]');await p.waitForTimeout(200);
let ds=await p.evaluate(()=>S.deals.find(d=>d.id==='fd').docs.filter(x=>x.cat==='legal').map(x=>x.txt+'|'+x.who+'|'+x.due));
ok(ds.length===2&&ds[0]==='Board minutes 2024|Seller counsel|'+late,tag+'paste: bullets stripped, duplicates dropped, owner and date ('+ds.join(';')+')');
ok(await p.evaluate(()=>$('#dc-c').value==='legal'),tag+'category kept for the next add');
await p.click('[data-a=dc-add]');ok(await p.evaluate(()=>S.deals.find(d=>d.id==='fd').docs.length===6),tag+'empty add ignored');
ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe full '+ax.join());
// status
const id=await p.evaluate(()=>String(S.deals.find(d=>d.id==='fd').docs[0].id));
await p.click(`.dc-r[data-dc="${id}"] [data-a=dc-st][data-k=recv]`);await p.waitForTimeout(150);
await p.click(`.dc-r[data-dc="${id}"] [data-a=dc-st][data-k=dr]`);await p.waitForTimeout(150);
ok(await p.evaluate(id=>S.deals.find(d=>d.id==='fd').docs.find(x=>String(x.id)===id).st==='dr'&&$(`.dc-r[data-dc="${id}"] [data-k=dr]`).getAttribute('aria-pressed')==='true',id),tag+'status → in the data room');
ok(/1/.test(await p.evaluate(()=>$('.sheet .hint').textContent)),tag+'progress line');
// inline owner/date
const id2=await p.evaluate(()=>String(S.deals.find(d=>d.id==='fd').docs[1].id));const soon=await p.evaluate(()=>agAdd(todayISO(),1));
await p.fill(`.dc-r[data-dc="${id2}"] [data-c=dc-who]`,'CFO');await p.press(`.dc-r[data-dc="${id2}"] [data-c=dc-who]`,'Tab');await p.waitForTimeout(150);
await p.fill(`.dc-r[data-dc="${id2}"] [data-c=dc-due]`,soon);await p.dispatchEvent(`.dc-r[data-dc="${id2}"] [data-c=dc-due]`,'change');await p.waitForTimeout(150);
ok(await p.evaluate(([id,s])=>{const x=S.deals.find(d=>d.id==='fd').docs.find(y=>String(y.id)===id);return x.who==='CFO'&&x.due===s},[id2,soon]),tag+'owner and date inline');
ok(await noOverflow(p),tag+'no horizontal overflow');
// delete + undo
await p.click(`.dc-r[data-dc="${id2}"] [data-a=dc-del]`);await p.waitForTimeout(150);ok(await p.evaluate(()=>S.deals.find(d=>d.id==='fd').docs.length===5),tag+'deleted');
await p.click('#toast button');await p.waitForTimeout(150);ok(await p.evaluate(()=>S.deals.find(d=>d.id==='fd').docs.length===6),tag+'undo');
// Today
await p.evaluate(()=>{closeSheet();go('today')});await p.waitForTimeout(300);
const td=await p.evaluate(()=>[...document.querySelectorAll('.section')].find(s=>/Documents|مستندات/.test(s.querySelector('h2')?.textContent||''))?.querySelectorAll('.row-main').length||0);
ok(td===3,tag+'Today: 2 late + 1 due tomorrow ('+td+')');
ax=await axe(p,'main');ok(!ax.length,tag+'axe today '+ax.join());
// facts, calendar, report, button counts
const r=await p.evaluate(()=>{const d=S.deals.find(d=>d.id==='fd');return{f:dcFacts(d).join('|'),cal:calOf(d).filter(x=>x.k==='dc').map(x=>x.st+x.n).join(),rep:prHtml(d),btn:(A['deal-edit']({dataset:{id:'fd'}}),$('.sheet [data-a=dc-open]').textContent)}});
ok(/1 of 6 in the data room/.test(r.f)&&/5 still requested/.test(r.f)&&/Documents overdue: .*Shareholders agreement \(Seller counsel, was due /.test(r.f),tag+'client update facts '+r.f);
ok(r.cal==='late2,next1',tag+'calendar: late + next ('+r.cal+')');
ok(/1\/6/.test(r.btn),tag+'button 1/6 + late '+r.btn);
ok({en:/1 of 6 in the data room/,fr:/1 sur 6 en data room/,ar:/1 من 6/}[lang].test(r.rep),tag+'process report line');
// all in data room → toast
await p.evaluate(()=>{const d=S.deals.find(d=>d.id==='fd');d.docs.slice(1).forEach(x=>x.st='dr');d.docs[0].st='recv';save();A['dc-open']({dataset:{id:'fd'}})});await p.waitForTimeout(200);
const i0=await p.evaluate(()=>String(S.deals.find(d=>d.id==='fd').docs[0].id));await p.click(`.dc-r[data-dc="${i0}"] [data-k=dr]`);await p.waitForTimeout(150);
ok(/data room|data room|غرفة البيانات/.test(await p.evaluate(()=>$('#toast')?.textContent||'')),tag+'all in → toast');
// corrupt + merge
const z=await p.evaluate(()=>{const d=S.deals.find(d=>d.id==='fz');const l=dcOf(d);return l.length+'|'+dcSt(l[0])+'|'+dcCat(l[0])+'|'+dcDue(l[0])});ok(z==='1|req|other|',tag+'corrupt data neutralised '+z);
await p.evaluate(()=>A['dc-open']({dataset:{id:'fz'}}));ok(await p.evaluate(()=>document.querySelectorAll('.dc-r').length===1),tag+'corrupt deal sheet renders');
ok(await p.evaluate(()=>{const a={id:'m1',title:'A',stage:'lead',hist:[]},c={id:'m2',title:'B',stage:'lead',hist:[],docs:[{id:1,txt:'Keep',st:'req'}]};S.deals.push(a,c);mergeDeals(a,c);return dcOf(a).length===1}),tag+'merge keeps documents');
errs=errs.concat(p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
