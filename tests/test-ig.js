// ig: closing announcement — locked until the client agreed (button disabled, direct call refused), plain version in
// the chosen language (LinkedIn / press release, EN / FR / AR) built only from what the tombstone allows, AI prompt
// carries no undisclosed name or amount (and the amount when shown), AI text saved on the deal and reused, AI failure
// keeps the plain text, copy, sanitizer and merge, axe, overflow, 0 JS errors
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;
await p.evaluate(()=>{S.deals.length=0;S.clients.length=0;S.cfg.me={...(S.cfg.me||{}),company:'Ridge Advisory'};saveCfg();
  S.clients.push({id:'c1',firstname:'Kim',name:'Client',company:'Oasis Hotels',ints:[],tasks:[]},{id:'b1',firstname:'Bob',name:'Buyer',company:'Secret Buyer Co',ints:[],tasks:[]});
  S.deals.push({id:'W1',title:'Project Palm',mandate:'sell',stage:'won',stageAt:'2026-11-10T10:00:00Z',value:5e7,cur:'USD',sector:'Hospitality',geo:'UAE',contactId:'c1',hist:[],ivs:[{id:'b1',st:'offer',amt:5e7}],
    tomb:{cp:''},ref:{q:'They ran a tight process.',ok:true}});save();render(true)});
await p.evaluate(()=>A['tb-open']({dataset:{id:'W1'}}));await p.waitForTimeout(250);
ok(await p.evaluate(()=>$('.tb-sh [data-a=nw-open]')?.disabled===true),tag+'locked before the client agreed');
ok(await p.evaluate(()=>{A['nw-open']({dataset:{id:'W1'}});return!$('.nw-sh')}),tag+'direct call refused without consent');
await p.evaluate(()=>{S.deals[0].tomb.ok=todayISO();save();A['tb-open']({dataset:{id:'W1'}});$('.tb-sh [data-a=nw-open]').click()});await p.waitForTimeout(250);
const P=await p.evaluate(()=>$('#nw-t').value);
ok(P.includes('Oasis Hotels')&&!P.includes('Secret Buyer')&&!/50|\$/.test(P)&&P.includes('They ran a tight process.'),tag+'plain text: client, no buyer, no amount, quote '+JSON.stringify(P.slice(0,80)));
ok(await p.evaluate(()=>{const sh=$('.nw-sh').getBoundingClientRect();return[...document.querySelectorAll('.nw-c .chip')].every(c=>{const r=c.getBoundingClientRect();return r.left>=sh.left-1&&r.right<=sh.right+1})&&!!$('.nw-c .chip.on')&&getComputedStyle($('.nw-c .chip.on')).backgroundColor!==getComputedStyle($('.nw-c .chip:not(.on)')).backgroundColor}),tag+'all format and language chips visible, selection highlighted');
let ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe '+ax.join());ok(await noOverflow(p),tag+'no overflow');
// language + format switch
const L=await p.evaluate(()=>{A['nw-lg']({dataset:{id:'W1',k:'ar'}});const ar=$('#nw-t').value,dir=$('#nw-t').dir;A['nw-k']({dataset:{id:'W1',k:'pr'}});const pr=$('#nw-t').value;A['nw-lg']({dataset:{id:'W1',k:'fr'}});const fr=$('#nw-t').value;return{ar,dir,pr,fr,ui:S.cfg.lang}});
ok(L.ar.includes('عملنا بصفة')&&L.dir==='rtl'&&L.pr.includes('Ridge Advisory')&&L.fr.includes('Nous sommes intervenus')&&L.ui===lang,tag+'Arabic / press release / French, interface language unchanged');
// AI prompt
const A1=await p.evaluate(async()=>{let pr='';const w=window.ai;window.ai=async x=>{pr=x;return'Proud to have advised Oasis Hotels.'};A['nw-k']({dataset:{id:'W1',k:'li'}});A['nw-lg']({dataset:{id:'W1',k:'en'}});await A['nw-ai']($('.nw-sh [data-a=nw-ai]'));window.ai=w;return{pr,txt:$('#nw-t').value,saved:S.deals[0].nw}});
ok(!A1.pr.includes('Secret Buyer')&&A1.pr.includes('undisclosed: do not name')&&A1.pr.includes('undisclosed: give no figure')&&A1.pr.includes('They ran a tight process.')&&A1.pr.includes('LinkedIn post'),tag+'AI prompt: nothing undisclosed');
ok(A1.txt==='Proud to have advised Oasis Hotels.'&&A1.saved?.text===A1.txt&&A1.saved.k==='li'&&A1.saved.lg==='en',tag+'AI text shown and saved');
ok(await p.evaluate(()=>{A['nw-open']({dataset:{id:'W1'}});A['nw-lg']({dataset:{id:'W1',k:'en'}});return $('#nw-t').value==='Proud to have advised Oasis Hotels.'}),tag+'saved text reused when reopening');
const A2=await p.evaluate(async()=>{let pr='';S.deals[0].tomb.amt=true;S.deals[0].tomb.cp='Gulf Buyer';const w=window.ai;window.ai=async x=>{pr=x;return'x'};await A['nw-ai']($('.nw-sh [data-a=nw-ai]'));window.ai=w;return pr});
ok(A2.includes('Gulf Buyer')&&/Amount: .*50/.test(A2),tag+'shown buyer and amount passed when allowed');
ok(await p.evaluate(async()=>{const w=window.ai;window.ai=async()=>{throw new Error('down')};$('#nw-t').value='keep me';await A['nw-ai']($('.nw-sh [data-a=nw-ai]'));window.ai=w;return $('#nw-t').value==='keep me'&&!$('.nw-sh [data-a=nw-ai]').disabled}),tag+'AI failure keeps the text, button back');
ok(await p.evaluate(async()=>{let got='';const w=navigator.clipboard.writeText;navigator.clipboard.writeText=async x=>{got=x};$('#nw-t').value='Final text';A['nw-copy']({dataset:{id:'W1'}});await new Promise(r=>setTimeout(r,50));navigator.clipboard.writeText=w;return got==='Final text'&&S.deals[0].nw.text==='Final text'}),tag+'copy saves the edited text');
ok(await p.evaluate(()=>{const a=dealSane({id:'z',title:'x',nw:'bad'});const k={id:'1',title:'a',hist:[]},dr={id:'1',title:'a',hist:[],nw:{text:'x'}};mergeDeals(k,dr);return!('nw' in a)&&k.nw?.text==='x'}),tag+'sanitizer and merge');
await p.evaluate(()=>closeSheet());
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
