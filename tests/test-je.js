// je: away mode — dates, everything falling during the absence (follow-ups in range, already late ones, expected closing,
// birthday, meeting), a follow-up moved before (not in the past, not a weekend) or after the return (next weekday), all at
// once, Undo; a birthday reminder before leaving; out-of-office text (edited text follows in the Bcc e-mail to clients of
// open deals, do-not-contact left out); start / end the absence; Today banner before and during; "While you were away"
// after the return (overdue follow-ups, passed deal dates, job changes, new people), Done hides it; palette; injection,
// axe, overflow, 0 JS errors
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;
await p.evaluate(()=>{S.clients.length=0;S.deals.length=0;delete S.cfg.away;const td=todayISO(),D=n=>agAdd(td,n),X='<img src=x onerror="window.__x=1">';
  const bd=D(8);window.__f=D(5);window.__t=D(12);
  S.clients.push({id:'a',firstname:'Amal',name:'Client',email:'amal@x.com',birthday:'1980-'+bd.slice(5),ints:[{id:'m1',title:'Board meeting',date:D(7)+'T10:00',src:'meeting'}],tasks:[{id:'t1',title:'Send the teaser '+X,due:D(6),done:false},{id:'t2',title:'Call back',due:D(-2),done:false},{id:'t3',title:'Far away',due:D(40),done:false}]},
    {id:'b',firstname:'Bilal',name:'Buyer',email:'bilal@x.com',ints:[],tasks:[{id:'t4',title:'NDA follow-up',due:D(10),done:false}]},
    {id:'c',firstname:'Cem',name:'NoContact',email:'cem@x.com',dnc:{why:'Asked not to be contacted',at:todayISO()},ints:[],tasks:[]});
  S.deals.push({id:'d1',title:'Project Falcon',stage:'nego',value:1e6,cur:'USD',contactId:'a',closeDate:D(9),hist:[]},{id:'d2',title:'Project Orca',stage:'lead',value:1e6,cur:'USD',contactId:'b',hist:[]},{id:'d3',title:'Project Dnc',stage:'lead',value:1,cur:'USD',contactId:'c',hist:[]});
  save();go('today')});
await p.waitForTimeout(300);
ok(await p.evaluate(()=>palMore().some(x=>x[0]==='Away mode')),tag+'palette entry');
await p.evaluate(()=>{A['aw-open']();$('#aw-from').value=__f;$('#aw-to').value=__t;$('#aw-to').dispatchEvent(new Event('change',{bubbles:true}))});await p.waitForTimeout(200);
const I=await p.evaluate(()=>({k:awItems(__f,__t).map(o=>o.k).sort().join(),rows:document.querySelectorAll('.aw-r').length,inj:!!$('.aw-sh img'),keys:$('.aw-k')?.textContent||'',mail:$('#aw-mail')?.getAttribute('href')||''}));
ok(I.k==='bday,close,late,meet,task,task'&&I.rows===6,tag+'items: 2 follow-ups, 1 late, closing, birthday, meeting '+I.k);
ok(!I.inj,tag+'escaped');
ok(I.keys.includes('Amal')&&I.keys.includes('Bilal')&&!I.keys.includes('Cem')&&I.mail.includes('amal%40x.com')&&!I.mail.includes('cem'),tag+'clients of open deals, do-not-contact left out');
ok(!(await axe(p,'.sheet')).length,tag+'axe '+(await axe(p,'.sheet')).join());
ok(await noOverflow(p),tag+'no overflow');
// move before / after
const M=await p.evaluate(()=>{$('.aw-r [data-a=aw-mv][data-t=t1][data-k=after]').click();const a=person('a').tasks.find(x=>x.id==='t1').due;$('#toast button').click();const u=person('a').tasks.find(x=>x.id==='t1').due;
  $('.aw-r [data-a=aw-mv][data-t=t4][data-k=before]').click();const bf=person('b').tasks[0].due,we=d=>[0,6].includes(new Date(d+'T12:00:00Z').getUTCDay());return{a,aOk:a>__t&&!we(a),undo:u===agAdd(todayISO(),6),bf,bOk:bf<__f&&bf>=todayISO()&&!we(bf)}});
