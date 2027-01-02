// jg: data room index and collection (enriches fb, d.docs) — IT and IP category with its standard list; sector list
// (healthcare) added in one tap, only what is missing, Undo; numbered index 1.1, 1.2… by category in the PDF (status per
// document, escaped) and the CSV (BOM, formula injection neutralised); "Chase what is missing": grouped by who, late first,
// with due dates, edited text follows in WhatsApp and the e-mail; axe, overflow, 0 JS errors
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;
await p.evaluate(()=>{S.clients.length=0;S.deals.length=0;const td=todayISO(),X='<img src=x onerror="window.__x=1">';
  S.clients.push({id:'k',firstname:'Karim',name:'Client',email:'karim@x.com',phone:'+971 50 123 4567 ext. 9',ints:[],tasks:[]});
  S.deals.push({id:'D',title:'Project Lynx',sector:'Healthcare',stage:'dd',value:1e7,cur:'USD',contactId:'k',hist:[],
    docs:[{id:1,cat:'fin',txt:'Audited accounts '+X,who:'CFO',due:agAdd(td,-3),st:'req'},{id:2,cat:'fin',txt:'Budget',who:'CFO',due:agAdd(td,10),st:'req'},{id:3,cat:'legal',txt:'=HYPERLINK("x")',who:'',st:'recv'},{id:4,cat:'legal',txt:'Articles of association',who:'Lawyer',st:'req'},{id:5,cat:'tax',txt:'VAT certificate',st:'dr'}]});
  save();A['dc-open']({dataset:{id:'D'}})});
await p.waitForTimeout(250);
const C=await p.evaluate(()=>({sec:$('.dc-sh [data-a=dc-sec]')?.textContent||'',it:!!$('.dc-sh [data-a=dc-tpl][data-k=it]'),btn:['dc-pdf','dc-csv','dc-chase'].map(a=>!!$('.dc-sh [data-a='+a+']'))}));
ok(/Health|Santé|الرعاية/.test(C.sec)&&C.it&&C.btn.every(Boolean),tag+'sector list, IT standard list, index and chase buttons '+JSON.stringify(C));
ok(!(await axe(p,'.sheet')).length,tag+'axe '+(await axe(p,'.sheet')).join());
ok(await noOverflow(p),tag+'no overflow');
// sector list
await p.evaluate(()=>{S.deals[0].docs.push({id:9,cat:'legal',txt:t('Title deeds'),st:'req'},{id:10,cat:'legal',txt:t('Malpractice insurance'),st:'req'});$('[data-a=dc-sec]').click()});await p.waitForTimeout(150);
const Sx=await p.evaluate(()=>({n:dcOf(S.deals[0]).length,mal:dcOf(S.deals[0]).filter(x=>x.txt===t('Malpractice insurance')).length,chip:!!$('.dc-sh [data-a=dc-sec]')}));
ok(Sx.n===10&&Sx.mal===1&&!Sx.chip,tag+'3 missing sector documents added, no duplicate, chip gone '+JSON.stringify(Sx));
await p.evaluate(()=>$('#toast button').click());await p.waitForTimeout(100);
ok(await p.evaluate(()=>dcOf(S.deals[0]).length===7&&!!$('.dc-sh [data-a=dc-sec]')),tag+'Undo');
// IT standard list
await p.evaluate(()=>$('[data-a=dc-tpl][data-k=it]').click());await p.waitForTimeout(100);
ok(await p.evaluate(()=>dcOf(S.deals[0]).filter(x=>x.cat==='it').length===3&&[...document.querySelectorAll('.dc-sh h5')].some(h=>/IT|Informatique|تقنية/.test(h.textContent))),tag+'IT and IP category');
// index
const I=await p.evaluate(()=>dcIdx(S.deals[0]).map(o=>o.no+' '+o.x.txt.slice(0,8)));
ok(I[0].startsWith('1.1 =HYPERL')&&I.some(x=>x.startsWith('2.1 Audited'))&&I.some(x=>x.startsWith('2.2 Budget'))&&I.some(x=>x.startsWith('3.1 VAT')),tag+'numbered by category '+I.join(' | '));
const P=await p.evaluate(()=>{let h='';const pr=printHtml;printHtml=x=>{h=x};$('[data-a=dc-pdf]').click();printHtml=pr;return h});
ok(P.includes('<td>2.1</td>')&&!P.includes('<img src=x')&&P.includes(await p.evaluate(()=>t('In the data room'))),tag+'PDF: numbers, status, escaped');
const V=await p.evaluate(()=>{let o={};const d0=download;download=(n,c,ty)=>{o={n,c,ty}};$('[data-a=dc-csv]').click();download=d0;return o});
ok(V.c.charCodeAt(0)===0xfeff&&V.c.includes(`"'=HYPERLINK(""x"")"`)&&V.c.includes('"2.1"')&&V.n.endsWith('.csv'),tag+'CSV: BOM, numbers, formula neutralised');
// chase
await p.evaluate(()=>$('[data-a=dc-chase]').click());await p.waitForTimeout(200);
const H=await p.evaluate(()=>{const v=$('#dc-ct').value;return{v,cfo:v.indexOf('CFO'),law:v.indexOf('Lawyer'),aud:v.indexOf('Audited'),bud:v.indexOf('Budget'),rcv:v.includes('HYPERLINK'),wa:$('.dc-csh [data-a=dc-cwa]')?.href||'',ml:$('.dc-csh [data-a=dc-cmail]')?.href||''}});
ok(H.v.includes('Karim')&&H.cfo>=0&&H.law>=0&&H.aud<H.bud&&!H.rcv,tag+'grouped by who, late first, received left out');
ok(H.wa.startsWith('https://wa.me/971501234567?text=')&&H.ml.startsWith('mailto:karim@x.com'),tag+'WhatsApp without the extension, e-mail');
ok(!(await axe(p,'.sheet')).length,tag+'axe chase');
ok(await noOverflow(p),tag+'no overflow chase');
await p.fill('#dc-ct','Dear Karim, two documents left.');
ok(await p.evaluate(()=>decodeURIComponent($('.dc-csh [data-a=dc-cwa]').href).includes('two documents left')&&decodeURIComponent($('.dc-csh [data-a=dc-cmail]').href).includes('two documents left')),tag+'edited text follows');
await p.evaluate(()=>$('.dc-csh [data-a=dc-open]').click());await p.waitForTimeout(150);
ok(await p.evaluate(()=>!!$('.dc-sh')),tag+'back to the documents');
// nothing missing: no chase button; no sector: no chip
ok(await p.evaluate(()=>{const d=S.deals[0];for(const x of d.docs)x.st='dr';d.sector='Other stuff';dcSheet(d);return!$('[data-a=dc-chase]')&&!$('[data-a=dc-sec]')&&!!$('[data-a=dc-pdf]')}),tag+'nothing missing, no sector match');
ok(!(await p.evaluate(()=>window.__x)),tag+'no injection');
await p.evaluate(()=>closeSheet());
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
