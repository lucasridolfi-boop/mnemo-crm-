// ja: watching target companies — network signals (someone joined / left, new person added to Mnemo, last 30 days),
// Today shows targets due for a check and those with network news since the last check (14 days), passed ones left out;
// "Note a point" (what was seen + next check 2 weeks / 1 / 3 / 6 months) keeps a dated history shown on the target list,
// the company page and the edit form, in the CSV; back to where it was opened; Undo; "Checked" records the check and clears
// the news; editing keeps the history; job changes at a target tagged; 30 points kept; injection, axe, overflow, 0 errors
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;
await p.evaluate(()=>{S.clients.length=0;S.deals.length=0;const td=todayISO(),D=n=>agAdd(td,n),X='<img src=x onerror="window.__x=1">';
  for(const k of Object.keys(S.cos))if(k.startsWith('~t:'))delete S.cos[k];
  S.clients.push({id:'p1',firstname:'Nora',name:'New',company:'Gulf Ports LLC',createdAt:D(-3)+'T09:00:00.000Z',ints:[],tasks:[]},{id:'p2',firstname:'Omar',name:'Mover',company:'Old Co',createdAt:D(-400)+'T09:00:00.000Z',ints:[],tasks:[]},
    {id:'p3',firstname:'Pia',name:'Passed',company:'Pass Co',createdAt:D(-2)+'T09:00:00.000Z',ints:[],tasks:[]},{id:'p4',firstname:'Sam',name:'Seen',company:'Seen Co',createdAt:D(-5)+'T09:00:00.000Z',ints:[],tasks:[]});
  localStorage.setItem('mnemo_moves',JSON.stringify([{id:'p2',from:'Old Co',to:'Gulf Ports',pos:'CFO',kind:'co',at:D(-5)}]));
  tgPut(tgKey('Gulf Ports'),'Gulf Ports',{why:'Port consolidation '+X,trig:'new CFO',next:D(40),st:'watch',chk:D(-20)});
  tgPut(tgKey('Desert Rose'),'Desert Rose',{why:'Hotels roll-up',next:D(-1),st:'watch'});
  tgPut(tgKey('Pass Co'),'Pass Co',{why:'x',next:D(-1),st:'pass'});
  tgPut(tgKey('Seen Co'),'Seen Co',{why:'y',next:D(30),st:'watch',chk:td});
  save();go('today')});
