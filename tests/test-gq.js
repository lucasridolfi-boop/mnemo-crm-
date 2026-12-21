// gq: tiered success fee — one calculation (sfOn) for %, fixed and tiers (each slice at its rate) with a minimum fee;
// tiers editor in the fees block (switch to tiers seeds two rows, edit, add, remove with undo), used by the success fee
// invoice, the funds flow, forecasts and the engagement letter; malformed tiers; axe, overflow
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
const seed=()=>{S.deals.length=0;S.clients.length=0;
  S.clients.push({id:'k1',firstname:'Karim',name:'Client',company:'Desert Foods',ints:[]},{id:'b1',firstname:'Bader',name:'Buyer',ints:[]});
  S.deals.push({id:'T1',title:'Project Oasis',mandate:'sell',stage:'negotiation',value:25e6,cur:'USD',contactId:'k1',hist:[],ivs:[{id:'b1',st:'offer',amt:25e6}],fee:{kind:'pct',pct:3,inv:[]}});
  save();render(true)};
(async()=>{const b=await chromium.launch();let errs=[];
{const p=await open(b,{width:1280,height:900},'en');await p.evaluate(seed);
const U=await p.evaluate(()=>{const T=[{upTo:1e7,pct:3},{pct:2}];return{
  pct:sfOn({kind:'pct',pct:2},2e7),fixed:sfOn({kind:'fixed',fixed:5e5,min:9e9},2e7),t25:sfOn({kind:'tier',tiers:T},25e6),t5:sfOn({kind:'tier',tiers:T},5e6),
  min:sfOn({kind:'tier',tiers:T,min:5e5},5e6),zero:sfOn({kind:'pct',pct:2,min:5e5},0),
  three:sfOn({kind:'tier',tiers:[{upTo:2e7,pct:2},{upTo:1e7,pct:3},{pct:1}]},3e7),
  bad:sfOn({kind:'tier',tiers:[null,'x',{upTo:'abc',pct:'y'},{upTo:-5,pct:500}]},1e6),none:sfOn({kind:'tier'},1e6),over:sfOn({kind:'pct',pct:900},100)}});
ok(U.pct===4e5&&U.fixed===5e5&&U.t25===6e5&&U.t5===1.5e5&&U.min===5e5&&U.zero===0&&U.three===3e5+2e5+1e5&&Number.isFinite(U.bad)&&U.bad<=1e6&&U.none===0&&U.over===100,'calculation: %, fixed, tiers, minimum, unsorted, malformed '+JSON.stringify(U));
errs.push(...p.errs);await p.ctx.close()}
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;await p.evaluate(seed);
await p.evaluate(()=>A['deal-edit']({dataset:{id:'T1'}}));await p.waitForTimeout(300);
ok(await p.evaluate(()=>!!$('#fee-T1 .fee-min [data-k=min]')&&!$('#fee-T1 .fee-tr')),tag+'% fee: minimum field, no tiers');
await p.selectOption('#fee-T1 [data-k=kind]','tier');await p.waitForTimeout(300);
const A1=await p.evaluate(()=>{const f=S.deals[0].fee;return{n:f.tiers.length,up:f.tiers[0].upTo,p0:f.tiers[0].pct,p1:f.tiers[1].pct,rows:document.querySelectorAll('#fee-T1 .fee-tr-r').length,inline:!!$('#fee-T1 [data-c=fee-f][data-k=pct]'),sf:successFee(S.deals[0])}});
ok(A1.n===2&&A1.up===12500000&&A1.p0===3&&A1.p1===2&&A1.rows===2&&!A1.inline&&A1.sf===375000+250000,tag+'switch to tiers seeds two rows '+JSON.stringify(A1));
let ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe '+ax.join());ok(await noOverflow(p),tag+'no overflow');
await p.fill('#fee-T1 [data-c=fee-t][data-k=upTo][data-i="0"]','10000000');await p.dispatchEvent('#fee-T1 [data-c=fee-t][data-k=upTo][data-i="0"]','change');await p.waitForTimeout(300);
ok(await p.evaluate(()=>successFee(S.deals[0])===6e5&&$('#fee-T1 .fee-tr .ct-sf span').textContent.length>3),tag+'edit a tier → fee recomputed and shown');
await p.click('#fee-T1 [data-a=fee-tadd]');await p.waitForTimeout(300);
const A2=await p.evaluate(()=>{const f=S.deals[0].fee;return{n:f.tiers.length,up:f.tiers[1].upTo,top:!f.tiers[2].upTo,focus:document.activeElement?.dataset?.i}});
ok(A2.n===3&&A2.up===2e7&&A2.top&&A2.focus==='1',tag+'add a tier before "above" '+JSON.stringify(A2));
await p.fill('#fee-T1 [data-c=fee-t][data-k=pct][data-i="1"]','2.5');await p.dispatchEvent('#fee-T1 [data-c=fee-t][data-k=pct][data-i="1"]','change');await p.waitForTimeout(300);
ok(await p.evaluate(()=>successFee(S.deals[0])===3e5+25e4+1e5),tag+'three tiers');
ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe 3 tiers '+ax.join());ok(await noOverflow(p),tag+'no overflow 3 tiers');
await p.click('#fee-T1 [data-a=fee-tdel][data-i="1"]');await p.waitForTimeout(300);
ok(await p.evaluate(()=>S.deals[0].fee.tiers.length===2&&successFee(S.deals[0])===6e5),tag+'remove a tier');
await p.evaluate(()=>$('#toast button')?.click());await p.waitForTimeout(300);
ok(await p.evaluate(()=>S.deals[0].fee.tiers.length===3&&S.deals[0].fee.tiers[1].pct===2.5),tag+'undo');
ok(await p.evaluate(()=>!$('#fee-T1 [data-a=fee-tdel][data-i="2"]')&&!$('#fee-T1 [data-c=fee-t][data-k=upTo][data-i="2"]')),tag+'"above" row has no amount and cannot be removed');
// minimum
await p.fill('#fee-T1 .fee-tr [data-k=min]','900000');await p.dispatchEvent('#fee-T1 .fee-tr [data-k=min]','change');await p.waitForTimeout(300);
ok(await p.evaluate(()=>S.deals[0].fee.min===9e5&&successFee(S.deals[0])===9e5),tag+'minimum fee applies');
// everywhere: funds flow, invoice, engagement letter
const E=await p.evaluate(()=>{const d=S.deals[0];d.fee.min='';save();const ff=ffCalc(d).fee,txt=engPlain(d).fees,fx=engFacts(d);d.stage='won';save();closeSheet();A['fee-sf']({dataset:{id:'T1'}});return{ff,txt,fx:fx.includes('tiers'),inv:feeInv(d)[0]?.amt}});
ok(E.ff===65e4&&/2[.,]5/.test(E.txt)&&E.fx&&E.inv===65e4,tag+'funds flow, engagement letter and invoice use the tiers '+JSON.stringify(E).slice(0,260));
// back to %: the tiers are kept for later
await p.evaluate(()=>A['deal-edit']({dataset:{id:'T1'}}));await p.waitForTimeout(300);
await p.selectOption('#fee-T1 [data-k=kind]','pct');await p.waitForTimeout(300);
ok(await p.evaluate(()=>successFee(S.deals[0])===75e4&&S.deals[0].fee.tiers.length===3&&!!$('#fee-T1 [data-c=fee-f][data-k=pct]')),tag+'back to % keeps the tiers aside');
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
