// fq: offer recommendation memo — tracker + compare buttons, one card per offer (largest flagged), cash / financing / DD /
// closing saved and certainty computed, recommend toggle, why + memo text saved as typed, plain draft when the AI is
// unreachable (facts in it), AI prompt content, PDF (names or Party A/B, names scrubbed from text, recommended column),
// empty state, sanitizer, merge of people and deals, XSS, axe, overflow
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
const seed=()=>{S.cfg.me={...(S.cfg.me||{}),company:'North Advisory'};saveCfg();
  S.clients.push({id:'k1',firstname:'Kamal',name:'Client',company:'Desert Foods',ints:[]},{id:'b1',firstname:'Bader',name:'Albuyer',company:'Gulf Holdings',ints:[]},{id:'b2',firstname:'Sara',name:'Second',company:'Atlas Capital',ints:[]},{id:'b3',firstname:'Omar',name:'Third',company:'Nile Partners',ints:[]});
  S.deals.push({id:'M1',title:'Project Date',mandate:'sell',stage:'negotiation',value:5e7,cur:'USD',contactId:'k1',hist:[],raise:{target:1},
    ivs:[{id:'b1',st:'offer',amt:42000000,terms:{cond:'Gulf Holdings asks for a 2-year earn-out',until:'2099-01-31'}},{id:'b2',st:'offer',amt:45000000,terms:{cond:'Subject to bank approval',until:'2099-02-15'}},{id:'b3',st:'nda'}]});
  S.deals.push({id:'M2',title:'Empty one',mandate:'sell',stage:'qualified',value:1,contactId:'k1',hist:[],raise:{target:1},ivs:[{id:'b1',st:'nda'}]});
  save();render(true)};
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;
await p.evaluate(seed);
await p.evaluate(()=>A['fn-open']({dataset:{id:'M1'}}));await p.waitForTimeout(300);
ok(await p.evaluate(()=>!!$('#rz-M1 [data-a=om-open]')),tag+'tracker shows the memo button');
await p.evaluate(()=>A['rz-cmp']({dataset:{id:'M1'}}));await p.waitForTimeout(200);
ok(await p.evaluate(()=>!!$('.sheet [data-a=om-open]')),tag+'compare offers links to the memo');
await p.click('.sheet [data-a=om-open]');await p.waitForTimeout(300);
const C=await p.evaluate(()=>({n:document.querySelectorAll('.om-c').length,first:$('.om-c b').textContent,big:$('.om-c .chip.green')?.closest('.om-c').querySelector('b').textContent,title:$('.sheet-h h2').textContent}));
ok(C.n===2&&C.first.includes('Sara')&&C.big.includes('Sara'),tag+'one card per offer, largest first and flagged '+JSON.stringify(C));
ok(C.title.includes('Project Date'),tag+'sheet title names the deal');
let ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe memo sheet '+ax.join());ok(await noOverflow(p),tag+'no overflow memo sheet');
// fields
const sel='.om-c:nth-child(1) ';
await p.fill(sel+'[data-k=cash]','140');await p.dispatchEvent(sel+'[data-k=cash]','change');
await p.selectOption(sel+'select[data-k=fin]','funded');await p.waitForTimeout(150);
await p.selectOption(sel+'select[data-k=dd]','confirm');await p.waitForTimeout(150);
await p.fill(sel+'[data-k=close]','2099-03-31');await p.dispatchEvent(sel+'[data-k=close]','change');
const F=await p.evaluate(()=>({p:S.deals.find(d=>d.id==='M1').om.p.b2,chip:$('.om-c:nth-child(1) .om-f .chip')?.className}));
ok(F.p.cash===100&&F.p.fin==='funded'&&F.p.dd==='confirm'&&F.p.close==='2099-03-31',tag+'cash capped at 100, financing, DD and closing saved '+JSON.stringify(F.p));
ok(/green/.test(F.chip||''),tag+'funded + confirmatory = high certainty');
await p.selectOption('.om-c:nth-child(2) select[data-k=fin]','subject');await p.waitForTimeout(150);
ok(await p.evaluate(()=>/red/.test($('.om-c:nth-child(2) .om-f .chip')?.className||'')&&omCert(S.deals.find(d=>d.id==='M1'),{id:'b1'})==='low'),tag+'subject to financing = low certainty');
await p.selectOption('.om-c:nth-child(2) select[data-k=fin]','');await p.waitForTimeout(150);
ok(await p.evaluate(()=>!S.deals.find(d=>d.id==='M1').om.p.b1),tag+'clearing a field removes it');
// recommend toggle
await p.click('.om-c:nth-child(1) [data-a=om-rec]');await p.waitForTimeout(150);
ok(await p.evaluate(()=>S.deals.find(d=>d.id==='M1').om.rec==='b2'&&$('.om-c:nth-child(1)').classList.contains('on')&&$('.om-c:nth-child(1) [data-a=om-rec]').getAttribute('aria-pressed')==='true'),tag+'recommend marks the offer');
await p.click('.om-c:nth-child(2) [data-a=om-rec]');await p.waitForTimeout(150);
ok(await p.evaluate(()=>S.deals.find(d=>d.id==='M1').om.rec==='b1'&&document.querySelectorAll('.om-c.on').length===1),tag+'only one recommended offer');
await p.click('.om-c:nth-child(2) [data-a=om-rec]');await p.waitForTimeout(150);
ok(await p.evaluate(()=>!S.deals.find(d=>d.id==='M1').om.rec),tag+'clicking again removes the recommendation');
await p.click('.om-c:nth-child(1) [data-a=om-rec]');await p.waitForTimeout(150);
await p.fill('#om-why','Highest price, funded, Sara Second confirmed');
ok(await p.evaluate(()=>S.deals.find(d=>d.id==='M1').om.why==='Highest price, funded, Sara Second confirmed'),tag+'why saved as typed');
// plain draft when the AI is unreachable
await p.evaluate(()=>{window.__ai=window.ai;window.ai=async()=>{throw new Error('offline')}});
await p.click('.om-sh [data-a=om-ai]');await p.waitForTimeout(400);
const P=await p.evaluate(()=>({body:S.deals.find(d=>d.id==='M1').om.body,box:$('#om-body').value,toast:$('.toast')?.textContent||''}));
ok(P.body===P.box&&P.body.includes('Sara')&&P.body.includes(await p.evaluate(()=>t('Our recommendation: the offer from {who}.',{who:'Sara Second · Atlas Capital'}))),tag+'plain draft written with the recommendation');
ok(P.body.includes(await p.evaluate(()=>t('{x} in cash at closing',{x:'100%'}))),tag+'plain draft carries the facts');
// AI path: prompt has the facts and the choice; reply lands in the memo
const Q=await p.evaluate(async()=>{let got='';const fh=t('Funds in hand');window.ai=async q=>{got=q;return'**Memo** text from AI'};await A['om-ai']({dataset:{id:'M1'}});window.ai=window.__ai;
  return{got,fh,body:S.deals.find(d=>d.id==='M1').om.body}});
