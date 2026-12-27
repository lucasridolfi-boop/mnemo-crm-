// hy: pitches — record competitors, date, fee and outcome (lost: who won it and why), signed engagement letter counts
// as won, presentation in the agenda, stats (win rate, by sector, by introducer, lost to, why), Deals header button,
// remove with Undo, sanitizer and merge, axe, overflow, 0 JS errors
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;
await p.evaluate(()=>{S.deals.length=0;S.clients.length=0;const td=todayISO();
  S.clients.push({id:'r1',firstname:'Rami',name:'Referrer',ints:[],tasks:[]},{id:'k1',firstname:'Kim',name:'Client',ints:[],tasks:[]});
  const D=(id,sec,by,pz,extra={})=>({id,title:'Mandate '+id,stage:'proposal',value:1e7,contactId:'k1',sector:sec,by,hist:[],pz,...extra});
  S.deals.push(D('P1','Healthcare','r1',{comp:'Rothschild, Lazard',at:agAdd(td,3),fee:'2 %'}),D('P2','Healthcare','r1',{comp:'Lazard',res:'lost',vs:'Lazard',why:'fee'}),
    D('P3','Logistics','',{comp:'Lazard, Moelis',res:'won'}),D('P4','Logistics','r1',{comp:'Moelis'},{eng:{signed:agAdd(td,-2)}}),D('P5','Logistics','',{comp:'Lazard',res:'lost',vs:'Lazard',why:'rel'}),{id:'N',title:'No pitch',stage:'proposal',value:1,hist:[]});
  save();render(true)});
const St=await p.evaluate(()=>{const s=pzStats(S.deals);return{n:s.n,dec:s.dec,won:s.won,open:s.open.map(d=>d.id).join(),sec:s.sec.map(o=>o.k+':'+o.w+'/'+o.n).join(),by:s.by.map(o=>o.k+':'+o.w+'/'+o.n).join(),vs:s.vs.map(x=>x.join(':')).join(),why:s.why.map(x=>x.join(':')).join()}});
ok(St.n===5&&St.dec===4&&St.won===2&&St.open==='P1',tag+'counts, signed engagement letter = won '+JSON.stringify(St));
ok(St.sec==='Logistics:2/3,Healthcare:0/1'&&St.by==='Rami Referrer:1/2'&&St.vs==='Lazard:2'&&St.why.split(',').sort().join()==='fee:1,rel:1',tag+'by sector, introducer, lost to, why');
ok(await p.evaluate(()=>agItems(todayISO(),agAdd(todayISO(),7)).filter(o=>o.k==='pz').map(o=>o.deal.id+':'+o.d).join()==='P1:'+agAdd(todayISO(),3)),tag+'presentation in the agenda (pending only)');
await p.evaluate(()=>go('deals'));await p.waitForTimeout(300);
ok(await p.evaluate(()=>$('[data-a=pz-st]')?.textContent.includes(t('{w} of {n} won',{w:2,n:4}))),tag+'Deals header button');
await p.evaluate(()=>$('[data-a=pz-st]').click());await p.waitForTimeout(250);
ok(await p.evaluate(()=>$('.pz-st-sh .co-stats b').textContent==='50 %'&&document.querySelectorAll('.pz-st-sh .rm-h').length===5),tag+'stats sheet');
let ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe stats '+ax.join());ok(await noOverflow(p),tag+'no overflow stats');
// edit in the deal sheet
await p.evaluate(()=>{closeSheet();A['deal-edit']({dataset:{id:'N'}})});await p.waitForTimeout(200);
ok(await p.evaluate(()=>$('.sheet [data-a=pz-open]')?.textContent.includes(t('Pitch in competition'))),tag+'deal without pitch: offer to record one');
await p.evaluate(()=>$('.sheet [data-a=pz-open]').click());await p.waitForTimeout(200);
ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe form '+ax.join());ok(await noOverflow(p),tag+'no overflow form');
const F=await p.evaluate(()=>{$('#pz-c').value='Lazard, Evercore';$('#pz-c').dispatchEvent(new Event('input',{bubbles:true}));$('#pz-at').value=agAdd(todayISO(),5);$('#pz-f').value='1.5 %';const lost=document.querySelector('[name=pz-r][value=lost]');lost.checked=true;lost.dispatchEvent(new Event('change',{bubbles:true}));
  const shown=!$('#pz-lost').hidden,opts=[...$('#pz-vs').options].map(o=>o.textContent).join();$('#pz-vs').value='Evercore';$('#pz-why').value='trk';$('#pz-n').value='Bigger team';A['pz-save']({dataset:{id:'N'}});const z=S.deals.find(d=>d.id==='N').pz;return{shown,opts,z:JSON.stringify(z),btn:$('.sheet [data-a=pz-open]')?.textContent}});
ok(F.shown&&F.opts==='—,Lazard,Evercore'&&/"res":"lost","vs":"Evercore","why":"trk","note":"Bigger team"/.test(F.z)&&F.btn.includes(await p.evaluate(()=>t('Pitch lost'))),tag+'form: lost to, reason, saved '+JSON.stringify(F));
ok(await p.evaluate(()=>{A['pz-del']({dataset:{id:'N'}});const g=!S.deals.find(d=>d.id==='N').pz;$('#toast button').click();return g&&!!S.deals.find(d=>d.id==='N').pz}),tag+'not a pitch, Undo');
ok(await p.evaluate(()=>{const a=dealSane({id:'z',title:'x',pz:'bad'});const k={id:'1',title:'a',hist:[]},dr={id:'1',title:'a',hist:[],pz:{res:'won'}};mergeDeals(k,dr);return!('pz' in a)&&k.pz?.res==='won'}),tag+'sanitizer and merge');
await p.evaluate(()=>closeSheet());
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
