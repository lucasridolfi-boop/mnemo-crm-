// fy: buyer feedback — log per party (date, after what, interest, price vs guidance, concerns, note), edit / delete with
// undo, overview (latest per party; a concern counts once per party), from a past meeting, summary for the client
// (plain draft without AI, AI facts, anonymised PDF), sanitizer / merge, XSS, axe, overflow
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
const seed=()=>{const D=n=>agAdd(todayISO(),n);
  S.clients.push({id:'k1',firstname:'Karim',name:'Client',company:'Desert Foods',ints:[]},{id:'b1',firstname:'Bader',name:'Buyer',company:'Gulf Holdings',ints:[]},{id:'b2',firstname:'Sara',name:'Bidder',company:'Atlas Capital',ints:[]},{id:'b3',firstname:'Omar',name:'Cold',company:'Nile',ints:[]});
  S.deals.push({id:'F1',title:'Project Oasis',mandate:'sell',stage:'negotiation',sector:'Food',value:3e7,cur:'USD',contactId:'k1',hist:[],raise:{target:1},ivs:[{id:'b1',st:'dataroom',at:D(-30)},{id:'b2',st:'nda',at:D(-20)},{id:'b3',st:'contacted',at:D(-5)}],
    mms:[{id:'m1',pid:'b2',day:D(-2),t:'10:00'}],
    fb:[{id:'f1',pid:'b1',at:D(-10),src:'dataroom',int:'mid',px:'below',cc:['val','cust'],note:'Gulf Holdings finds the top client too big'},{id:'f2',pid:'b1',at:D(-3),src:'meeting',int:'high',px:'in',cc:['cust']}]});
  save();render(true)};
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;await p.evaluate(seed);
await p.evaluate(()=>A['fn-open']({dataset:{id:'F1'}}));await p.waitForTimeout(400);
ok(await p.evaluate(()=>$('[data-a=fb-open]')?.textContent.includes(t('Buyer feedback')+' · 1')),tag+'tracker button with the number of parties');
await p.click('[data-a=fb-open]');await p.waitForTimeout(300);
const S0=await p.evaluate(()=>({who:fbWho(S.deals.find(d=>d.id==='F1')).map(x=>x.id).join(),sum:$('.fb-sum').textContent,ent:document.querySelectorAll('.fb-e').length}));
const ex=await p.evaluate(()=>({hi:t('Strong interest'),mid:t('Some interest'),cu:t('Customer concentration'),va:t('Valuation'),inl:t('In line with our guidance')}));
ok(S0.who==='b1,b2','who can give feedback: past the first contact '+S0.who);
ok(S0.sum.includes(ex.hi+' · 1')&&!S0.sum.includes(ex.mid)&&S0.sum.includes(ex.inl+' · 1'),tag+'overview uses the latest entry per party');
ok(S0.sum.includes(ex.cu+' · 1')&&S0.sum.includes(ex.va+' · 1'),tag+'a concern counts once per party');ok(S0.ent===2,tag+'both entries listed');
let ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe sheet '+ax.join());ok(await noOverflow(p),tag+'no overflow sheet');
// new entry
await p.click('.fb-sh [data-a=fb-new]');await p.waitForTimeout(200);
ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe form '+ax.join());ok(await noOverflow(p),tag+'no overflow form');
await p.click('.fb-sh [data-a=fb-save]');await p.waitForTimeout(150);
ok(await p.evaluate(()=>S.deals.find(d=>d.id==='F1').fb.length===2&&$('#toast').textContent===t('Add at least one point: interest, price, a concern or a note.')),tag+'empty feedback refused');
await p.selectOption('#fb-p','b2');await p.selectOption('#fb-i','low');await p.selectOption('#fb-x','below');await p.check('#fb-f [name=fb-c][value=val]');await p.check('#fb-f [name=fb-c][value=margin]');await p.fill('#fb-n','Too expensive for now');
await p.click('.fb-sh [data-a=fb-save]');await p.waitForTimeout(250);
const N=await p.evaluate(()=>{const d=S.deals.find(x=>x.id==='F1'),x=d.fb.find(y=>y.pid==='b2');return{x,n:d.fb.length,form:!!$('#fb-f'),btn:null}});
ok(N.n===3&&N.x.int==='low'&&N.x.px==='below'&&N.x.cc.join()==='val,margin'&&N.x.note==='Too expensive for now'&&N.x.src==='meeting'&&N.x.at===await p.evaluate(()=>todayISO())&&!N.form,tag+'feedback saved '+JSON.stringify(N.x));
ok(await p.evaluate(()=>$('.fb-sum').textContent.includes(t('Valuation')+' · 2')),tag+'overview updated');
// edit
await p.evaluate(()=>{const x=S.deals.find(d=>d.id==='F1').fb.find(y=>y.pid==='b2');$(`[data-a=fb-edit][data-f="${x.id}"]`).click()});await p.waitForTimeout(200);
ok(await p.evaluate(()=>$('#fb-p').value==='b2'&&$('#fb-i').value==='low'&&$('#fb-f [value=margin]').checked),tag+'edit form filled');
await p.selectOption('#fb-i','mid');await p.click('.fb-sh [data-a=fb-save]');await p.waitForTimeout(200);
ok(await p.evaluate(()=>{const d=S.deals.find(x=>x.id==='F1');return d.fb.length===3&&d.fb.find(y=>y.pid==='b2').int==='mid'}),tag+'edit keeps one entry');
// delete + undo
await p.evaluate(()=>$('[data-a=fb-del][data-f=f1]').click());await p.waitForTimeout(150);
ok(await p.evaluate(()=>S.deals.find(d=>d.id==='F1').fb.length===2),tag+'deleted');await p.click('#toast button');await p.waitForTimeout(200);
ok(await p.evaluate(()=>S.deals.find(d=>d.id==='F1').fb.length===3&&document.querySelectorAll('.fb-e').length===3),tag+'undo restores');
// plain summary (AI unreachable in tests)
await p.click('.fb-sh [data-a=fb-ai]');await p.waitForTimeout(1500);
const body=await p.evaluate(()=>$('#fbs-body')?.value||'');
const ex2=await p.evaluate(()=>({first:t('{n} parties gave us feedback on {deal}.',{n:2,deal:'Project Oasis'}),most:t('Points that came up most: {x}.',{x:[t('Valuation')+' (2)',t('Margins')+' (1)',t('Customer concentration')+' (1)'].join(S.cfg.lang==='ar'?'، ':', ')})}));
ok(body.startsWith(ex2.first)&&body.includes(ex2.most)&&body.includes('Bader Buyer'),tag+'plain summary drafted '+body.slice(0,120));
ok(!body.includes('..'),tag+'no double full stops');
await p.evaluate(()=>closeSheet());errs.push(...p.errs);await p.ctx.close()}
{const p=await open(b,{width:1280,height:900},'en');await p.evaluate(seed);
// from a past meeting
await p.evaluate(()=>{A['mm-open']({dataset:{id:'F1'}})});await p.waitForTimeout(300);
ok(await p.evaluate(()=>$('.mm-sh [data-a=fb-new]')?.textContent.includes('Log their feedback')),'meeting card: log their feedback');
await p.click('.mm-sh [data-a=fb-new]');await p.waitForTimeout(300);
ok(await p.evaluate(()=>!!$('.fb-sh')&&$('#fb-p').value==='b2'&&$('#fb-d').value===agAdd(todayISO(),-2)&&$('#fb-s').value==='meeting'),'form prefilled from the meeting');
await p.selectOption('#fb-i','high');await p.click('.fb-sh [data-a=fb-save]');await p.waitForTimeout(200);
await p.evaluate(()=>{closeSheet();A['mm-open']({dataset:{id:'F1'}})});await p.waitForTimeout(300);
ok(await p.evaluate(()=>$('.mm-sh [data-a=fb-new]')?.textContent.includes('Feedback logged')),'meeting card shows the feedback is logged');
// AI facts + anonymised PDF
const P=await p.evaluate(()=>{const d=S.deals.find(x=>x.id==='F1');const q1=fbPrompt(d);d.fbs={anon:true,body:'Bader Buyer and Gulf Holdings like it.'};save();return{q1,q2:fbPrompt(d),h:fbHtml(d)}});
ok(/Bader Buyer · Gulf Holdings:/.test(P.q1)&&/interest Some interest; price Below our guidance; concerns Valuation, Customer concentration; they said: Gulf Holdings finds/.test(P.q1),'AI facts per entry');
ok(!/Bader|Gulf Holdings|Sara|Atlas/.test(P.q2)&&/Party A/.test(P.q2)&&/Refer to the parties only by the labels/.test(P.q2),'anonymised AI facts');
ok(!/Bader|Gulf Holdings|Sara|Atlas/.test(P.h)&&/Party A/.test(P.h)&&P.h.includes('By party')&&P.h.includes('Customer concentration'),'anonymised PDF');
// sanitizer + merge
ok(await p.evaluate(()=>{const z=dealSane({id:'Z',title:'z',fb:[{id:'a',pid:'b1',at:'2026-01-01'},{pid:'x'},'bad'],fbs:'x'});const a={id:'A',title:'a',stage:'qualified',hist:[],fb:[{id:'1',pid:'b1',at:'2026-01-01'}]},y={id:'B',title:'b',stage:'qualified',hist:[],fb:[{id:'1',pid:'b1',at:'2026-01-01'},{id:'2',pid:'b2',at:'2026-01-02'}],fbs:{body:'x'}};S.deals.push(a,y);mergeDeals(a,y);return z.fb.length===1&&!('fbs' in z)&&a.fb.length===2&&a.fbs.body==='x'}),'sanitizer and merge');
// XSS
await p.evaluate(()=>{const x='<img src=x onerror="window.__x=1">';const d=S.deals.find(y=>y.id==='F1');d.fb.push({id:'xx',pid:'b1',at:todayISO(),note:x,cc:[x,'val'],int:x,src:x});d.fbs={body:x};d.title='T'+x;save();A['fb-open']({dataset:{id:'F1'}});const f=document.createElement('iframe');f.srcdoc=fbHtml(d);document.body.appendChild(f)});await p.waitForTimeout(600);
ok(await p.evaluate(()=>!window.__x&&!document.querySelector('iframe').contentWindow.__x),'no HTML injection');
errs.push(...p.errs);await p.ctx.close()}
{const p=await open(b,{width:390,height:844},'ar');await p.emulateMedia({colorScheme:'dark'});await p.evaluate(seed);await p.evaluate(()=>A['fb-open']({dataset:{id:'F1'}}));await p.waitForTimeout(300);
let ax=await axe(p,'.sheet');ok(!ax.length,'dark AR axe '+ax.join());ok(await noOverflow(p),'dark AR no overflow');
await p.click('.fb-sh [data-a=fb-new]');await p.waitForTimeout(200);ax=await axe(p,'.sheet');ok(!ax.length,'dark AR axe form '+ax.join());
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
