// hh: payment matching — number and date parsing (EU / US / parentheses / currency), CSV with headers (amount or
// credit/debit columns, ; or ,) and without headers, matching by amount (+ bank fee up to 2%), label, client company,
// date guard, one credit ↔ one invoice, confident ones checked, apply with bank date + Undo, entry only when unpaid
// invoices exist, XSS, axe, overflow
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');const fs=require('fs'),path=require('path'),os=require('os');
const seed=()=>{S.deals.length=0;S.clients.length=0;S.cfg.cur='USD';
  S.clients.push({id:'k1',firstname:'Karim',name:'Haddad',company:'Oasis Foods',ints:[],tasks:[]},{id:'k2',firstname:'Lina',name:'Saad',company:'Gulf Ports',ints:[],tasks:[]});
  S.deals.push({id:'F1',title:'Project Falcon',mandate:'sell',stage:'won',value:3e7,cur:'USD',contactId:'k1',hist:[],fee:{inv:[{id:'i1',label:'Retainer Q4',amt:25000,date:'2026-10-01',due:'2026-10-31',paid:false},{id:'i2',label:'Success fee',amt:120000,date:'2026-11-20',due:'2026-12-20',paid:false},{id:'i9',label:'Old',amt:5000,date:'2026-01-01',paid:true,paidAt:'2026-02-01'}]}});
  S.deals.push({id:'F2',title:'Harbour <img src=x>',mandate:'buy',stage:'proposal',value:1e7,cur:'USD',contactId:'k2',hist:[],fee:{inv:[{id:'j1',label:'Retainer',amt:10000,date:'2026-11-01',due:'2026-12-01',paid:false},{id:'j2',label:'Later',amt:10000,date:'2099-01-01',paid:false}]}});
  save();render(true)};
const CSV1='Date;Libellé;Montant;Devise\n05/11/2026;VIR OASIS FOODS RETAINER Q4;25 000,00;USD\n02/12/2026;TRF GULF PORTS LLC;9 850,00;USD\n03/12/2026;Coffee;-4,50;USD\n10/12/2026;Random client;777,00;USD\n';
const CSV2='Booking date,Description,Debit,Credit\n2026-12-21,"OASIS FOODS, SUCCESS FEE",,"120,000.00"\n2026-12-22,Rent,"3,000.00",\n';
const CSV3='21.12.2026,Incoming transfer Falcon,120000.00\n22.12.2026,Fee,(15.00)\n';
(async()=>{const b=await chromium.launch();let errs=[];const dir=fs.mkdtempSync(path.join(os.tmpdir(),'hh'));const f1=path.join(dir,'s1.csv');fs.writeFileSync(f1,CSV1);
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;await p.evaluate(seed);
const N=await p.evaluate(()=>[bkNum('25 000,00'),bkNum('1,234.56'),bkNum('1.234,56'),bkNum('(15.00)'),bkNum('AED 1,000'),bkNum('12,50'),bkNum('-4,50'),bkNum('1.234.567'),bkNum('abc')]);
ok(JSON.stringify(N.slice(0,8))===JSON.stringify([25000,1234.56,1234.56,-15,1000,12.5,-4.5,1234567])&&Number.isNaN(N[8]),tag+'numbers '+JSON.stringify(N));
const D=await p.evaluate(()=>[bkDate('05/11/2026'),bkDate('2026-12-21'),bkDate('21.12.2026'),bkDate('3/1/26'),bkDate('nope')]);
ok(D.join()==='2026-11-05,2026-12-21,2026-12-21,2026-01-03,',tag+'dates '+D.join());
const P=await p.evaluate(c=>[bkParse(c[0]).map(r=>r.amt),bkParse(c[1]).map(r=>r.amt),bkParse(c[2]).map(r=>r.amt+'|'+r.label)],[CSV1,CSV2,CSV3]);
ok(P[0].join()==='25000,9850,-4.5,777'&&P[1].join()==='120000,-3000'&&P[2][0]==='120000|Incoming transfer Falcon'&&P[2][1].startsWith('-15'),tag+'CSV formats '+JSON.stringify(P));
const M=await p.evaluate(c=>{const r=bkMatch(bkParse(c));return{m:r.m.map(x=>x.o.x.id+':'+x.on),skip:r.skip,cr:r.cr,open:r.open}},CSV1);
ok(M.m.join()==='i1:true,j1:false'&&M.skip===1&&M.cr===3&&M.open===3,tag+'matching (exact checked, bank fee to check, scheduled excluded) '+JSON.stringify(M));
ok(await p.evaluate(c=>bkMatch(bkParse(c)).m.map(x=>x.o.x.id).join()==='i2',CSV2),tag+'credit column, quoted amount');
ok(await p.evaluate(()=>bkMatch([{date:'2026-09-01',amt:25000,label:'OASIS FOODS RETAINER Q4',cur:''}]).m.length===0),tag+'credit before the invoice ignored');
ok(await p.evaluate(()=>bkMatch([{date:'2026-12-01',amt:25000,label:'',cur:''},{date:'2026-12-02',amt:25000,label:'OASIS',cur:''}]).m.length===1),tag+'one invoice per credit');
// UI
await p.evaluate(()=>{go('today');render()});await p.waitForTimeout(300);
await p.evaluate(()=>A['bk-open']());await p.waitForTimeout(200);
await p.setInputFiles('.bk-sh [data-c=bk-file]',f1);await p.waitForTimeout(400);
const U=await p.evaluate(()=>({rows:document.querySelectorAll('.bk-sh .bk-r').length,checked:document.querySelectorAll('.bk-sh .bk-r input:checked').length,chk:document.querySelectorAll('.bk-sh .bk-r .chip.orange').length,btn:$('[data-a=bk-apply]')?.textContent,img:!!$('.bk-sh img')}));
ok(U.rows===2&&U.checked===1&&U.chk===1&&!U.img,tag+'sheet '+JSON.stringify(U));
let ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe '+ax.join());ok(await noOverflow(p),tag+'no overflow');
await p.click('.bk-sh .bk-r:nth-child(2) input');await p.waitForTimeout(100);
ok(await p.evaluate(()=>$('[data-a=bk-apply]').textContent===t('Mark {n} invoices paid',{n:2})),tag+'checkbox updates the button');
await p.click('[data-a=bk-apply]');await p.waitForTimeout(250);
const A1=await p.evaluate(()=>{const i=S.deals[0].fee.inv[0],j=S.deals[1].fee.inv[0];return{i:i.paid&&i.paidAt==='2026-11-05'&&/OASIS/.test(i.bank),j:j.paid&&j.paidAt==='2026-12-02',toast:$('#toast')?.textContent||''}});
ok(A1.i&&A1.j&&A1.toast.includes(await p.evaluate(()=>t('{n} invoices marked paid',{n:2}))),tag+'applied with bank date '+JSON.stringify(A1));
await p.evaluate(()=>$('#toast button').click());await p.waitForTimeout(200);
ok(await p.evaluate(()=>{const i=S.deals[0].fee.inv[0];return!i.paid&&!i.paidAt&&!i.bank&&!S.deals[1].fee.inv[0].paid}),tag+'undo');
ok(await p.evaluate(()=>{S.deals.forEach(d=>(d.fee?.inv||[]).forEach(x=>x.paid=true));save();A['bk-open']();return!$('.bk-sh [data-c=bk-file]')&&!bkOpen().length}),tag+'nothing to match');
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