ok(/Sara Second · Atlas Capital/.test(Q.got)&&/my recommendation: the offer from Sara Second/.test(Q.got)&&Q.got.includes(Q.fh)&&/earn-out/.test(Q.got)&&!/Omar/.test(Q.got),tag+'AI prompt: offers, facts, recommendation, no party without offer');
ok(Q.body==='Memo text from AI',tag+'AI reply cleaned and saved');
await p.fill('#om-body','Dear Kamal,\n\nWe advise Atlas Capital.');
ok(await p.evaluate(()=>S.deals.find(d=>d.id==='M1').om.body==='Dear Kamal,\n\nWe advise Atlas Capital.'),tag+'memo edits saved');
// PDF
const H=await p.evaluate(()=>{const d=S.deals.find(x=>x.id==='M1'),a=omHtml(d);d.om.anon=true;const z=omHtml(d);d.om.anon=false;return{a,z}});
ok(H.a.includes('Sara Second · Atlas Capital')&&H.a.includes('class="rec"')&&H.a.includes('North Advisory')&&H.a.includes('Kamal Client'),tag+'PDF: names, recommended column, firm, client');
ok(!/Sara|Atlas|Bader|Gulf Holdings|Albuyer/.test(H.z)&&H.z.includes(await p.evaluate(()=>t('Party {x}',{x:'A'})))&&H.z.includes('We advise '+await p.evaluate(()=>t('Party {x}',{x:'A'}))),tag+'anonymous PDF: letters only, names scrubbed from memo, why and conditions');
ok(H.a.includes('<p>Dear Kamal,</p><p>We advise Atlas Capital.</p>'),tag+'memo paragraphs kept');
// anon checkbox
await p.check('.om-sh .fcheck input');ok(await p.evaluate(()=>S.deals.find(d=>d.id==='M1').om.anon===true),tag+'anonymise option saved');
await p.uncheck('.om-sh .fcheck input');ok(await p.evaluate(()=>!S.deals.find(d=>d.id==='M1').om.anon),tag+'and removed');
// empty state
await p.evaluate(()=>A['om-open']({dataset:{id:'M2'}}));await p.waitForTimeout(200);
ok(await p.evaluate(()=>!document.querySelector('.om-c')&&!!$('.om-sh .hint')&&!$('#rz-M2 [data-a=om-open]')),tag+'no offers: empty state, no button');
errs.push(...p.errs);await p.ctx.close()}
// sanitizer, merges, XSS
{const p=await open(b,{width:1280,height:900},'en');await p.evaluate(seed);
const M=await p.evaluate(()=>{const d=S.deals.find(x=>x.id==='M1');d.om={rec:'b1',p:{b1:{cash:50}}};save();
  S.clients.push({id:'b1x',firstname:'Bader',name:'Albuyer',ints:[]});const keep=person('b1x'),drop=person('b1');mergePeople(keep,drop);
  const r1=d.om.rec==='b1x'&&d.om.p.b1x?.cash===50&&!d.om.p.b1;
  const n={id:'M9',title:'Dup',stage:'qualified',hist:[],om:{why:'kept'}};S.deals.push(n);const e={id:'M8',title:'Dup2',stage:'qualified',hist:[]};S.deals.push(e);mergeDeals(e,n);
  return{r1,r2:e.om?.why==='kept'}});
ok(M.r1&&M.r2,'merge of people remaps the recommendation, merge of deals keeps the memo '+JSON.stringify(M));
await p.evaluate(()=>{const x='<img src=x onerror="window.__x=1">';const d=S.deals.find(y=>y.id==='M1');person('b2').firstname='S'+x;person('b2').company='A'+x;d.title='P'+x;
  d.om={rec:'b2',why:'W'+x,body:'B'+x,p:{b2:{cash:10,fin:'funded'}}};ivsOf(d)[0].terms.cond='C'+x;save();A['om-open']({dataset:{id:'M1'}});
  for(const z of[false,true]){d.om.anon=z;const f=document.createElement('iframe');f.srcdoc=omHtml(d);document.body.appendChild(f)}});await p.waitForTimeout(800);
ok(await p.evaluate(()=>!window.__x&&[...document.querySelectorAll('iframe')].every(f=>!f.contentWindow.__x)),'no HTML injection in the memo sheet and PDFs');
ok(await p.evaluate(()=>{closeSheet();const d=dealSane({id:'Z',title:'z',om:'bad'});const e=dealSane({id:'Z2',title:'z',om:{rec:'b1'}});return d&&!('om' in d)&&e.om.rec==='b1'}),'sanitizer drops a broken memo, keeps a good one');
errs.push(...p.errs);await p.ctx.close()}
// dark
{const p=await open(b,{width:390,height:844},'ar');await p.emulateMedia({colorScheme:'dark'});await p.evaluate(seed);await p.evaluate(()=>{const d=S.deals.find(y=>y.id==='M1');d.om={rec:'b2',p:{b2:{fin:'funded',dd:'none'},b1:{fin:'subject'}}};save();A['om-open']({dataset:{id:'M1'}})});
const ax=await axe(p,'.sheet');ok(!ax.length,'dark AR axe memo sheet '+ax.join());ok(await noOverflow(p),'dark AR no overflow');
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
