// jk: favours — person page block (empty hint, then both sides counted with the deals they brought me and the
// introductions I made for them), note a favour (direction and kind chips, text required, date) + Undo, "Returned" + Undo,
// remove + Undo; ⌘K "Favours" (to return, you helped them more); Today "Return the favour" (3 to 90 days old, not
// returned, not for do-not-contact people); merge keeps favours; broken entries ignored; injection, axe, overflow, 0 JS errors
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;
await p.evaluate(()=>{S.clients.length=0;S.deals.length=0;const td=todayISO(),X='<img src=x onerror="window.__x=1">';
  const P=(id,f,x={})=>({id,firstname:f,name:'F',company:'Co',ints:[],tasks:[],...x});
  S.clients.push(P('a','Amal'),P('b','Basil',{intros:[{id:1,to:'a',why:'',status:'made',at:td}]}),P('c','Chris',{fav:[{id:9,at:agAdd(td,-10),dir:'in',kind:'info',what:'Tip on Orca '+X},'bad',{id:8,dir:'in',what:'no date'}]}),P('d','Dina',{dnc:{why:'asked',at:td},fav:[{id:7,at:agAdd(td,-10),dir:'in',kind:'intro',what:'Intro'}]}),P('e','Eli',{fav:[{id:6,at:agAdd(td,-1),dir:'in',kind:'reco',what:'Too recent'}]}),P('f','Fadi',{fav:[{id:5,at:agAdd(td,-20),dir:'out',kind:'intro',what:'x'},{id:4,at:agAdd(td,-30),dir:'out',kind:'info',what:'y'}]}));
  S.deals.push({id:'d1',title:'Project Lynx',stage:'dd',contactId:'b',by:'a',hist:[],createdAt:agAdd(td,-40)+'T09:00:00Z'});save();go('today')});
await p.waitForTimeout(300);
ok(await p.evaluate(()=>palMore().some(x=>x[0]==='Favours')),tag+'palette');
const T=await p.evaluate(()=>[...document.querySelectorAll('.fv-td [data-a=fv-back]')].map(b=>b.dataset.id));
ok(T.join()==='c',tag+'Today: only the 10-day-old favour, not do-not-contact, not too recent '+T);
ok(!(await axe(p,'main, .page')).length,tag+'axe Today');
// person page: auto items
await p.evaluate(()=>A.go({dataset:{v:'people',id:'a'}}));await p.waitForTimeout(200);
const P1=await p.evaluate(()=>({sum:$('.fv-s')?.textContent||'',rows:document.querySelectorAll('.fv-p .fv-r').length,del:document.querySelectorAll('.fv-p [data-a=fv-del]').length}));
ok(P1.rows===2&&P1.del===0&&P1.sum.length>5,tag+'auto: deal brought + intro made, read-only '+JSON.stringify(P1));
// note
await p.evaluate(()=>$('.fv-p [data-a=fv-note]').click());await p.waitForTimeout(150);
ok(!(await axe(p,'.sheet')).length,tag+'axe note');ok(await noOverflow(p),tag+'no overflow note');
await p.evaluate(()=>$('[data-a=fv-save]').click());await p.waitForTimeout(100);
ok(await p.evaluate(()=>!!$('.fv-sh')&&!(person('a').fav||[]).length),tag+'text required');
await p.evaluate(()=>{$('.fv-kc [data-k=reco]').click();$('.fv-dc [data-k=out]').click()});
await p.fill('#fv-what','Recommended her to Mubadala');await p.evaluate(()=>$('[data-a=fv-save]').click());await p.waitForTimeout(150);
const N=await p.evaluate(()=>({f:person('a').fav?.[0],rows:document.querySelectorAll('.fv-p .fv-r').length,sheet:!!$('.fv-sh')}));
ok(N.f?.dir==='out'&&N.f?.kind==='reco'&&N.rows===3&&!N.sheet,tag+'favour noted, back on the page '+JSON.stringify(N.f));
await p.evaluate(()=>$('#toast button').click());await p.waitForTimeout(100);
ok(await p.evaluate(()=>!(person('a').fav||[]).length),tag+'Undo note');
// in favour, returned
await p.evaluate(()=>{A['fv-note']({dataset:{id:'a'}})});await p.fill('#fv-what','Shared the Aramco deck');await p.evaluate(()=>$('[data-a=fv-save]').click());await p.waitForTimeout(150);
ok(await p.evaluate(()=>person('a').fav[0].dir==='in'&&!!$('.fv-o')),tag+'in by default, 1 to return');
await p.evaluate(()=>$('.fv-p [data-a=fv-back]').click());await p.waitForTimeout(100);
ok(await p.evaluate(()=>person('a').fav[0].back===todayISO()&&!$('.fv-o')&&!$('.fv-p [data-a=fv-back]')),tag+'returned');
await p.evaluate(()=>$('#toast button').click());await p.waitForTimeout(100);
ok(await p.evaluate(()=>!person('a').fav[0].back),tag+'Undo returned');
ok(!(await axe(p,'main, .page')).length,tag+'axe person page');ok(await noOverflow(p),tag+'no overflow page');
await p.evaluate(()=>$('.fv-p [data-a=fv-del]').click());await p.waitForTimeout(100);
ok(await p.evaluate(()=>!person('a').fav.length),tag+'removed');
await p.evaluate(()=>$('#toast button').click());await p.waitForTimeout(100);
ok(await p.evaluate(()=>person('a').fav.length===1),tag+'Undo remove');
// palette sheet
await p.evaluate(()=>A['fv-open']());await p.waitForTimeout(150);
const L=await p.evaluate(()=>({due:[...document.querySelectorAll('.fv-lsh [data-a=fv-back]')].map(b=>b.dataset.id).join(),owed:[...document.querySelectorAll('.fv-lsh button.fv-r')].map(b=>b.dataset.id).join(),inj:!!$('.fv-lsh img')}));
ok(L.due==='a,e,c,d'&&L.owed==='f'&&!L.inj,tag+'sheet: to return and you helped them more '+JSON.stringify(L));
ok(!(await axe(p,'.sheet')).length,tag+'axe sheet');ok(await noOverflow(p),tag+'no overflow sheet');
await p.evaluate(()=>$('.fv-lsh [data-a=fv-back][data-id=c]').click());await p.waitForTimeout(100);
ok(await p.evaluate(()=>!!$('.fv-lsh')&&!$('.fv-lsh [data-a=fv-back][data-id=c]')),tag+'returned from the sheet, sheet stays');
// merge
ok(await p.evaluate(()=>{closeSheet();mergePeople(person('a'),person('c'));return fvL(person('a')).length===2}),tag+'merge keeps favours');
ok(!(await p.evaluate(()=>window.__x)),tag+'no injection');
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
