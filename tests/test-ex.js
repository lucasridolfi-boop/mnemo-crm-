// ex: closing conditions — block after exclusivity, sheet (add / suggestions / met / waive / owner / date / delete+undo),
// Today section for due & late ones, client-update facts, merge keeps them, corrupt data tolerated
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;
await p.evaluate(()=>{const now=new Date().toISOString(),old=agAdd(todayISO(),-20)+'T10:00:00Z';
  ['k1','k2'].forEach((id,i)=>S.clients.push({id,firstname:['Nadia','Karim'][i],name:'Z',company:'Co '+id,ints:[],createdAt:now}));
  S.deals.push({id:'kd',title:'Gulf Logistics sale',stage:'negotiation',value:4e7,cur:'USD',mandate:'sell',stageAt:now,createdAt:now,hist:[],contactId:'k1',raise:{target:4e7},
    ivs:[{id:'k2',st:'offer',at:old,amt:42e6}],excl:{id:'k2',from:agAdd(todayISO(),-5),until:agAdd(todayISO(),40)}});
  S.deals.push({id:'kz',title:'Bad data',stage:'lead',value:1,cur:'USD',stageAt:now,createdAt:now,hist:[],cps:[null,5,'x',{txt:''},{id:1,txt:'Odd',st:'weird',due:'2026-02-31'}]});
  save();render(true);A['deal-edit']({dataset:{id:'kd'}})});
