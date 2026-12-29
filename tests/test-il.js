// il: light data room — button on the tracker, add / edit / delete (Undo) a document, send: NDA-required document
// blocked for a party without NDA, do-not-contact unticked, party at "NDA signed" moved to "Data room", already-current
// parties unticked; states (sent, opened, not opened after 3 days, older version after a new version), by-party view,
// chase message copied (refused for do-not-contact), agenda and week-ahead follow-up, sanitizer and merge, injection,
// axe, overflow, 0 JS errors
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;
await p.evaluate(()=>{S.clients.length=0;S.deals.length=0;for(const k of Object.keys(S.cos||{}))if(k.startsWith('~t:'))delete S.cos[k];const X='<img src=x onerror="window.__x=1">';
  S.clients.push({id:'k',firstname:'Kim',name:'Client',ints:[],tasks:[]},{id:'n',firstname:'Nora',name:'Nda'+X,ints:[],tasks:[]},{id:'c',firstname:'Carl',name:'Contacted',ints:[],tasks:[]},{id:'x',firstname:'Xena',name:'Blocked',ints:[],tasks:[],dnc:{why:'asked'}},{id:'o',firstname:'Omar',name:'Offer',ints:[],tasks:[]});
  S.deals.push({id:'D1',title:'Project Sun',mandate:'sell',stage:'proposal',value:1e6,cur:'USD',contactId:'k',hist:[],raise:{target:1e6},ivs:[{id:'n',st:'nda',hist:[]},{id:'c',st:'contacted',hist:[]},{id:'x',st:'nda',hist:[]},{id:'o',st:'offer',hist:[]}]});save();render(true)});
