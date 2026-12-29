// ij: network watch — entry points (⌘K command, Companies button), short text refused, people named by full name and
// people at a named company found with their sentence (no first-name-only or short-company false hits), nobody found,
// note added to ticked people only (title, link, summary), do-not-contact gets no message, AI prompt (article and
// people) and AI result filling summary and messages, AI failure keeps the text, Back keeps the text, injection, axe,
// overflow, 0 JS errors
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
const ART='Dubai, 12 March. Gulf Foods announced the acquisition of a regional bakery chain. Sarah Whitman, head of M&A at the buyer, led the deal. Separately, Sam said nothing. The AB Group was not involved.';
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;
await p.evaluate(()=>{S.clients.length=0;S.deals.length=0;const X='<img src=x onerror="window.__x=1">';
  S.clients.push({id:'s',firstname:'Sarah',name:'Whitman',company:'Bank One',ints:[],tasks:[]},{id:'g1',firstname:'Gina',name:'Foods'+X,company:'Gulf Foods',ints:[],tasks:[]},
    {id:'g2',firstname:'Gus',name:'Blocked',company:'gulf foods',ints:[],tasks:[],dnc:{why:'asked'}},{id:'m',firstname:'Sam',name:'',company:'AB',ints:[],tasks:[]},{id:'o',firstname:'Olga',name:'Other',company:'Other Co',ints:[],tasks:[]});
  save();S.pmode='co';go('people')});await p.waitForTimeout(400);
ok(await p.evaluate(()=>!!$('[data-a=watch]')),tag+'button in the Companies list');
await p.evaluate(()=>$('[data-a=watch]').click());await p.waitForTimeout(250);
ok(await p.evaluate(()=>!!$('.vl-sh #vl-t')),tag+'sheet opens');
let ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe paste '+ax.join());
ok(await p.evaluate(()=>{$('#vl-t').value='too short';A['vl-find']();return!VL.hits}),tag+'short text refused');
await p.evaluate(a=>{$('#vl-t').value=a;$('#vl-u').value='https://news.example/x';A['vl-find']()},ART);await p.waitForTimeout(200);
const H=await p.evaluate(()=>VL.hits.map(h=>[String(h.c.id),h.why,h.snip]));
ok(H.length===3&&H[0][0]==='s'&&H[0][1]==='named'&&H[0][2].startsWith('Sarah Whitman')&&H.some(h=>h[0]==='g1'&&h[1]==='co')&&H.some(h=>h[0]==='g2'),tag+'named person first, company people found '+JSON.stringify(H.map(h=>h.slice(0,2))));
ok(!H.some(h=>h[0]==='m'||h[0]==='o'),tag+'no first-name-only or 2-letter company hit');
ok(await p.evaluate(()=>!$('[data-vm="g2"]')&&!!$('[data-vm="s"]')&&!!document.querySelector('.vl-r .dnc-c')),tag+'do-not-contact: no message, labelled');
ok(await p.evaluate(()=>!window.__x&&!document.querySelector('img[src=x]')),tag+'no injection');
ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe results '+ax.join());ok(await noOverflow(p),tag+'no overflow results');
// AI
const A1=await p.evaluate(async()=>{let pr='';const w=window.ai;window.ai=async x=>{pr=x;return JSON.stringify({summary:'Gulf Foods bought a bakery chain.',people:[{id:'s',msg:'Congrats Sarah!'},{id:'zz',msg:'nope'}]})};await A['vl-ai']($('.vl-sh [data-a=vl-ai]'));window.ai=w;
  return{pr,sum:$('#vl-s').value,m:$('[data-vm="s"]').value,g:$('[data-vm="g1"]').value}});
ok(A1.pr.includes('bakery chain')&&A1.pr.includes('Sarah Whitman')&&A1.pr.includes('through their company'),tag+'AI prompt carries article and people');
ok(A1.sum==='Gulf Foods bought a bakery chain.'&&A1.m==='Congrats Sarah!'&&A1.g.includes('Gina'),tag+'AI fills summary and messages, plain text kept for the others');
ok(await p.evaluate(async()=>{const w=window.ai;window.ai=async()=>{throw new Error('down')};$('#vl-s').value='mine';await A['vl-ai']($('.vl-sh [data-a=vl-ai]'));window.ai=w;return $('#vl-s').value==='mine'&&!$('.vl-sh [data-a=vl-ai]').disabled}),tag+'AI failure keeps the text');
ok(await p.evaluate(async()=>{let got='';const w=navigator.clipboard.writeText;navigator.clipboard.writeText=async x=>{got=x};$('[data-vm="s"]').value='Edited';A['vl-copy']({dataset:{id:'s'}});await new Promise(r=>setTimeout(r,50));navigator.clipboard.writeText=w;return got==='Edited'}),tag+'copy the edited message');
// save
const N=await p.evaluate(()=>{const def=[...document.querySelectorAll('[data-vl]')].map(x=>x.dataset.vl+':'+x.checked).join();document.querySelector('[data-vl="g1"]').checked=true;A['vl-save']();const n=person('s').ints.at(-1);return{s:n?.title,tr:n?.tr,sum:n?.sum,g1:person('g1').ints.length,g2:person('g2').ints.length,o:person('o').ints.length,open:!!$('.vl-sh'),it:t('In the news'),def}});
ok(N.s===N.it&&N.tr.startsWith('https://news.example/x')&&N.sum==='mine'&&N.g1===1&&N.g2===0&&N.o===0&&!N.open&&N.def==='s:true,g1:false,g2:false',tag+'note added to ticked people only '+JSON.stringify(N));
// back keeps text, nobody found
ok(await p.evaluate(()=>{A.watch();$('#vl-t').value='A long text naming nobody you know at all, really.';A['vl-find']();const none=!!$('.vl-sh .hint')&&VL.hits.length===0;A['vl-back']();return none&&$('#vl-t').value.startsWith('A long text')}),tag+'nobody found, Back keeps the text');
ok(await p.evaluate(()=>{closeSheet();return typeof A.watch==='function'&&document.documentElement.innerHTML.includes('vl-btn')}),tag+'command available');
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