ok(M.aOk&&M.undo,tag+'after my return = next weekday, Undo '+JSON.stringify(M));
ok(M.bOk,tag+'before I leave = a weekday, not in the past');
// all at once
const AL=await p.evaluate(()=>{$('[data-a=aw-all]').click();const n=awNext(__t),g=(c,id)=>person(c).tasks.find(x=>x.id===id).due;return{t1:g('a','t1')===n,t2:g('a','t2')===n,t4:g('b','t4')<__f}});
ok(AL.t1&&AL.t2&&AL.t4,tag+'all moved after the return, the late one too, the one already moved before left '+JSON.stringify(AL));
ok(await p.evaluate(()=>person('a').tasks.find(x=>x.id==='t3').due===agAdd(todayISO(),40)),tag+'a follow-up outside the absence is not moved');
await p.evaluate(()=>$('#toast button').click());
ok(await p.evaluate(()=>person('a').tasks.find(x=>x.id==='t2').due===agAdd(todayISO(),-2)),tag+'Undo all');
// birthday reminder
await p.evaluate(()=>$('[data-a=aw-bd]').click());
ok(await p.evaluate(()=>{const x=person('a').tasks.find(y=>y.aw==='bday');return!!x&&x.due<__f&&!!$('.aw-r .chip.green')}),tag+'birthday reminder before leaving');
// message edit follows in the e-mail
await p.fill('#aw-msg','Back soon, call Sara for anything urgent.');
ok(await p.evaluate(()=>decodeURIComponent($('#aw-mail').getAttribute('href')).includes('call Sara')),tag+'edited text in the e-mail');
// start
await p.evaluate(()=>$('[data-a=aw-save]').click());await p.waitForTimeout(250);
const B=await p.evaluate(()=>({cfg:S.cfg.away?.from===__f&&S.cfg.away?.to===__t,ban:$('.aw-t')?.textContent||''}));
ok(B.cfg&&B.ban.length>5,tag+'absence saved, Today banner before leaving '+B.ban);
ok(!(await axe(p,'main, .page')).length,tag+'axe Today');
// during
const DU=await p.evaluate(()=>{S.cfg.away={from:agAdd(todayISO(),-2),to:agAdd(todayISO(),3)};render(true);return{ban:$('.aw-t')?.textContent||'',btn:!!$('.aw-t [data-a=aw-end]')}});
ok(DU.btn&&DU.ban.length>5,tag+'banner during the absence with I am back');
// after the return
const AF=await p.evaluate(()=>{const td=todayISO(),f=agAdd(td,-9),to=agAdd(td,-2);S.cfg.away={from:f,to};
  person('a').tasks.push({id:'t9',title:'Overdue one',due:agAdd(td,-5),done:false});S.deals[0].closeDate=agAdd(td,-4);
  localStorage.setItem('mnemo_moves',JSON.stringify([{id:'b',from:'Old',to:'New Co',pos:'CFO',kind:'co',at:agAdd(td,-6)}]));
  S.clients.push({id:'n',firstname:'Nina',name:'New',company:'Start Co',createdAt:agAdd(td,-3)+'T09:00:00.000Z',ints:[],tasks:[]});render(true);
  return{h:!!$('.aw-w'),rows:[...document.querySelectorAll('.aw-w b')].map(x=>x.textContent)}});
ok(AF.h&&AF.rows.some(r=>r.includes('Overdue one'))&&AF.rows.includes('Project Falcon')&&AF.rows.some(r=>r.includes('Bilal'))&&AF.rows.some(r=>r.includes('Nina')),tag+'While you were away '+AF.rows.join(' | '));
ok(await noOverflow(p),tag+'no overflow Today');
await p.evaluate(()=>$('[data-a=aw-done]').click());await p.waitForTimeout(150);
ok(await p.evaluate(()=>!$('.aw-w')&&S.cfg.away.done===true),tag+'Done hides it');
// end now
const EN=await p.evaluate(()=>{S.cfg.away={from:agAdd(todayISO(),-1),to:agAdd(todayISO(),2)};render(true);$('.aw-t [data-a=aw-end]').click();const gone=!S.cfg.away;$('#toast button').click();return{gone,back:!!S.cfg.away}});
ok(EN.gone&&EN.back,tag+'end the absence, Undo');
ok(await p.evaluate(()=>{S.cfg.away={from:'x',to:2};let ok=true;try{render(true)}catch(e){ok=false}delete S.cfg.away;return ok&&!$('.aw-t')}),tag+'broken settings ignored');
ok(!(await p.evaluate(()=>window.__x)),tag+'no injection');
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
