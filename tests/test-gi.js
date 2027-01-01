// gi: My year — year stats (won, value, fees billed / collected, network), key relationships to thank (introducer and client
// of won deals, frequent contacts; deduplicated), AI thank-you note with fallback, sent note remembered per year, PDF
// (won table, fees, thank-you list, introducers), year switch, AI summary in the PDF, axe, overflow, XSS
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
const seed=()=>{S.deals.length=0;S.clients.length=0;const y=new Date().getFullYear(),Y=(m,d)=>`${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}T10:00:00.000Z`,P=(m,d)=>`${y-1}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}T10:00:00.000Z`,td=todayISO(),cy=n=>{const x=agAdd(td,n);return x.slice(0,4)===td.slice(0,4)?x:td},cyT=n=>{const x=agAdd(td,n);return x.slice(0,4)===td.slice(0,4)?x+'T09:00':new Date(Date.now()-6e4).toISOString().slice(0,16)};
  const iv=(n,base)=>Array.from({length:n},(_,i)=>({id:'i'+base+i,title:'Call',date:cyT(-(i+1)),src:'call',tr:'',sum:''}));
  S.clients.push({id:'k1',firstname:'Karim',name:'Client',company:'Desert Foods',ints:iv(1,'k')},{id:'b1',firstname:'Bader',name:'Intro',company:'Gulf Holdings',ints:[]},{id:'f1',firstname:'Farah',name:'Frequent',ints:iv(5,'f')},{id:'o1',firstname:'Omar',name:'Old',ints:[]});
  S.deals.push({id:'W1',title:'Project Oasis',stage:'won',stageAt:(x=>x.slice(0,4)===td.slice(0,4)?new Date(Date.now()-864e5*2).toISOString():new Date(Date.now()-6e4).toISOString())(agAdd(td,-2)),createdAt:Y(1,5),value:3e7,currency:'USD',contactId:'k1',by:'b1',hist:[],fee:{kind:'fixed',fixed:5e5,inv:[{id:'x1',amt:2e5,date:cy(-3),paid:true,paidAt:cy(-1)},{id:'x2',amt:1e5,date:cy(-2)}]}},
    {id:'W0',title:'Old Deal',stage:'won',stageAt:P(6,1),createdAt:P(1,1),value:1e6,contactId:'o1',hist:[]});
  save();render(true)};
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;await p.evaluate(seed);
await p.evaluate(()=>(A.year(),$('#yr-y').value=String(new Date().getFullYear()),$('#yr-b').innerHTML=yrBody(new Date().getFullYear())));await p.waitForTimeout(300);
const S0=await p.evaluate(()=>({rows:[...document.querySelectorAll('.yr-l .hov b')].map(x=>x.textContent),won:$('.yr-k .wk-m b').textContent,btn:document.querySelectorAll('.yr-l [data-a=draft][data-why=year]').length}));
ok(S0.rows.join()==='Bader Intro,Karim Client,Farah Frequent'&&S0.won==='1'&&S0.btn===3,tag+'introducer, client, frequent contact; old year left out '+JSON.stringify(S0));
let ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe '+ax.join());ok(await noOverflow(p),tag+'no overflow');
// previous year
await p.selectOption('#yr-y',String(new Date().getFullYear()-1));await p.waitForTimeout(150);
ok(await p.evaluate(()=>[...document.querySelectorAll('.yr-l .hov b')].map(x=>x.textContent).join()==='Omar Old'),tag+'year switch');
await p.selectOption('#yr-y',String(new Date().getFullYear()));await p.waitForTimeout(150);
// thank-you: AI unreachable → fallback, sent → remembered
await p.click('.yr-l [data-id=b1]');await p.waitForTimeout(1500);
const D=await p.evaluate(()=>({txt:$('#draft-t')?.value||'',exp:t('Hi {first}, as {y} comes to an end, thank you for everything we did together this year. I wish you a great year ahead — let us catch up early in the new year.',{first:'Bader',y:new Date().getFullYear()})}));
ok(D.txt===D.exp,tag+'fallback thank-you note');
ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe draft '+ax.join());
await p.evaluate(()=>{MSG.yr=String(new Date().getFullYear());sent('email')});
ok(await p.evaluate(()=>{const c=person('b1');A.year();$('#yr-y').value=String(new Date().getFullYear());$('#yr-b').innerHTML=yrBody(new Date().getFullYear());return yrSent(c,new Date().getFullYear())===todayISO()&&!!$('.yr-l .chip.green')&&!$('.yr-l [data-id=b1][data-a=draft]')&&c.ints.length===1}),tag+'sent note remembered, logged, chip shown');
await p.evaluate(()=>closeSheet());errs.push(...p.errs);await p.ctx.close()}
{const p=await open(b,{width:1280,height:900},'en');await p.evaluate(seed);
const R=await p.evaluate(async()=>{let got='';const old=window.ai;window.ai=async q=>{got=q;return 'Dear Bader, thank you for introducing me to Project Oasis.'};A.year();$('#yr-y').value=String(new Date().getFullYear());$('#yr-b').innerHTML=yrBody(new Date().getFullYear());await A.draft($('.yr-l [data-id=b1]'));window.ai=old;return{got,txt:$('#draft-t').value}});
ok(/introduced me to "Project Oasis", which closed/.test(R.got)&&/no amounts/.test(R.got)&&R.txt.startsWith('Dear Bader'),'AI note prompt from what we did together');
ok(await p.evaluate(()=>{const w=yrWhy(person('f1'),new Date().getFullYear());return w.length===1&&w[0].lb==='5 conversations'}),'frequent contact reason');
ok(await p.evaluate(()=>{const w=yrWhy(person('k1'),new Date().getFullYear());return w.length===1&&w[0].k==='client'}),'client with few conversations: client reason only');
// PDF
const H=await p.evaluate(()=>yrHtml(new Date().getFullYear(),'A good year.'));
ok(H.includes('My year '+new Date().getFullYear())&&H.includes('A good year.')&&H.includes('<td>Project Oasis</td>')&&H.includes('<td>Bader Intro</td>')&&!H.includes('Old Deal'),'PDF: title, summary, won table with introducer, other years left out');
ok(await p.evaluate(()=>{const H=yrHtml(new Date().getFullYear());return H.includes(money(2e5))&&H.includes('Collected')&&H.includes('Bader Intro — Introduced Project Oasis')&&H.includes('Who brought this year’s deals')}),'PDF: fees collected, thank-you list, introducers');
ok(await p.evaluate(()=>{const s=rangeStats(...yrRange(new Date().getFullYear())),m=monthStats(new Date().getFullYear(),new Date().getMonth());return s.paid===2e5&&s.billed===3e5&&s.won.length===1&&typeof m.conv==='number'}),'range stats; monthly report still computed');
// AI summary in the PDF; then the sheet comes back
const A2=await p.evaluate(async()=>{let got='',html='';const old=window.ai,op=window.printHtml;window.ai=async q=>{got=q;return 'Strong year.'};window.printHtml=h=>{html=h};A.year();$('#yr-y').value=String(new Date().getFullYear());$('#yr-b').innerHTML=yrBody(new Date().getFullYear());await A['year-go']();window.ai=old;window.printHtml=op;return{got,has:html.includes('Strong year.'),back:!!$('.yr-sh')}});
ok(/Deals won: Project Oasis/.test(A2.got)&&/Best introducers: Bader Intro 1/.test(A2.got)&&A2.has&&A2.back,'AI summary prompt and PDF, sheet kept open');
// XSS
ok(await p.evaluate(()=>{person('b1').firstname='<img src=x onerror=window.__x=1>';S.deals.find(d=>d.id==='W1').title='<b>t</b>';save();A.year();$('#yr-y').value=String(new Date().getFullYear());$('#yr-b').innerHTML=yrBody(new Date().getFullYear());const h=yrHtml(new Date().getFullYear());return!window.__x&&!$('.yr-sh img')&&!h.includes('<img')&&!h.includes('<b>t</b>')}),'escaped');
// entry button
ok(await p.evaluate(()=>{go('today');return new Promise(r=>setTimeout(()=>r(!!$('[data-a=year]')),300))}),'My year button on Today');
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.slice(0,3).join(' | '));
await b.close();console.log('DONE')})();