await p.evaluate(()=>A['deal-edit']({dataset:{id:'D1'}}));await p.waitForTimeout(300);
ok(await p.evaluate(()=>!!$('.sheet [data-a=vd-open]')),tag+'Data room button on the tracker');
await p.evaluate(()=>$('.sheet [data-a=vd-open]').click());await p.waitForTimeout(200);
ok(await p.evaluate(()=>!!$('.vd-sh')&&!!$('.vd-sh .hint')),tag+'empty data room');
let ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe empty '+ax.join());
// add
ok(await p.evaluate(()=>{A['vd-edit']({dataset:{id:'D1',doc:''}});$('#vd-n').value='';A['vd-save']({dataset:{id:'D1',doc:''}});return!!$('.vd-e-sh')}),tag+'name required');
await p.evaluate(()=>{$('#vd-n').value='IM <b>v</b>';$('#vd-v').value='1';A['vd-save']({dataset:{id:'D1',doc:''}});A['vd-edit']({dataset:{id:'D1',doc:''}});$('#vd-n').value='Teaser';$('#vd-nda').checked=false;A['vd-save']({dataset:{id:'D1',doc:''}})});
const docs=await p.evaluate(()=>vdOf(S.deals[0]).map(x=>[x.name,x.ver,x.nda]));
ok(docs.length===2&&docs[0][2]===true&&docs[1][2]===false,tag+'two documents, NDA flag '+JSON.stringify(docs));
// send IM (NDA required)
const im=await p.evaluate(()=>vdOf(S.deals[0])[0].id);
await p.evaluate(id=>A['vd-send']({dataset:{id:'D1',doc:id}}),im);await p.waitForTimeout(150);
const B=await p.evaluate(()=>{const g=id=>document.querySelector('[data-vdp="'+id+'"]');return{n:[g('n').checked,g('n').disabled],c:[g('c').checked,g('c').disabled],x:[g('x').checked,g('x').disabled],o:[g('o').checked,g('o').disabled]}});
ok(B.n[0]&&!B.n[1]&&!B.c[0]&&B.c[1]&&!B.x[0]&&!B.x[1]&&B.o[0],tag+'send list: NDA blocks Carl, Xena unticked '+JSON.stringify(B));
ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe send '+ax.join());
await p.evaluate(id=>{document.querySelector('[data-vdp="c"]').disabled=false;document.querySelector('[data-vdp="c"]').checked=true;A['vd-sent']({dataset:{id:'D1',doc:id}})},im);
const S1=await p.evaluate(id=>{const d=S.deals[0],doc=vdDoc(d,id);return{to:Object.keys(doc.to).sort(),n:ivsOf(d).find(x=>x.id==='n').st,o:ivsOf(d).find(x=>x.id==='o').st}},im);
ok(S1.to.join()==='n,o'&&S1.n==='dataroom'&&S1.o==='offer',tag+'sent to Nora and Omar only (forced Carl refused), Nora moved to Data room '+JSON.stringify(S1));
ok(await p.evaluate(id=>{A['vd-send']({dataset:{id:'D1',doc:id}});return!document.querySelector('[data-vdp="n"]').checked},im),tag+'already-current party unticked');
// states
const ST=await p.evaluate(id=>{const d=S.deals[0],doc=vdDoc(d,id);doc.to.n.at=agAdd(todayISO(),-4);save();A['vd-open']({dataset:{id:'D1'}});return{n:vdSt(doc,doc.to.n),o:vdSt(doc,doc.to.o),chase:!!$('.vd-sh [data-a=vd-chase]'),btn:vdChase(d).length}},im);
ok(ST.n==='chase'&&ST.o==='sent'&&ST.chase&&ST.btn===1,tag+'not opened after 4 days → chase');
const M=await p.evaluate(async()=>{let got='';const w=navigator.clipboard.writeText;navigator.clipboard.writeText=async x=>{got=x};$('.vd-sh [data-a=vd-chase]').click();await new Promise(r=>setTimeout(r,50));navigator.clipboard.writeText=w;return got});
ok(M.includes('Nora')&&M.includes('IM <b>v</b>'),tag+'chase message copied');
const AG=await p.evaluate(()=>{const td=todayISO(),l=agItems(td,agAdd(td,6)).filter(o=>o.k==='vd');return{n:l.length,late:l[0]?.late,yw:ywData().n.fol}});
ok(AG.n===1&&AG.late===true&&AG.yw>=1,tag+'agenda and week-ahead follow-up');
await p.evaluate(()=>{$('.vd-sh [data-a=vd-seen]').click()});
ok(await p.evaluate(id=>{const doc=vdDoc(S.deals[0],id);return vdSt(doc,doc.to.n)==='seen'&&vdChase(S.deals[0]).length===0},im),tag+'marked opened, no more chase');
// new version
await p.evaluate(id=>{A['vd-edit']({dataset:{id:'D1',doc:id}});$('#vd-v').value='2';A['vd-save']({dataset:{id:'D1',doc:id}})},im);
ok(await p.evaluate(id=>{const doc=vdDoc(S.deals[0],id);return vdSt(doc,doc.to.n)==='old'&&vdSt(doc,doc.to.o)==='old'&&!!document.querySelector('.vd-sh .chip.orange')},im),tag+'new version flags older holders');
ok(await p.evaluate(id=>{A['vd-send']({dataset:{id:'D1',doc:id}});return document.querySelector('[data-vdp="n"]').checked},im),tag+'older holders ticked for the new version');
// by party
await p.evaluate(()=>{A['vd-open']({dataset:{id:'D1'}});A['vd-mode']({dataset:{id:'D1',k:'party'}})});
const P=await p.evaluate(()=>({n:document.querySelectorAll('.vd-sh .vd-d').length,miss:!!$('.vd-sh .vd-miss'),nda:$('.vd-sh').textContent.includes(t('NDA not signed'))}));
ok(P.n===4&&P.miss&&P.nda,tag+'by party: 4 parties, missing docs, NDA not signed');
ok(await p.evaluate(()=>!window.__x&&!document.querySelector('img[src=x]')),tag+'no injection');
ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe by party '+ax.join());ok(await noOverflow(p),tag+'no overflow by party');
await p.evaluate(()=>A['vd-mode']({dataset:{id:'D1',k:'doc'}}));
ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe by document '+ax.join());ok(await noOverflow(p),tag+'no overflow by document');
// dnc chase refused
ok(await p.evaluate(async()=>{const d=S.deals[0],doc=vdOf(d)[1];doc.to.x={at:agAdd(todayISO(),-5),ver:1,seen:''};let got='';const w=navigator.clipboard.writeText;navigator.clipboard.writeText=async x=>{got=x};A['vd-chase']({dataset:{id:'D1',doc:doc.id,p:'x'}});await new Promise(r=>setTimeout(r,50));navigator.clipboard.writeText=w;return got===''}),tag+'chase refused for do-not-contact');
// delete + undo
ok(await p.evaluate(()=>{const d=S.deals[0],id=vdOf(d)[1].id;A['vd-del']({dataset:{id:'D1',doc:id}});const a=vdOf(d).length;$('#toast button')?.click();return a===1&&vdOf(d).length===2&&vdOf(d)[1].id===id}),tag+'delete and undo');
ok(await p.evaluate(()=>{const a=dealSane({id:'z',title:'x',vd:'bad'});const k={id:'1',title:'a',hist:[]},dr={id:'1',title:'a',hist:[],vd:{docs:[{id:'q',name:'Q',ver:1,to:{}}]}};mergeDeals(k,dr);return!('vd' in a)&&vdOf(k).length===1&&vdOf({vd:{docs:[{id:'z'},null,{name:'no id'}]}}).length===0}),tag+'sanitizer, merge, invalid documents ignored');
await p.evaluate(()=>closeSheet());
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
