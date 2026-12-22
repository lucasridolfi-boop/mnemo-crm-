// gu: valuation range (football field) — rows from comparables (quartiles from 4 points), past won deals (min–max), offers
// received, own range; revenue multiples when no EBITDA; deal value reference; own range typed → chart redrawn; in the offer
// comparison and the memo PDF, never in the buyers' memorandum or on a raise; axe, overflow
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
const seed=()=>{S.deals.length=0;S.clients.length=0;
  S.clients.push({id:'k1',firstname:'Karim',name:'Client',ints:[]},{id:'b1',firstname:'Bader',name:'Buyer',ints:[]},{id:'b2',firstname:'Sara',name:'Second',ints:[]},{id:'b3',firstname:'Omar',name:'Third',ints:[]});
  S.cfg.comps=[6,8,10,12,14].map((m,i)=>({id:'c'+i,tg:'T'+i,sec:'Food',ev:m*1e6,ebitda:1e6,rev:2e6}));saveCfg();
  S.deals.push({id:'V1',title:'Project Oasis',mandate:'sell',sector:'Food',stage:'negotiation',value:4e7,cur:'USD',contactId:'k1',hist:[],raise:{target:1},fin:{ebitda:4e6,rev:2e7},
    ivs:[{id:'b1',st:'offer',amt:3e7},{id:'b2',st:'offer',amt:3.6e7},{id:'b3',st:'offer',amt:4.2e7}]});
  S.deals.push({id:'W1',title:'Won A',mandate:'sell',sector:'food',stage:'won',value:9e7,cur:'USD',hist:[],fin:{ebitda:1e7}},{id:'W2',title:'Won B',mandate:'sell',sector:'Food',stage:'won',value:5.5e7,cur:'USD',hist:[],fin:{ebitda:5e6}});
  S.deals.push({id:'R1',title:'Raise',mandate:'raise',sector:'Food',stage:'negotiation',value:1e7,cur:'USD',hist:[],raise:{target:1e7},fin:{ebitda:1e6},ivs:[{id:'b1',st:'offer',amt:2e6}]});
  save();render(true)};
(async()=>{const b=await chromium.launch();let errs=[];
{const p=await open(b,{width:1280,height:900},'en');await p.evaluate(seed);
const R=await p.evaluate(()=>vfRows(S.deals[0]).map(r=>[r.k,Math.round(r.lo),Math.round(r.mid),Math.round(r.hi)]));
ok(JSON.stringify(R)===JSON.stringify([['Comparable transactions',32e6,40e6,48e6],['Your past deals',36e6,40e6,44e6],['Offers received',30e6,36e6,42e6]]),'rows: comps quartiles, past deals min–max, offers '+JSON.stringify(R));
const Q=await p.evaluate(()=>{const d=S.deals[0];const e=d.fin.ebitda;delete d.fin.ebitda;const r=vfRows(d)[0];d.fin.ebitda=e;d.vr={lo:5e7};const o=vfRows(d).pop();delete d.vr;return{k:r.k,lo:Math.round(r.lo),note:r.note.includes('revenue')||r.note.length>0,own:[o.k,o.lo,o.hi]}});
ok(Q.k==='Comparable transactions'&&Q.lo===8e7&&Q.own.join()==='Your range,50000000,50000000','revenue multiples without EBITDA; one-sided own range '+JSON.stringify(Q));
ok(await p.evaluate(()=>!vfRows(S.deals.find(x=>x.id==='R1')).length&&!vfBlock(S.deals.find(x=>x.id==='R1'))),'never on a raise');
const H=await p.evaluate(()=>{const d=S.deals[0];return{om:omHtml(d).includes(t('Valuation range')),im:typeof imHtml==='function'?imHtml(d).includes(t('Valuation range')):false}});
ok(H.om&&!H.im,'memo PDF has the range, buyers\' memorandum does not '+JSON.stringify(H));
errs.push(...p.errs);await p.ctx.close()}
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;await p.evaluate(seed);
await p.evaluate(()=>A['rz-cmp']({dataset:{id:'V1'}}));await p.waitForTimeout(400);
const A1=await p.evaluate(()=>({rows:document.querySelectorAll('.sheet .vf-r').length,ref:document.querySelectorAll('.sheet .vf-x').length,key:!!$('.sheet .vf-k'),pos:[...document.querySelectorAll('.sheet .vf-b')].every(e=>{const s=e.getAttribute('style');return/inset-inline-start:\d/.test(s)})}));
ok(A1.rows===3&&A1.ref===3&&A1.key&&A1.pos,tag+'chart in the offer comparison '+JSON.stringify(A1));
let ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe '+ax.join());ok(await noOverflow(p),tag+'no overflow');
await p.fill('.sheet [data-c=vr-f][data-k=lo]','38000000');await p.dispatchEvent('.sheet [data-c=vr-f][data-k=lo]','change');
await p.fill('.sheet [data-c=vr-f][data-k=hi]','46000000');await p.dispatchEvent('.sheet [data-c=vr-f][data-k=hi]','change');await p.waitForTimeout(200);
ok(await p.evaluate(()=>S.deals[0].vr.lo===38e6&&S.deals[0].vr.hi===46e6&&document.querySelectorAll('.sheet .vf-r').length===4&&!!$('.sheet [data-c=vr-f][data-k=hi]')),tag+'own range redraws the chart, inputs kept');
// EBITDA change in the form redraws (sheet re-render)
await p.fill('.sheet [data-c=mx-f][data-k=ebitda]','5000000');await p.dispatchEvent('.sheet [data-c=mx-f][data-k=ebitda]','change');await p.waitForTimeout(300);
ok(await p.evaluate(()=>Math.round(vfRows(S.deals[0])[0].mid)===5e7&&$('.sheet .vf-r .vf-v').textContent.length>3),tag+'EBITDA change → range follows');
// empty state
ok(await p.evaluate(()=>{const d=S.deals[0];const keep={fin:d.fin,ivs:d.ivs,vr:d.vr};delete d.fin;d.ivs=[];delete d.vr;const h=vfBlock(d);Object.assign(d,keep);return h.includes(t('Add the EBITDA or revenue, comparable transactions or offers to see the valuation range.'))}),tag+'empty state');
errs.push(...p.errs);await p.ctx.close()}
{const p=await open(b,{width:1280,height:900},'en');await p.evaluate(seed);
const M=await p.evaluate(()=>{const bad=dealSane({id:'z',title:'Z',vr:5}),k={id:'K',title:'Oasis',stage:'lead',hist:[]},z={id:'Z',title:'Oasis',stage:'lead',hist:[],vr:{lo:1,hi:2}};S.deals.push(k,z);mergeDeals(k,z);
  let err='';try{const d=S.deals[0];d.vr={lo:'abc',hi:-5};S.cfg.comps.push(null,{ev:'x'});vfRows(d);vfChart(d,'USD');d.value='';vfChart(d,'USD')}catch(e){err=e.message}return{bad:!('vr'in bad),m:k.vr?.hi,err}});
ok(M.bad&&M.m===2&&!M.err,'sanitizer, merge, malformed values '+JSON.stringify(M));errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
