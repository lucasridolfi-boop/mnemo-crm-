// in: network letter — entry points (Today link, ⌘K), deals listed with consent only (others disabled, tbLine wording,
// no undisclosed amount), plain body rebuilt from ticked deals and my view, AI body prompt (allowed facts only) and
// failure, recipients by circle / city / sector, do-not-contact and sample left out, already-received excluded, AI
// openers in one batch (unknown ids ignored), one-by-one drafts with subject and personal line, copy records c.lr and
// moves on, injection, axe, overflow, 0 JS errors
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;
await p.evaluate(()=>{S.clients.length=0;S.deals.length=0;const td=todayISO(),X='<img src=x onerror="window.__x=1">';S.cfg.me={...(S.cfg.me||{}),company:'Ridge Advisory'};saveCfg();
  const ev=(d)=>[{id:uid(),title:'Lunch',date:agAdd(td,-d)+'T12:00',src:'meeting',tr:'',sum:'Talked about Riyadh'}];
  S.clients.push({id:'a',firstname:'Amal',name:'Inner'+X,city:'Dubai',ints:ev(3).concat(ev(10),ev(20),ev(30),ev(40)),tasks:[],inv:{sectors:['Healthcare']}},{id:'b',firstname:'Badr',name:'Inner2',city:'Riyadh',ints:ev(5).concat(ev(12),ev(25),ev(33),ev(44)),tasks:[]},
    {id:'x',firstname:'Xena',name:'Dnc',city:'Dubai',ints:ev(2).concat(ev(9),ev(19)),tasks:[],dnc:{why:'asked'}},{id:'s',firstname:'Sam',name:'Sample',sample:true,ints:ev(2),tasks:[]},{id:'o',firstname:'Olga',name:'Outer',city:'Dubai',ints:[],tasks:[]},
    {id:'c',firstname:'Cleo',name:'Client',company:'Oasis Hotels',ints:[],tasks:[]});
  S.deals.push({id:'W1',title:'Project Palm',mandate:'sell',stage:'won',stageAt:new Date(Date.now()-30*864e5).toISOString(),value:5e7,cur:'USD',contactId:'c',hist:[],tomb:{ok:td,cp:''}},
    {id:'W2',title:'Project Secret',mandate:'sell',stage:'won',stageAt:new Date(Date.now()-20*864e5).toISOString(),value:9e7,cur:'USD',contactId:'c',hist:[]});save();go('home')});
