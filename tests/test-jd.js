// jd: gifts — per person (history, Note a gift with occasion chips, amount with Arabic digits, date), warnings when the same
// thing was already given or the yearly compliance limit is passed; Undo; remove; "Gifts to prepare" for the next occasions
// (people who got one last time first, with what they got, then close relations who celebrate it), Given chip, back to the
// list; the limit is set there; Today card from 21 to 2 days before; link from Holiday wishes; palette; merging duplicates
// keeps both histories; injection, axe, overflow, 0 JS errors. Holidays are fixed in the test (Eid al-Fitr in 10 days).
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;
await p.evaluate(()=>{S.clients.length=0;S.deals.length=0;delete S.cfg.gfCap;S.cfg.cur='AED';const td=todayISO(),X='<img src=x onerror="window.__x=1">';
  const fitr=agAdd(td,10),ny=agAdd(td,40);HOLC={f:td,l:[{k:'fitr',date:fitr,...HOL.fitr,key:'fitr-'+fitr.slice(0,4),days:10},{k:'newyear',date:ny,...HOL.newyear,key:'newyear-'+ny.slice(0,4),days:40}]};
  const P=(id,f,l,city,x={})=>({id,firstname:f,name:l,city,company:'Co',ints:[],tasks:[],...x});
  S.clients.push(P('g1','Ghada','Giver','Dubai',{gifts:[{id:'x1',at:agAdd(fitr,-380),occ:'fitr',what:'Dates box '+X,amt:450}]}),P('g2','Hadi','Hamper','Riyadh',{gifts:[{id:'x2',at:agAdd(fitr,-375),occ:'fitr',what:'Oud',amt:900},{id:'bad',at:'nope',what:''}]}),
    P('g3','Ines','New','Dubai',{cadence:14,ints:Array.from({length:12},(_,i)=>({id:'in'+i,title:'Call',date:agAdd(td,-i*5)+'T09:00',src:'call'}))}),P('g4','Jon','London','London'));
  save();go('today')});
