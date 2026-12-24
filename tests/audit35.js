// audit35 (hi): deal review asks the won / lost reason inline; a late AI decline summary never lands in another deal's
// sheet; bank statements with CR / DR suffixes or a Type column; plus edge cases of he / hf / hg / hh
const {chromium}=require('playwright');const {VPS,open,axe,ok}=require('./lib');
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;
await p.evaluate(()=>{S.deals.length=0;S.clients.length=0;const at=new Date().toISOString();
  S.clients.push({id:'k1',firstname:'Karim',name:'H',company:'Oasis',ints:[],tasks:[]},{id:'b1',firstname:'B',name:'One',ints:[],tasks:[]});
  S.deals.push({id:'W1',title:'Review me',mandate:'sell',stage:'negotiation',stageAt:at,value:1e6,cur:'USD',contactId:'k1',hist:[]});
  S.deals.push({id:'A1',title:'Alpha',mandate:'sell',stage:'proposal',value:1,cur:'USD',contactId:'k1',hist:[],ivs:[{id:'b1',st:'declined',at,dr:{k:'price',note:''}}]});
  S.deals.push({id:'A2',title:'Beta',mandate:'sell',stage:'proposal',value:1,cur:'USD',contactId:'k1',hist:[],ivs:[{id:'b1',st:'declined',at,dr:{k:'size',note:''}}]});
  save();render(true)});
// 1) review: won → reason chips inline, saved, kept in the review
await p.evaluate(()=>A['wr-open']());await p.waitForTimeout(250);
ok(await p.evaluate(()=>!$('.wr-sh [data-a=wr-why]')),tag+'no reason chips while open');
await p.click('.wr-sh [data-a=wr-stage][data-k=won]');await p.waitForTimeout(200);
ok(await p.evaluate(()=>document.querySelectorAll('.wr-sh [data-a=wr-why]').length===WHY.won.length),tag+'won → reason chips');
let ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe '+ax.join());
await p.click('.wr-sh [data-a=wr-why][data-k=rel]');await p.waitForTimeout(200);
ok(await p.evaluate(()=>{const d=S.deals.find(x=>x.id==='W1');return d.why?.k==='rel'&&d.why.s==='won'&&!!$('.wr-sh')&&$('.wr-sh [data-k=rel]').getAttribute('aria-pressed')==='true'}),tag+'reason saved, still in the review');
await p.click('.wr-sh [data-a=wr-stage][data-k=lost]');await p.waitForTimeout(200);
ok(await p.evaluate(()=>document.querySelectorAll('.wr-sh [data-a=wr-why]').length===WHY.lost.length&&!$('.wr-sh [data-a=wr-why].accent')),tag+'lost → lost reasons, none picked');
ok(await p.evaluate(()=>{A['wr-why']({dataset:{id:'W1',k:'rel'}});return S.deals[0].why.s==='won'}),tag+'a won reason is refused on a lost deal');
await p.evaluate(()=>closeSheet());
// 2) late AI answer for deal A1 while A2's sheet is open
const L=await p.evaluate(async()=>{let rel;const old=window.ai;window.ai=()=>new Promise(r=>rel=r);A['da-open']({dataset:{id:'A1'}});const pr=A['da-ai']({dataset:{id:'A1'}});await new Promise(r=>setTimeout(r,30));
  DA.busy=false;A['da-open']({dataset:{id:'A2'}});const before=$('#da-t-A2').value;rel('AI text for Alpha');await pr;window.ai=old;
  return{a2:!!$('#da-t-A2')&&!$('#da-t-A1')&&$('#da-t-A2').value===before,saved:S.deals[1].da?.txt==='AI text for Alpha'}});
ok(L.a2&&L.saved,tag+'late AI answer saved on its deal, other sheet untouched '+JSON.stringify(L));
await p.evaluate(()=>closeSheet());
// 3) CR / DR
const B=await p.evaluate(()=>[bkParse('Date,Narrative,Amount\n01/12/2026,TRF OASIS,"25,000.00 CR"\n02/12/2026,RENT,"3,000.00 DR"\n').map(r=>r.amt),
  bkParse('Value date;Description;Amount;Type\n01/12/2026;TRF OASIS;25000;C\n02/12/2026;RENT;3000;D\n').map(r=>r.amt),
  bkParse('01/12/2026,TRF OASIS,25000.00 Cr\n02/12/2026,RENT,3000.00 Dr\n').map(r=>r.amt)]);
ok(JSON.stringify(B)==='[[25000,-3000],[25000,-3000],[25000,-3000]]',tag+'CR / DR '+JSON.stringify(B));
// edge cases
ok(await p.evaluate(()=>bkParse('').length===0&&bkParse('\ufeffDate;Montant\n').length===0),tag+'empty statements');
ok(await p.evaluate(()=>{S.deals.push({id:'N',title:null,stage:'lead',hist:[]});const i=$('#pal-q')||(A.palette(),$('#pal-q'));i.value=stageName('lead');I.pal(i);const r=PAL.items.some(x=>x.h==='Deals'&&x.title==='—');closeSheet();S.deals.pop();return r}),tag+'deal without title in the palette');
ok(await p.evaluate(()=>{const d=S.deals[0];d.stage='proposal';d.contactId='gone';A['wr-open']();WR.i=WR.ids.indexOf('W1');wrSheet();const r=!!$('.wr-sh')&&$('.wr-sh').textContent.includes(t('No client on this deal'));closeSheet();d.contactId='k1';return r}),tag+'review with a deleted client');
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
