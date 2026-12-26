// ht: sale proceeds — maths (fees, net debt / net cash, costs, earn-out), non-participating preferences (takes the
// preference when the price is low, converts when its share is worth more, pari passu when the equity is below the
// claims), scenarios (asking price + offers as Party A, B by amount), editing, warning when not 100 %, copy, sanitizer,
// merge, buy / raise mandates have no button, axe, overflow, 0 JS errors
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;
await p.evaluate(()=>{S.deals.length=0;S.clients.length=0;
  S.clients.push({id:'k1',firstname:'Omar',name:'Founder',ints:[],tasks:[]},{id:'b1',firstname:'Zed',name:'Buyer',ints:[],tasks:[]},{id:'b2',firstname:'Yan',name:'Bidder',ints:[],tasks:[]});
  S.deals.push({id:'S1',title:'Project Cedar',mandate:'sell',stage:'negotiation',value:50e6,cur:'USD',contactId:'k1',hist:[],fee:{kind:'pct',pct:2},
    ivs:[{id:'b1',st:'offer',amt:40e6,at:new Date().toISOString()},{id:'b2',st:'offer',amt:45e6,at:new Date().toISOString()}]},
    {id:'B1',title:'Buy side',mandate:'buy',stage:'proposal',value:1e6,hist:[]},{id:'R1',title:'Raise',mandate:'raise',stage:'proposal',value:1e6,hist:[]});save();render(true)});
// maths
const M=await p.evaluate(()=>{const sh=[{pct:70,pref:0,inv:0},{pct:30,pref:1,inv:20e6}];
  return{low:spSplit(25e6,sh).map(Math.round),high:spSplit(100e6,sh).map(Math.round),under:spSplit(10e6,sh).map(Math.round),two:spSplit(10e6,[{pct:50,pref:1,inv:10e6},{pct:50,pref:1,inv:10e6}]).map(Math.round),none:spSplit(9e6,[{pct:60},{pct:40}]).map(Math.round)}});
ok(M.low.join()==='5000000,20000000',tag+'low price: preference taken '+M.low);
ok(M.high.join()==='70000000,30000000',tag+'high price: converts to its share '+M.high);
ok(M.under.join()==='0,10000000'&&M.two.join()==='5000000,5000000',tag+'below the claims: pari passu');
ok(M.none.join()==='5400000,3600000',tag+'ordinary shares pro rata');
const C=await p.evaluate(()=>{const d=S.deals[0];d.sp={nd:5e6,ct:1e6,eo:20,sh:[{id:'a',name:'Founder',pct:60},{id:'b',name:'Fund',pct:40,pref:1,inv:15e6}]};const r=spCalc(d,45e6);
  const r2=spCalc({...d,sp:{...d.sp,nd:-2e6,fee:0}},45e6);return{fee:r.fee,E:r.E,eo:r.eo,sh:r.sh.map(Math.round),E2:r2.E}});
ok(C.fee===9e5&&C.E===38.1e6&&C.eo===7.62e6&&C.sh.join()==='22860000,15240000',tag+'fee 2 %, net debt, costs, earn-out, fund converts '+JSON.stringify(C));
ok(C.E2===46e6,tag+'net cash adds, fee can be left out');
ok(await p.evaluate(()=>{const d=S.deals[0];d.fee={kind:'tier',tiers:[{upTo:10e6,pct:3},{upTo:0,pct:1}]};const f=spCalc(d,40e6).fee;d.fee={kind:'pct',pct:2};return f===6e5}),tag+'tiered fee reused');
const Sc=await p.evaluate(()=>{const v=spScen(S.deals[0]).map(x=>x.k+':'+x.v).join('|');return v===[t('Asking price')+':50000000',t('Party {x}',{x:'A'})+':45000000',t('Party {x}',{x:'B'})+':40000000'].join('|')?'ok':v});
ok(Sc==='ok',tag+'scenarios '+Sc);
// UI
ok(await p.evaluate(()=>{A['deal-edit']({dataset:{id:'B1'}});const a=!$('.sheet [data-a=sp-open]');A['deal-edit']({dataset:{id:'R1'}});const b2=!$('.sheet [data-a=sp-open]');A['deal-edit']({dataset:{id:'S1'}});return a&&b2&&!!$('.sheet [data-a=sp-open]')}),tag+'button on sell mandates only');
await p.evaluate(()=>{delete S.deals[0].sp;save();$('.sheet [data-a=sp-open]').click()});await p.waitForTimeout(250);
ok(await p.evaluate(()=>spOf(S.deals[0]).sh.length===1&&spOf(S.deals[0]).sh[0].name.startsWith('Omar')&&document.querySelectorAll('.sp-t thead th').length===3),tag+'starts with the client at 100 %, 3 scenarios');
let ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe '+ax.join());ok(await noOverflow(p),tag+'no overflow');
const E=await p.evaluate(async()=>{const fire=(el,v)=>{if(el.type==='checkbox')el.checked=v;else el.value=v;el.dispatchEvent(new Event('change',{bubbles:true}))};
  fire($('[data-c=sp-f][data-k=nd]'),'5,000,000');A['sp-add']({dataset:{id:'S1'}});await new Promise(r=>setTimeout(r,60));
  fire($('[data-c=sp-sh][data-i="0"][data-k=pct]'),'60');fire($('[data-c=sp-sh][data-i="1"][data-k=name]'),'Gulf Fund');fire($('[data-c=sp-sh][data-i="1"][data-k=pct]'),'40');
  const warn0=!!$('.sp-warn');fire($('[data-c=sp-sh][data-i="1"][data-k=pref]'),'1');const invShown=!$('[data-c=sp-sh][data-i="1"][data-k=inv]').hidden;fire($('[data-c=sp-sh][data-i="1"][data-k=inv]'),'15000000');
  const s=spOf(S.deals[0]);return{nd:s.nd,sh:s.sh.map(x=>x.name+':'+x.pct+':'+x.pref+':'+x.inv).join('|'),warn0,warn1:!!$('.sp-warn'),invShown,rows:document.querySelectorAll('.sp-t tbody tr').length}});
ok(E.nd===5e6&&/Gulf Fund:40:1:15000000/.test(E.sh)&&!E.warn0&&!E.warn1&&E.invShown,tag+'editing saves and updates '+JSON.stringify(E));
ok(await p.evaluate(()=>{const el=$('[data-c=sp-sh][data-i="1"][data-k=pct]');el.value='30';el.dispatchEvent(new Event('change',{bubbles:true}));return!!$('.sp-warn')&&$('.sp-warn').textContent.includes('90')}),tag+'warning when not 100 %');
ok(await p.evaluate(()=>{A['sp-del']({dataset:{id:'S1',i:'1'}});const n=spOf(S.deals[0]).sh.length;$('#toast button').click();return n===1&&spOf(S.deals[0]).sh.length===2}),tag+'delete with Undo');
const cp=await p.evaluate(async()=>{let o='';const w=navigator.clipboard?.writeText;try{navigator.clipboard.writeText=async v=>{o=v}}catch(e){}A['sp-copy']({dataset:{id:'S1'}});return o});
ok(!cp||(cp.includes('Gulf Fund')&&cp.split('\n\n').length===3),tag+'copy as text');
ok(await p.evaluate(()=>{const a=dealSane({id:'z',title:'x',sp:'bad'});const k={id:'1',title:'a',hist:[]},dr={id:'1',title:'a',hist:[],sp:{nd:1}};mergeDeals(k,dr);return!('sp' in a)&&k.sp?.nd===1}),tag+'sanitizer and merge');
await p.evaluate(()=>closeSheet());
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