await p.waitForTimeout(400);
const T=await p.evaluate(()=>({card:$('.gf-t')?.textContent||'',inj:!!document.querySelector('.gf-t img')}));
ok(T.card.includes('2')&&/Eid|Aïd|عيد/.test(T.card),tag+'Today: 2 people got a gift last time '+T.card);
ok(!(await axe(p,'main, .page')).length,tag+'axe Today');
// list
await p.evaluate(()=>$('.gf-t [data-a=gf-open]').click());await p.waitForTimeout(250);
const L=await p.evaluate(()=>{const r=[...document.querySelectorAll('.gf-pr')];return{names:r.map(x=>x.querySelector('b').textContent),first:r[0]?.textContent||'',inj:!!$('.gf-l img'),occ:$('.gf-lsh .chip.accent')?.dataset.k}});
ok(L.occ==='fitr'&&L.names.slice(0,2).sort().join()==='Ghada Giver,Hadi Hamper'&&L.names.includes('Ines New')&&!L.names.includes('Jon London'),tag+'last time first, then close relations who celebrate it '+L.names);
ok(await p.evaluate(()=>[...document.querySelectorAll('.gf-pr')].find(r=>r.textContent.includes('Hadi')).textContent.includes('Oud')),tag+'what they got last time');
ok(!L.inj,tag+'escaped');
ok(!(await axe(p,'.sheet')).length,tag+'axe list '+(await axe(p,'.sheet')).join());
ok(await noOverflow(p),tag+'no overflow list');
// limit
await p.fill('.gf-lsh [data-c=gf-cap]','١٠٠٠');await p.press('.gf-lsh [data-c=gf-cap]','Tab');await p.waitForTimeout(200);
ok(await p.evaluate(()=>S.cfg.gfCap===1000&&!!$('.gf-lsh')),tag+'limit set (Arabic digits)');
// note a gift for Ghada from the list
await p.evaluate(()=>[...document.querySelectorAll('.gf-pr')].find(r=>r.textContent.includes('Ghada')).querySelector('[data-a=gf-note]').click());await p.waitForTimeout(200);
ok(await p.evaluate(()=>$('.gf-o .chip.on')?.dataset.k==='fitr'),tag+'occasion preset');
ok(!(await axe(p,'.sheet')).length,tag+'axe note sheet '+(await axe(p,'.sheet')).join());
ok(await noOverflow(p),tag+'no overflow note sheet');
await p.fill('#gf-what','dates box');await p.fill('#gf-amt','700');await p.waitForTimeout(100);
const W=await p.evaluate(()=>[...document.querySelectorAll('#gf-w .tm-warn')].map(x=>x.textContent));
ok(W.length===1&&W[0].includes('Dates box'),tag+'same gift already given '+W);
await p.fill('#gf-what','Silk scarf');await p.fill('#gf-amt','1 200');await p.waitForTimeout(100);
const W2=await p.evaluate(()=>[...document.querySelectorAll('#gf-w .tm-warn')].map(x=>x.textContent));
ok(W2.length===1&&/1[,.\s ]?000|١٬?٠٠٠/.test(W2[0]),tag+'above the yearly limit '+W2);
await p.evaluate(()=>$('[data-a=gf-save]').click());await p.waitForTimeout(250);
const S1=await p.evaluate(()=>{const g=gfL(person('g1'))[0];return{what:g.what,amt:g.amt,occ:g.occ,list:!!$('.gf-lsh'),given:[...document.querySelectorAll('.gf-pr')].find(r=>r.textContent.includes('Ghada'))?.querySelector('.chip')?.textContent||''}});
ok(S1.what==='Silk scarf'&&S1.amt===1200&&S1.occ==='fitr'&&S1.list&&S1.given.length>0,tag+'saved, back to the list, Given '+JSON.stringify(S1));
await p.evaluate(()=>$('#toast button').click());await p.waitForTimeout(150);
ok(await p.evaluate(()=>gfL(person('g1')).length===1&&!!$('.gf-lsh')),tag+'Undo');
// Today card updates: Ghada still to do after undo; give Hadi one
ok(await p.evaluate(()=>{person('g2').gifts.push({id:'n',at:todayISO(),occ:'fitr',what:'Perfume',amt:300});return gfTodayH()?.n===1}),tag+'Today count goes down once given');
// person page
await p.evaluate(()=>{closeSheet();A.go({dataset:{v:'people',id:'g2'}})});await p.waitForTimeout(400);
const P2=await p.evaluate(()=>({sec:!!$('.gf-p'),rows:[...document.querySelectorAll('.gf-p .gf-r b')].map(x=>x.textContent),y:$('.gf-p .gf-y')?.textContent||''}));
ok(P2.sec&&P2.rows.join()==='Perfume,Oud'&&P2.y.length>0,tag+'person page: history newest first, invalid entry skipped, year total '+JSON.stringify(P2));
ok(await noOverflow(p),tag+'no overflow person page');
await p.evaluate(()=>$('.gf-p [data-a=gf-del]').click());await p.waitForTimeout(150);
ok(await p.evaluate(()=>gfL(person('g2')).length===1),tag+'gift removed');
await p.evaluate(()=>$('#toast button').click());await p.waitForTimeout(150);
ok(await p.evaluate(()=>gfL(person('g2')).length===2),tag+'remove undone');
await p.evaluate(()=>$('.gf-p [data-a=gf-note]').click());await p.waitForTimeout(150);
await p.evaluate(()=>$('[data-a=gf-save]').click());await p.waitForTimeout(100);
ok(await p.evaluate(()=>!!$('.gf-sh')&&gfL(person('g2')).length===2),tag+'empty gift refused');
await p.fill('#gf-what','Book');await p.evaluate(()=>{$('.gf-o [data-k=bday]').click();$('[data-a=gf-save]').click()});await p.waitForTimeout(250);
ok(await p.evaluate(()=>!$('.sheet')&&gfL(person('g2')).some(x=>x.what==='Book'&&x.occ==='bday')&&!!$('.gf-p')),tag+'from the person page: back to it');
// holiday wishes link and palette
ok(await p.evaluate(()=>{A.greet({dataset:{k:'fitr'}});const l=!!$('.sheet [data-a=gf-open][data-k=fitr]');closeSheet();return l&&palMore().some(x=>x[1]==='gift')}),tag+'link from Holiday wishes, palette');
// merge keeps both
ok(await p.evaluate(()=>{S.clients.push({id:'g1b',firstname:'Ghada',name:'Giver',gifts:[{id:'m',at:todayISO(),occ:'other',what:'Pen',amt:50}],ints:[],tasks:[]});mergePeople(person('g1'),person('g1b'));return gfL(person('g1')).length===2}),tag+'merge keeps both histories');
ok(!(await p.evaluate(()=>window.__x)),tag+'no injection');
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
