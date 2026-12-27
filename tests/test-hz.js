// hz: timer on a mandate — start in the deal's time section, pill on every screen, survives a reload, stop sheet with
// rounded hours (editable), saved as a time entry, moving the timer records the previous one, discard with Undo; and
// removed settings stay removed after a reload (saveCfg no longer merges the old copy back)
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;
await p.evaluate(()=>{S.deals.length=0;delete S.cfg.tmr;saveCfg();const F={kind:'pct',pct:2,hrs:[]};
  S.deals.push({id:'T1',title:'Mandate Alpha',stage:'proposal',value:1e7,hist:[],fee:{...F,hrs:[]}},{id:'T2',title:'Mandate Beta',stage:'proposal',value:1e7,hist:[],fee:{...F,hrs:[]}});save();render(true)});
await p.evaluate(()=>A['deal-edit']({dataset:{id:'T1'}}));await p.waitForTimeout(300);
ok(await p.evaluate(()=>!!$('#fee-T1 [data-a=tm-start]')),tag+'start button in the time section');
await p.evaluate(()=>$('#fee-T1 [data-a=tm-start]').click());await p.waitForTimeout(300);
ok(await p.evaluate(()=>S.cfg.tmr?.id==='T1'&&!!$('#tmr')&&$('#tmr').textContent.includes('Mandate Alpha')&&!!$('#fee-T1 [data-a=tm-stop]')),tag+'timer running: pill and stop button');
// pretend 1 h 37 started, reload
await p.evaluate(()=>{S.cfg.tmr.at=new Date(Date.now()-97*60000).toISOString();saveCfg()});
await p.reload();await p.waitForTimeout(1500);
ok(await p.evaluate(()=>{closeSheet&&closeSheet();go('home');return true})&&await p.evaluate(()=>!!$('#tmr')&&$('#tmr').textContent.includes('1:37')),tag+'survives a reload, shown on other screens');
ok(await noOverflow(p),tag+'no overflow with the pill');
await p.evaluate(()=>$('#tmr').click());await p.waitForTimeout(250);
ok(await p.evaluate(()=>$('#tm-h').value==='1.5'),tag+'stop sheet: rounded to the quarter hour');
let ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe stop sheet '+ax.join());
await p.evaluate(()=>{$('#tm-h').value='1.75';$('#tm-n').value='IM review';A['tm-save']()});await p.waitForTimeout(200);
ok(await p.evaluate(()=>{const h=S.deals.find(d=>d.id==='T1').fee.hrs;window.__dbg=JSON.stringify({h,tm:S.cfg.tmr,p:!!$('#tmr')});return h.length===1&&h[0].h===1.75&&h[0].note==='IM review'&&!S.cfg.tmr&&!$('#tmr')}),tag+'saved as a time entry, pill gone '+await p.evaluate(()=>window.__dbg));
ok(await p.evaluate(()=>!JSON.parse(localStorage.getItem(LS.cfg)).tmr),tag+'timer removed from storage');
// move the timer
const M=await p.evaluate(()=>{S.cfg.tmr={id:'T1',at:new Date(Date.now()-40*60000).toISOString()};saveCfg();A['tm-start']({dataset:{id:'T2'}});return{tm:S.cfg.tmr.id,h:S.deals.find(d=>d.id==='T1').fee.hrs.map(x=>x.h).join()}});
ok(M.tm==='T2'&&M.h==='1.75,0.75',tag+'moving the timer records the previous one '+JSON.stringify(M));
ok(await p.evaluate(()=>{A['tm-stop']();A['tm-drop']();const g=!S.cfg.tmr;$('#toast button').click();return g&&S.cfg.tmr?.id==='T2'}),tag+'discard, Undo');
ok(await p.evaluate(()=>{S.cfg.tmr={id:'gone',at:new Date().toISOString()};tmPill();return!$('#tmr')}),tag+'timer on a deleted deal is ignored');
await p.evaluate(()=>{delete S.cfg.tmr;saveCfg();S.cfg.feeGoal=500000;saveCfg();delete S.cfg.feeGoal;saveCfg()});await p.reload();await p.waitForTimeout(1200);
ok(await p.evaluate(()=>S.cfg.feeGoal===undefined&&!!S.cfg.lang),tag+'removed target stays removed after a reload, other settings kept');
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
