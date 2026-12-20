// gk: funds flow at closing — price from the retained offer, net debt / net cash, working capital, escrow, my success fee
// (on / off), other costs, shareholders (from the cap table or the client), per-shareholder proceeds now / later, checks,
// focus kept, undo, PDF, tracker button only on sell-side with an offer / won, sanitizer / merge, XSS, axe, overflow
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
const seed=()=>{S.deals.length=0;S.clients.length=0;
  S.clients.push({id:'k1',firstname:'Karim',name:'Client',company:'Desert Foods',ints:[]},{id:'b1',firstname:'Bader',name:'Buyer',ints:[]},{id:'b2',firstname:'Sara',name:'Second',ints:[]});
  S.deals.push({id:'F1',title:'Project Oasis',mandate:'sell',stage:'negotiation',value:3e7,cur:'USD',contactId:'k1',hist:[],raise:{target:1},fee:{kind:'pct',pct:2},
    ivs:[{id:'b1',st:'offer',amt:2e7},{id:'b2',st:'offer',amt:2.5e7}],excl:{id:'b1',from:todayISO(),until:agAdd(todayISO(),30)}});
  S.deals.push({id:'R1',title:'Raise',mandate:'raise',stage:'negotiation',value:1,cur:'USD',hist:[],raise:{target:1},ivs:[{id:'b2',st:'offer',amt:1}]});
  save();render(true)};
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;await p.evaluate(seed);
await p.evaluate(()=>A['fn-open']({dataset:{id:'F1'}}));await p.waitForTimeout(400);
ok(await p.evaluate(()=>$('[data-a=ff-open]')?.textContent===t('Funds flow')),tag+'tracker button on sell-side with an offer');
await p.click('[data-a=ff-open]');await p.waitForTimeout(300);
const S0=await p.evaluate(()=>{const r=ffCalc(S.deals.find(d=>d.id==='F1'));return{price:r.price,guess:r.priceGuess,fee:r.fee,now:r.now,sh:r.sh.map(x=>x.name+':'+x.pct).join(),rows:document.querySelectorAll('.ff-sh-s .ct-t').length}});
ok(S0.price===2e7&&S0.guess&&S0.fee===4e5&&S0.now===2e7-4e5&&S0.sh==='Karim Client · Desert Foods:100'&&S0.rows===2,tag+'exclusive offer price, 2% fee, client 100% '+JSON.stringify(S0));
let ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe '+ax.join());ok(await noOverflow(p),tag+'no overflow');
await p.fill('.ff-sh-s [data-k=nd]','2000000');await p.press('.ff-sh-s [data-k=nd]','Tab');await p.waitForTimeout(150);
await p.fill('.ff-sh-s [data-k=wc]','-500000');await p.press('.ff-sh-s [data-k=wc]','Tab');await p.waitForTimeout(150);
ok(await p.evaluate(()=>document.activeElement?.dataset?.k==='esc'),tag+'focus kept on the next field');
await p.fill('.ff-sh-s [data-k=esc]','1000000');await p.press('.ff-sh-s [data-k=esc]','Tab');await p.waitForTimeout(150);
await p.click('.ff-sh-s [data-a=ff-cadd]');await p.waitForTimeout(100);
await p.fill('.ff-sh-s [data-k=c-label]','Lawyers');await p.press('.ff-sh-s [data-k=c-label]','Tab');await p.waitForTimeout(150);
await p.fill('.ff-sh-s [data-k=c-amt]','100000');await p.press('.ff-sh-s [data-k=c-amt]','Tab');await p.waitForTimeout(150);
await p.click('.ff-sh-s [data-a=ff-sadd]');await p.waitForTimeout(100);
await p.fill('.ff-sh-s [data-k=sh-pct][data-i="0"]','60');await p.press('.ff-sh-s [data-k=sh-pct][data-i="0"]','Tab');await p.waitForTimeout(150);
await p.fill('.ff-sh-s [data-k=sh-pct][data-i="1"]','40');await p.press('.ff-sh-s [data-k=sh-pct][data-i="1"]','Tab');await p.waitForTimeout(150);
const R=await p.evaluate(()=>{const r=ffCalc(S.deals.find(d=>d.id==='F1'));return{eq:r.eq,now:r.now,sh:r.sh.map(x=>[Math.round(x.now),Math.round(x.later)])}});
// 20m − 2m − 0.5m = 17.5m; − 1m escrow − 0.4m fee − 0.1m lawyers = 16m; 60/40
ok(R.eq===17.5e6&&R.now===16e6&&JSON.stringify(R.sh)==='[[9600000,600000],[6400000,400000]]',tag+'equity, net at closing, per shareholder now / later '+JSON.stringify(R));
ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe filled '+ax.join());ok(await noOverflow(p),tag+'no overflow filled');
await p.evaluate(()=>closeSheet());errs.push(...p.errs);await p.ctx.close()}
{const p=await open(b,{width:1280,height:900},'en');await p.evaluate(seed);
ok(await p.evaluate(()=>{const d=S.deals.find(x=>x.id==='F1');A['ff-open']({dataset:{id:'F1'}});const c=$('.ff-sh-s [data-k=fee]');c.checked=false;c.dispatchEvent(new Event('change',{bubbles:true}));return ffCalc(d).fee===0&&d.ff.noFee===true}),'fee can be left out');
ok(await p.evaluate(()=>{const d=S.deals.find(x=>x.id==='F1');d.ff={nd:-3e6};save();const r=ffCalc(d);ffSheet(d);return r.eq===2.3e7&&$('.ff-sh-s .ff-t').textContent.includes('Plus net cash')}),'net cash adds to the price');
ok(await p.evaluate(()=>{const d=S.deals.find(x=>x.id==='F1');d.ff={price:1e6,nd:2e6};save();ffSheet(d);return!ffCalc(d).ok&&!!$('.ff-sh-s .ct-bad')&&!$('.ff-sh-s [data-a=ff-pdf]')}),'impossible figures: warning, no PDF');
ok(await p.evaluate(()=>{const d=S.deals.find(x=>x.id==='F1');d.ff={};d.ct={sh:[{id:'a',name:'Founder A',pct:70},{id:'b',name:'Fund B',pct:30}]};save();return ffCalc(d).sh.map(x=>x.name).join()==='Founder A,Fund B'}),'shareholders from the cap table');
ok(await p.evaluate(()=>{const d=S.deals.find(x=>x.id==='F1');d.fee={kind:'fixed',fixed:250000};return ffCalc(d).fee===250000}),'fixed fee');
// undo a cost removal
ok(await p.evaluate(()=>{const d=S.deals.find(x=>x.id==='F1');d.ff={costs:[{id:'c',label:'Audit',amt:5}]};save();ffSheet(d);A['ff-cdel']($('.ff-sh-s [data-a=ff-cdel]'));const gone=!d.ff.costs;$('#toast button').click();return gone&&d.ff.costs[0].label==='Audit'}),'cost removal undone');
// PDF
const H=await p.evaluate(()=>{const d=S.deals.find(x=>x.id==='F1');d.ff={nd:2e6,esc:1e6,costs:[{id:'c',label:'Lawyers',amt:1e5}]};save();return ffHtml(d)});
ok(H.includes('Funds flow at closing')&&H.includes('Less net debt')&&H.includes('Less Lawyers')&&H.includes('Founder A')&&H.includes('Later')&&H.includes('Prepared for Karim Client'),'PDF: steps, costs, shareholders, escrow column');
// buttons
ok(await p.evaluate(()=>{A['fn-open']({dataset:{id:'R1'}});const raise=!$('[data-a=ff-open]');const d=S.deals.find(x=>x.id==='F1');delete d.ff;d.ivs.forEach(x=>x.st='nda');delete d.excl;save();A['fn-open']({dataset:{id:'F1'}});const none=!$('[data-a=ff-open]');d.stage='won';save();A['fn-open']({dataset:{id:'F1'}});return raise&&none&&!!$('[data-a=ff-open]')}),'button: not on a raise, not before an offer, back once won');
ok(await p.evaluate(()=>{const d=S.deals.find(x=>x.id==='F1');return ffCalc(d).price===3e7}),'no offer: price from the deal value');
// XSS
ok(await p.evaluate(()=>{const d=S.deals.find(x=>x.id==='F1');d.ff={costs:[{id:'c',label:'<img src=x onerror=window.__x=1>',amt:1}],sh:[{id:'s',name:'<b>x</b>',pct:100}]};save();ffSheet(d);const h=ffHtml(d);return!window.__x&&!h.includes('<img')&&!h.includes('<b>x')&&!$('.ff-sh-s img')}),'escaped');
ok(await p.evaluate(()=>{const z=dealSane({id:'Z',title:'z',ff:'x'});const a={id:'A',title:'a',stage:'qualified',hist:[]},y={id:'B',title:'b',stage:'qualified',hist:[],ff:{nd:5}};S.deals.push(a,y);mergeDeals(a,y);return!('ff' in z)&&a.ff.nd===5}),'sanitizer and merge');
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.slice(0,3).join(' | '));
await b.close();console.log('DONE')})();