await p.waitForTimeout(500);
const G=await p.evaluate(()=>({s:tgSig(tgOf('Gulf Ports')).map(o=>o.k).sort().join(),fr:tgFresh(tgOf('Gulf Ports')).length,seen:tgFresh(tgOf('Seen Co')).length,l:tgTodayL().map(o=>o.x.name)}));
ok(G.s==='in,new'&&G.fr===2,tag+'signals: joined + new person '+JSON.stringify(G));
ok(G.seen===0,tag+'news older than the last check not repeated');
ok(G.l.join()==='Gulf Ports,Desert Rose',tag+'Today: news first, then due; passed left out '+G.l);
const T=await p.evaluate(()=>{const r=[...document.querySelectorAll('.tg-t')];return{n:r.length,t:r.map(x=>x.textContent),inj:!!document.querySelector('.tg-t img')}});
ok(T.n===2&&T.t[0].includes('Omar')&&T.t[1].includes('Hotels roll-up')&&!T.inj,tag+'Today section rows '+T.t.join(' | ').slice(0,200));
ok(await p.evaluate(()=>[...document.querySelectorAll('.hov b')].some(b=>b.textContent.includes('Omar')&&b.querySelector('.chip'))),tag+'job change at a target tagged');
ok(!(await axe(p,'main, .page')).length,tag+'axe Today '+(await axe(p,'main, .page')).join());
ok(await noOverflow(p),tag+'no overflow Today');
// note a point from Today
await p.evaluate(()=>document.querySelector('.tg-t [data-a=tg-note][data-k="~t:desert rose"]').click());await p.waitForTimeout(200);
ok(await p.evaluate(()=>!!$('.tg-nsh')&&$('.tg-nd .chip.on')?.dataset.d==='30'),tag+'note sheet, 1 month by default');
ok(!(await axe(p,'.sheet')).length,tag+'axe note sheet '+(await axe(p,'.sheet')).join());
await p.fill('#tg-pt','Results out: revenue up 20% <img src=x onerror="window.__x=1">');await p.evaluate(()=>$('.tg-nd [data-d="91"]').click());
ok(await p.evaluate(()=>$('.tg-nd .chip.on').dataset.d==='91'&&$('.tg-nd [data-d="91"]').getAttribute('aria-pressed')==='true'),tag+'3 months chosen');
await p.evaluate(()=>$('[data-a=tg-nsave]').click());await p.waitForTimeout(250);
const N=await p.evaluate(()=>{const x=tgOf('Desert Rose');return{log:x.log?.length,txt:x.log?.[0]?.txt,next:x.next===agAdd(todayISO(),91),chk:x.chk===todayISO(),sheet:!!$('.sheet'),today:tgTodayL().map(o=>o.x.name)}});
ok(N.log===1&&N.txt.startsWith('Results out')&&N.next&&N.chk&&!N.sheet,tag+'point saved, next in 3 months, back to Today '+JSON.stringify(N));
ok(N.today.join()==='Gulf Ports',tag+'reviewed target leaves Today');
// undo
await p.evaluate(()=>$('#toast button').click());await p.waitForTimeout(150);
ok(await p.evaluate(()=>!tgOf('Desert Rose').log&&tgOf('Desert Rose').next===agAdd(todayISO(),-1)),tag+'Undo');
// from the list: back to the list, last point on the row
await p.evaluate(()=>A['tg-open']());await p.waitForTimeout(150);
await p.evaluate(()=>$('.tg-sh [data-a=tg-note][data-k="~t:desert rose"]').click());await p.waitForTimeout(150);
await p.fill('#tg-pt','Met the CFO at a conference');await p.evaluate(()=>$('[data-a=tg-nsave]').click());await p.waitForTimeout(200);
const L=await p.evaluate(()=>({list:!!$('.tg-sh .tg-l'),last:[...document.querySelectorAll('.tg-r')].find(r=>r.textContent.includes('Desert Rose'))?.querySelector('.tg-last')?.textContent||''}));
ok(L.list&&L.last.includes('Met the CFO'),tag+'back to the list, last point shown '+L.last);
ok(await noOverflow(p),tag+'no overflow list');
// edit keeps the history; edit form lists it
await p.evaluate(()=>$('.tg-sh [data-a=tg-edit][data-k="~t:desert rose"]').click());await p.waitForTimeout(150);
ok(await p.evaluate(()=>$('.tg-sh .tg-log')?.textContent.includes('Met the CFO')),tag+'edit form lists the points');
await p.fill('#tg-why','Hotels roll-up, GCC');await p.evaluate(()=>$('[data-a=tg-save]').click());await p.waitForTimeout(150);
ok(await p.evaluate(()=>{const x=tgOf('Desert Rose');return x.why==='Hotels roll-up, GCC'&&x.log?.length===1&&x.chk===todayISO()}),tag+'editing keeps the history and last check');
// company page
await p.evaluate(()=>{closeSheet();A.company({dataset:{k:'Gulf Ports LLC'}})});await p.waitForTimeout(200);
ok(await p.evaluate(()=>!!$('.tg-co [data-a=tg-note]')),tag+'company page: note a point');
await p.evaluate(()=>$('.tg-co [data-a=tg-note]').click());await p.waitForTimeout(150);
ok(await p.evaluate(()=>$('.tg-nsh').textContent.includes('Omar')),tag+'note sheet shows the network news');
await p.fill('#tg-pt','Omar is the new CFO: ask for a coffee');await p.evaluate(()=>$('[data-a=tg-nsave]').click());await p.waitForTimeout(250);
ok(await p.evaluate(()=>{const l=$('.sheet .tg-log');return!!l&&l.textContent.includes('Omar is the new CFO')&&!!$('.tg-co')}),tag+'back to the company page with the history');
ok(await p.evaluate(()=>!tgTodayL().some(o=>o.x.name==='Gulf Ports')),tag+'news cleared by the check');
// Checked records the check
await p.evaluate(()=>{const x=tgOf('Gulf Ports');tgPut(x.k,x.name,{...x,chk:agAdd(todayISO(),-20)});const k=x.k;A['tg-chk']({dataset:{k}})});
ok(await p.evaluate(()=>tgOf('Gulf Ports').chk===todayISO()&&tgOf('Gulf Ports').log.length===1),tag+'Checked records the check, keeps the points');
// CSV
const C=await p.evaluate(()=>{let out='';const d=download;download=(n,c)=>{out=c};A['tg-csv']();download=d;return out});
ok(C.includes('Met the CFO')&&C.includes(await p.evaluate(()=>t('Last point'))),tag+'CSV: last point column');
// 30 kept
ok(await p.evaluate(()=>{const x=tgOf('Desert Rose');tgPut(x.k,x.name,{...x,log:Array.from({length:30},(_,i)=>({at:'2026-01-01T00:00:00.000Z',txt:'p'+i}))});TG.nk=x.k;A['tg-note']({dataset:{k:x.k,b:''}});$('#tg-pt').value='newest';A['tg-nsave']();const l=tgOf('Desert Rose').log;return l.length===30&&l[29].txt==='newest'&&l[0].txt==='p1'}),tag+'30 points kept');
ok(!(await p.evaluate(()=>window.__x)),tag+'no injection');
await p.evaluate(()=>closeSheet());
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
