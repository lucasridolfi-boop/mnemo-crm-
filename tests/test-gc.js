// gc: information memorandum — nine sections typed and saved, AI drafts only empty sections (typed text kept, even typed
// during the draft), plain draft without AI from teaser / figures / dates, prompt facts, PDF (cover, numbered sections,
// lists), tracker button with progress, sanitizer / merge, XSS, axe, overflow
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
const seed=()=>{const D=n=>agAdd(todayISO(),n);
  S.clients.push({id:'k1',firstname:'Karim',name:'Client',company:'Desert Foods',ints:[]},{id:'b1',firstname:'Bader',name:'Buyer',company:'Gulf Holdings',ints:[]});
  S.deals.push({id:'I1',title:'Project Oasis',mandate:'sell',stage:'negotiation',sector:'Food',geo:'UAE',value:3e7,cur:'USD',contactId:'k1',hist:[],raise:{target:1},plDue:D(30),closeDate:D(120),fin:{rev:2e7,ebitda:4e6},
    ivs:[{id:'b1',st:'nda'}],tz:{codename:'Project Falcon',headline:'Leading food distributor in the Gulf',overview:'A profitable distributor.',highlights:['Strong brands','Gulf-wide network'],financials:['Revenue USD 20m'],transaction:'Sale of 100%.',process:''}});
  save();render(true)};
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;await p.evaluate(seed);
await p.evaluate(()=>A['fn-open']({dataset:{id:'I1'}}));await p.waitForTimeout(400);
ok(await p.evaluate(()=>$('[data-a=im-open]')?.textContent===t('Information memorandum')),tag+'tracker button');
await p.click('[data-a=im-open]');await p.waitForTimeout(300);
ok(await p.evaluate(()=>document.querySelectorAll('.im-sh [data-c=im-t]').length===9&&$('.im-sh [data-a=im-ai]').textContent.includes(t('Draft the memorandum'))),tag+'nine sections, draft button');
let ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe '+ax.join());ok(await noOverflow(p),tag+'no overflow');
await p.fill('.im-sh [data-k=market]','My own market text');await p.waitForTimeout(100);
ok(await p.evaluate(()=>S.deals.find(d=>d.id==='I1').im.market==='My own market text'&&$('.im-sh [data-a=im-ai]').textContent.includes(t('Draft the {n} empty sections',{n:8}))===false),tag+'typed section saved');
// plain draft (AI unreachable in tests)
await p.click('.im-sh [data-a=im-ai]');await p.waitForTimeout(1800);
const P=await p.evaluate(()=>{const o=S.deals.find(d=>d.id==='I1').im;return{o,btn:$('.im-sh [data-a=im-ai]')?.textContent||'',rev:t('Revenue: {x}',{x:money(2e7,'USD')}),pr:t('Indicative offers are due on {d}.',{d:fmtDate(agAdd(todayISO(),30))})}});
ok(P.o.market==='My own market text'&&P.o.summary.startsWith('Leading food distributor')&&P.o.financials.includes(P.rev)&&P.o.financials.includes('• Revenue USD 20m')&&P.o.growth.includes('• Strong brands')&&P.o.transaction==='Sale of 100%.'&&P.o.process.startsWith(P.pr),tag+'plain draft fills what the facts allow, keeps typed text');
ok(!P.o.team&&P.btn.length>0,tag+'sections without facts stay empty, button still offered for them');
ok(!/\.\./.test(JSON.stringify(P.o)),tag+'no double full stops');
await p.evaluate(()=>closeSheet());errs.push(...p.errs);await p.ctx.close()}
{const p=await open(b,{width:1280,height:900},'en');await p.evaluate(seed);
// AI: only empty sections asked; text typed during the draft kept
const R=await p.evaluate(async()=>{const d=S.deals.find(x=>x.id==='I1');d.im={summary:'Mine.'};save();A['im-open']({dataset:{id:'I1'}});let got='';const old=window.ai;
  window.ai=async q=>{got=q;imPut(d,'team','Typed meanwhile');return JSON.stringify({business:'**Biz** text',team:'AI team',summary:'AI summary',market:'AI market'})};
  await A['im-ai']($('[data-a=im-ai]'));window.ai=old;return{got,im:d.im,toast:$('#toast').textContent}});
ok(/"business": The business/.test(R.got)&&!/"summary":/.test(R.got)&&/Already written sections \(do not repeat them\): Executive summary/.test(R.got),'prompt asks only the empty sections');
ok(/Revenue: \$20,000,000|Revenue: USD|Revenue: /.test(R.got)&&/EBITDA: .*margin 20%/.test(R.got)&&/Teaser highlights: Strong brands; Gulf-wide network/.test(R.got)&&/company: Desert Foods/.test(R.got),'prompt facts: figures, margin, teaser, company');
ok(R.im.summary==='Mine.'&&R.im.business==='Biz text'&&R.im.team==='Typed meanwhile'&&R.im.market==='AI market','AI fills empty sections, keeps mine and what was typed meanwhile '+JSON.stringify(R.im));
ok(R.toast===`2 sections drafted. Read them and complete them before sending.`,'toast counts filled sections '+R.toast);
// PDF
const H=await p.evaluate(()=>{const d=S.deals.find(x=>x.id==='I1');d.im.growth='• One\n• Two';save();return imHtml(d)});
ok(H.includes('<h1>Desert Foods</h1>')&&/<h2>1\. Executive summary<\/h2>/.test(H)&&H.includes('<li>One</li>')&&H.includes('Strictly confidential'),'PDF: cover with the company, numbered sections, lists');
ok(await p.evaluate(()=>{const d=S.deals.find(x=>x.id==='I1');A['fn-open']({dataset:{id:'I1'}});return $('[data-a=im-open]').textContent.includes('· 5/9')}),'tracker shows progress');
// sanitizer + merge
ok(await p.evaluate(()=>{const z=dealSane({id:'Z',title:'z',im:'x'});const a={id:'A',title:'a',stage:'qualified',hist:[]},y={id:'B',title:'b',stage:'qualified',hist:[],im:{summary:'s'}};S.deals.push(a,y);mergeDeals(a,y);return!('im' in z)&&a.im.summary==='s'}),'sanitizer and merge');
// clearing everything removes d.im
ok(await p.evaluate(()=>{const d=S.deals.find(x=>x.id==='A');imPut(d,'summary','');return!('im' in d)}),'empty memorandum removed');
// XSS
await p.evaluate(()=>{const x='<img src=x onerror="window.__x=1">';const d=S.deals.find(y=>y.id==='I1');d.im.summary=x;d.im.growth='• '+x;person('k1').company='C'+x;save();A['im-open']({dataset:{id:'I1'}});const f=document.createElement('iframe');f.srcdoc=imHtml(d);document.body.appendChild(f)});await p.waitForTimeout(600);
ok(await p.evaluate(()=>!window.__x&&!document.querySelector('iframe').contentWindow.__x),'no HTML injection');
errs.push(...p.errs);await p.ctx.close()}
{const p=await open(b,{width:390,height:844},'ar');await p.emulateMedia({colorScheme:'dark'});await p.evaluate(seed);await p.evaluate(()=>A['im-open']({dataset:{id:'I1'}}));await p.waitForTimeout(300);
const ax=await axe(p,'.sheet');ok(!ax.length,'dark AR axe '+ax.join());ok(await noOverflow(p),'dark AR no overflow');
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
