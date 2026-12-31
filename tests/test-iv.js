// iv: buyers' objections — Governance in the concerns, "Prepare our answers · ok/n" in the feedback summary, concerns most
// frequent first (once per party), "comes back" at 2 parties, what each party said, answer saved as typed, "Agreed with
// the client" saved, emptied answer removed, copy as a brief, back to the feedback, the process review lists concerns and
// how many are answered, sanitizer, merge, injection, axe, overflow, 0 JS errors
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;
await p.evaluate(()=>{S.clients.length=0;S.deals.length=0;const X='<img src=x onerror="window.__x=1">',D=n=>agAdd(todayISO(),n);
  S.clients.push({id:'cl',firstname:'Cleo',name:'Client',ints:[],tasks:[]},{id:'b1',firstname:'Basil',name:'One',ints:[],tasks:[]},{id:'b2',firstname:'Bruno',name:'Two',ints:[],tasks:[]});
  S.deals.push({id:'D1',title:'Project Lynx',mandate:'sell',stage:'nego',value:1e7,cur:'USD',contactId:'cl',hist:[],ivs:[{id:'b1',st:'dataroom',hist:[]},{id:'b2',st:'offer',hist:[]}],
    fb:[{id:'f1',pid:'b1',at:D(-10),src:'meeting',int:'mid',px:'below',cc:['val','gov'],note:'Price too high for the growth '+X},{id:'f2',pid:'b1',at:D(-3),src:'call',cc:['val']},{id:'f3',pid:'b2',at:D(-2),src:'meeting',cc:['val','timing'],note:'Wants more time'}]});
  save();go('deals');A['fb-open']?A['fb-open']({dataset:{id:'D1'}}):fbSheet(S.deals[0])});
await p.waitForTimeout(300);
ok(await p.evaluate(()=>FB_CC.some(x=>x[0]==='gov')),tag+'Governance among the concerns');
const B=await p.evaluate(()=>$('.sheet [data-a=ob-open]')?.textContent||'');
ok(/0\/3/.test(B),tag+'button with answered / total '+B);
await p.evaluate(()=>$('.sheet [data-a=ob-open]').click());await p.waitForTimeout(200);
const L=await p.evaluate(()=>[...document.querySelectorAll('.ob-c')].map(c=>({h:c.querySelector('.ob-h b').textContent,chip:c.querySelector('.ob-h .chip').textContent,said:[...c.querySelectorAll('.ob-s li')].map(x=>x.textContent)})));
ok(L.length===3&&L[0].chip.includes('2')&&!/2/.test(L[1].chip)&&L[1].chip===L[2].chip,tag+'most frequent first, counted once per party '+JSON.stringify(L.map(x=>x.chip)));
ok(L[0].said.length===2&&L[0].said.some(x=>x.includes('Basil One')&&x.includes('Price too high'))&&L[0].said.some(x=>x.includes('Wants more time')),tag+'what each party said');
ok(await p.evaluate(()=>!window.__x&&!document.querySelector('img[src=x]')),tag+'no injection');
let ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe answers '+ax.join());ok(await noOverflow(p),tag+'no overflow answers');
// type an answer, agree
await p.fill('#ob-val','Comparables support 8x EBITDA');await p.evaluate(()=>{const c=document.querySelector('[data-c=ob-ok][data-k=val]');c.checked=true;c.dispatchEvent(new Event('change',{bubbles:true}))});
await p.fill('#ob-timing','Signing by March');
const S1=await p.evaluate(()=>S.deals[0].ob);
ok(S1.val.txt==='Comparables support 8x EBITDA'&&S1.val.ok===true&&S1.timing.txt==='Signing by March'&&!S1.timing.ok,tag+'answers and agreement saved as typed');
await p.fill('#ob-timing','');
ok(await p.evaluate(()=>!('timing' in S.deals[0].ob)),tag+'emptied answer removed');
// copy
const C=await p.evaluate(async()=>{let got='';const w=navigator.clipboard.writeText;navigator.clipboard.writeText=async x=>{got=x};$('[data-a=ob-copy]').click();await new Promise(r=>setTimeout(r,100));navigator.clipboard.writeText=w;return got});
ok(C.includes('Project Lynx')&&C.includes('Comparables support 8x EBITDA')&&C.includes('✓'),tag+'copy as a brief');
ok(await p.evaluate(()=>{$('[data-a=ob-back]').click();return/1\/3/.test($('.sheet [data-a=ob-open]')?.textContent||'')}),tag+'back to the feedback, count updated');
// process review
const R=await p.evaluate(()=>{const d=S.deals[0];d.stage='won';d.stageAt=new Date().toISOString();A['bl-open']({dataset:{id:'D1'}});return $('.bl-f').textContent});
ok(R.includes('(2)')&&/1\D+3/.test(R),tag+'process review lists the concerns and answers '+R.slice(-160));
ok(await p.evaluate(()=>{const a=dealSane({id:'z',title:'x',ob:'bad'});const k={id:'1',title:'a',hist:[]},dr={id:'1',title:'a',hist:[],ob:{val:{txt:'t'}}};mergeDeals(k,dr);return!('ob' in a)&&k.ob?.val?.txt==='t'}),tag+'sanitizer and merge');
ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe review '+ax.join());ok(await noOverflow(p),tag+'no overflow review');
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