await p.waitForTimeout(400);
ok(await p.evaluate(()=>!!$('#rz-kd .cl-b [data-a=cl-open]')),tag+'exclusivity → closing conditions prompt on the tracker');
await p.click('#rz-kd [data-a=cl-open]');await p.waitForTimeout(300);
ok(await p.evaluate(()=>$('.sheet').classList.contains('cl-sh')&&document.querySelectorAll('.cl-s .chip').length===8),tag+'sheet with 8 suggestions');
let ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe empty sheet '+ax.join());
await p.click('.cl-s .chip >> nth=0');await p.waitForTimeout(200);
ok(await p.evaluate(()=>S.deals.find(d=>d.id==='kd').cps.length===1&&document.querySelectorAll('.cl-s .chip').length===7),tag+'suggestion added, removed from suggestions');
const past=await p.evaluate(()=>agAdd(todayISO(),-3)),soon=await p.evaluate(()=>agAdd(todayISO(),2)),far=await p.evaluate(()=>agAdd(todayISO(),30));
await p.fill('#cl-in','Central bank no-objection letter');await p.fill('#cl-w','Regulator');await p.fill('#cl-d',past);await p.click('.cl-add [data-a=cl-add]');await p.waitForTimeout(200);
await p.fill('#cl-in','Senior debt signed');await p.fill('#cl-w','Bank');await p.fill('#cl-d',soon);await p.press('#cl-in','Enter');await p.waitForTimeout(200);
await p.fill('#cl-in','Landlord consent');await p.click('.cl-add [data-a=cl-add]');await p.waitForTimeout(200);
await p.click('.cl-add [data-a=cl-add]');await p.waitForTimeout(100);
let st=await p.evaluate(()=>S.deals.find(d=>d.id==='kd').cps.map(x=>x.txt+'|'+x.who+'|'+(x.due||'')+'|'+x.st));
ok(st.length===4,tag+'4 conditions, empty add ignored ('+st.length+')');
ok(st.includes(`Central bank no-objection letter|Regulator|${past}|open`)&&st.includes(`Senior debt signed|Bank|${soon}|open`),tag+'owner + date stored');
ok(await p.evaluate(()=>$('.cl-l .cl-r .cl-m b').textContent==='Central bank no-objection letter'),tag+'sorted by date, late first');
ok(await p.evaluate(()=>getComputedStyle($('.cl-l .cl-r small')).color==='rgb(255, 59, 48)'||/late|retard|متأخر/.test($('.cl-l .cl-r small').textContent)),tag+'late condition flagged');
ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe full sheet '+ax.join());
// owner / date edits inline
const rid=await p.evaluate(()=>S.deals.find(d=>d.id==='kd').cps.find(x=>x.txt==='Landlord consent').id);
await p.fill(`.cl-r[data-cl="${rid}"] [data-c=cl-who]`,'Seller');await p.press(`.cl-r[data-cl="${rid}"] [data-c=cl-who]`,'Tab');await p.waitForTimeout(150);
await p.fill(`.cl-r[data-cl="${rid}"] [data-c=cl-due]`,far);await p.dispatchEvent(`.cl-r[data-cl="${rid}"] [data-c=cl-due]`,'change');await p.waitForTimeout(150);
ok(await p.evaluate(([id,f])=>{const x=S.deals.find(d=>d.id==='kd').cps.find(y=>String(y.id)===String(id));return x.who==='Seller'&&x.due===f},[rid,far]),tag+'owner and date edited inline');
// Today
await p.evaluate(()=>{closeSheet();go('today')});await p.waitForTimeout(400);
const td=await p.evaluate(()=>[...document.querySelectorAll('[data-a=cl-go]')].map(x=>x.textContent));
ok(td.length===2&&/Central bank/.test(td[0])&&/Senior debt/.test(td[1])&&!td.some(x=>/Landlord/.test(x)),tag+'Today: late and due-soon only, in order ('+td.length+')');
ok(/Regulator/.test(td[0])&&/Gulf Logistics/.test(td[0]),tag+'Today row: deal + owner');
ax=await axe(p,'main');ok(!ax.length,tag+'axe today '+ax.join());
await p.click('[data-a=cl-go] >> nth=0');await p.waitForTimeout(300);ok(await p.evaluate(()=>!!$('.sheet.cl-sh')),tag+'Today row opens the sheet');
// met / waive
const ids=await p.evaluate(()=>S.deals.find(d=>d.id==='kd').cps.map(x=>String(x.id)));
await p.click(`.cl-r[data-cl="${ids[1]}"] [data-a=cl-tog]`);await p.waitForTimeout(150);
await p.click(`.cl-r[data-cl="${ids[2]}"] [data-a=cl-waive]`);await p.waitForTimeout(150);
st=await p.evaluate(()=>S.deals.find(d=>d.id==='kd').cps.map(x=>x.st));ok(st[1]==='met'&&st[2]==='waived',tag+'met + waived');
ok(await p.evaluate(()=>[...document.querySelectorAll('.cl-r')].slice(-2).every(r=>r.classList.contains('done'))),tag+'cleared ones go to the bottom, struck');
// client update facts
const f=await p.evaluate(()=>cuFacts(S.deals.find(d=>d.id==='kd')));
ok(/Closing conditions: 4 in total, 1 met, 1 waived, 2 outstanding/.test(f),tag+'client update: counts');
ok(/Outstanding conditions: .*Landlord consent \(Seller, due /.test(f)&&!/Outstanding conditions: .*Central bank/.test(f)&&!/Karim|Nadia/.test(f.split('\n').filter(l=>/onditions/.test(l)).join()),tag+'client update: outstanding with owner, met ones left out, no names '+(f.match(/Outstanding.*/)||[''])[0]);
ok(await p.evaluate(()=>clFacts({cps:[{id:1,txt:'CB letter',who:'Regulator',due:agAdd(todayISO(),-3),st:'open'}]}).join('|')).then(x=>/CB letter \(Regulator, was due .*running late: 1/.test(x)),tag+'late condition flagged in the facts');
// clear all → toast
await p.click(`.cl-r[data-cl="${ids[0]}"] [data-a=cl-tog]`);await p.click(`.cl-r[data-cl="${ids[3]}"] [data-a=cl-tog]`);await p.waitForTimeout(150);
ok(/All closing|Toutes les conditions|استُوفيت/.test(await p.evaluate(()=>$('#toast')?.textContent||'')),tag+'all cleared → toast');
// reopen a waived one
await p.click(`.cl-r[data-cl="${ids[2]}"] [data-a=cl-waive]`);await p.waitForTimeout(150);ok(await p.evaluate(id=>S.deals.find(d=>d.id==='kd').cps.find(x=>String(x.id)===id).st==='open',ids[2]),tag+'waived → reopened');
// delete + undo
await p.click(`.cl-r[data-cl="${ids[2]}"] [data-a=cl-del]`);await p.waitForTimeout(150);ok(await p.evaluate(()=>S.deals.find(d=>d.id==='kd').cps.length===3),tag+'deleted');
await p.click('#toast button');await p.waitForTimeout(150);ok(await p.evaluate(()=>S.deals.find(d=>d.id==='kd').cps.length===4&&document.querySelectorAll('.cl-r').length===4),tag+'undo restores');
// back → tracker summary
await p.click('.sheet [data-a=rz-back]');await p.waitForTimeout(300);
const sm=await p.evaluate(()=>$('#rz-kd .cl-b')?.textContent||'');ok(/3/.test(sm)&&/4/.test(sm),tag+'tracker summary 3 of 4: '+sm.replace(/\s+/g,' ').trim());
ax=await axe(p,'#rz-kd');ok(!ax.length,tag+'axe tracker '+ax.join());
ok(await noOverflow(p),tag+'no horizontal overflow');
// corrupt data
const z=await p.evaluate(()=>{const d=S.deals.find(d=>d.id==='kz');return{n:clOf(d).length,st:clSt(clOf(d)[0]),due:clDue(clOf(d)[0]),b:clBlock(d).length>0,f:clFacts(d).join()}});
ok(z.n===1&&z.st==='open'&&z.due===''&&z.b&&/1 in total/.test(z.f),tag+'corrupt entries ignored, bad state/date neutralised');
await p.evaluate(()=>{A['deal-edit']({dataset:{id:'kz'}});A['cl-open']({dataset:{id:'kz'}})});await p.waitForTimeout(200);ok(await p.evaluate(()=>document.querySelectorAll('.cl-r').length===1),tag+'corrupt deal sheet renders');
// no block for won/lost with no conditions; merge keeps conditions
const m=await p.evaluate(()=>{const a={id:'m1',title:'A',stage:'lead',value:1,cur:'USD',hist:[]},c={id:'m2',title:'B',stage:'lead',value:1,cur:'USD',hist:[],cps:[{id:9,txt:'Keep me',st:'open'}]};S.deals.push(a,c);mergeDeals(a,c);
  return{kept:clOf(a).length,lost:clBlock({stage:'lost',excl:null})}});
ok(m.kept===1&&m.lost==='',tag+'merge keeps conditions; nothing on a lost deal without them');
errs=errs.concat(p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