await p.waitForTimeout(500);
ok(await p.evaluate(()=>!!$('[data-a=letter]')),tag+'Today link');
await p.evaluate(()=>{LR.q='';LR.subj='';LR.body='';LR.deals=null;LR.circ=[1,2,3];LR.city='';LR.sec='';$('[data-a=letter]').click()});await p.waitForTimeout(250);
const D=await p.evaluate(()=>({w1:[!!$('[data-lrd="W1"]')?.checked,$('[data-lrd="W1"]')?.disabled],w2:[$('[data-lrd="W2"]')?.checked,$('[data-lrd="W2"]')?.disabled],body:$('#lr-b').value,subj:$('#lr-s').value}));
ok(D.w1[0]&&!D.w1[1]&&!D.w2[0]&&D.w2[1],tag+'only the consented deal can be mentioned');
ok(D.body.includes('Oasis Hotels')&&!D.body.includes('Secret')&&!/50|\$/.test(D.body)&&D.subj.includes('Ridge Advisory'),tag+'plain body with the tombstone wording, no amount; subject with the firm');
ok(await p.evaluate(()=>!window.__x&&!document.querySelector('img[src=x]')),tag+'no injection');
let ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe '+ax.join());ok(await noOverflow(p),tag+'no overflow');
// recipients
const R1=await p.evaluate(()=>lrPeople().map(c=>String(c.id)).sort().join());
ok(R1==='a,b,c,o',tag+'all circles: no do-not-contact, no sample '+R1);
const R2=await p.evaluate(()=>{A['lr-circ']({dataset:{k:'3'}});const a=lrPeople().map(c=>String(c.id)).sort().join();const s=$('[data-c=lr-city]');s.value='Dubai';s.dispatchEvent(new Event('change',{bubbles:true}));const b=lrPeople().map(c=>String(c.id)).join();const s2=$('[data-c=lr-sec]');s2.value='Healthcare';s2.dispatchEvent(new Event('change',{bubbles:true}));return[a,b,lrPeople().map(c=>String(c.id)).join(),$('.lr-n').textContent]});
ok(R2[0]==='a,b'&&R2[1]==='a'&&R2[2]==='a',tag+'circle, city and sector filters '+JSON.stringify(R2));
// rebuild + AI body
const P=await p.evaluate(async()=>{$('#lr-v').value='Valuations are steady in the Gulf.';A['lr-plain']();const plain=$('#lr-b').value;let pr='';const w=window.ai;window.ai=async x=>{pr=x;return'Polished letter body.'};await A['lr-ai']($('.lr-sh [data-a=lr-ai]'));window.ai=w;return{plain,pr,body:$('#lr-b').value,city:$('[data-c=lr-city]').value}});
ok(P.plain.includes('Valuations are steady')&&P.pr.includes('Oasis Hotels')&&!P.pr.includes('Secret')&&!P.pr.includes('50')&&P.body==='Polished letter body.'&&P.city==='Dubai',tag+'rebuild, AI prompt with allowed facts only, filters kept');
ok(await p.evaluate(async()=>{const w=window.ai;window.ai=async()=>{throw new Error('down')};await A['lr-ai']($('.lr-sh [data-a=lr-ai]'));window.ai=w;return $('#lr-b').value==='Polished letter body.'&&!$('.lr-sh [data-a=lr-ai]').disabled}),tag+'AI failure keeps the body');
// go: all circles again, AI openers
await p.evaluate(()=>{const s=$('[data-c=lr-city]');s.value='';s.dispatchEvent(new Event('change',{bubbles:true}));const s2=$('[data-c=lr-sec]');s2.value='';s2.dispatchEvent(new Event('change',{bubbles:true}));A['lr-circ']({dataset:{k:'3'}})});
const G=await p.evaluate(async()=>{let pr='';const w=window.ai;window.ai=async x=>{pr=x;return JSON.stringify({a:'Great to catch up over lunch.',zz:'nope'})};await A['lr-go']($('.lr-sh [data-a=lr-go]'));window.ai=w;await new Promise(r=>setTimeout(r,300));
  return{pr:pr.includes('Talked about Riyadh'),n:BULK.n,draft:$('#draft-t')?.value,subj:$('#draft-subj')?.value??$('.sheet input.input')?.value,id:MSG.id}});
ok(G.pr&&G.n===4&&G.id==='a'&&G.draft.includes('Great to catch up over lunch.')&&G.draft.includes('Polished letter body.')&&String(G.subj).includes('Ridge Advisory'),tag+'one-by-one draft: AI opener, body, subject '+JSON.stringify({n:G.n,id:G.id,subj:G.subj}));
ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe draft '+ax.join());
const C=await p.evaluate(async()=>{const w=navigator.clipboard.writeText;navigator.clipboard.writeText=async()=>{};A['draft-copy']();await new Promise(r=>setTimeout(r,600));navigator.clipboard.writeText=w;const a=person('a');return{lr:a.lr?.q===LR.q,note:a.ints.some(e=>String(e.title||'').includes(LR.q)),next:MSG.id,plain:$('#draft-t')?.value}});
ok(C.lr&&C.next==='b'&&C.plain.includes(await p.evaluate(()=>t('Hi {first},',{first:'Badr'}))),tag+'copy records the letter and moves to the next person '+JSON.stringify({lr:C.lr,next:C.next}));
ok(await p.evaluate(()=>{BULK.q=[];BULK.n=0;closeSheet();A.letter();return!lrPeople().some(c=>String(c.id)==='a')&&$('.lr-n').textContent.includes(t('{n} already received it',{n:1}))}),tag+'already received this quarter: left out');
await p.evaluate(()=>closeSheet());
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
