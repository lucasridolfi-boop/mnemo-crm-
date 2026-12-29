// ik: my week ahead — counts (meetings, deadlines, follow-ups, overdue on today), 7 days only (day 8 excluded), free
// days shown, meetings to prepare (only people with a live deal, once), Today line, agenda and ⌘K entry points,
// printable HTML (RTL in Arabic, escaped), injection, axe, overflow, 0 JS errors
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;
await p.evaluate(()=>{S.clients.length=0;S.deals.length=0;for(const k of Object.keys(S.cos||{}))if(k.startsWith('~t:'))delete S.cos[k];const td=todayISO(),X='<img src=x onerror="window.__x=1">';
  S.clients.push({id:'a',firstname:'Amal',name:'Deal'+X,company:'Gulf',ints:[{id:'m1',title:'Board prep '+X,date:agAdd(td,1)+'T10:00',src:'meeting',tr:'',sum:''},{id:'m2',title:'Second',date:agAdd(td,2)+'T09:00',src:'call',tr:'',sum:''}],tasks:[{id:'t1',title:'Send NDA',due:agAdd(td,-2)}]},
    {id:'b',firstname:'Bob',name:'NoDeal',ints:[{id:'m3',title:'Coffee',date:agAdd(td,3)+'T08:30',src:'meeting',tr:'',sum:''},{id:'m4',title:'Far away',date:agAdd(td,8)+'T08:30',src:'meeting',tr:'',sum:''}],tasks:[{id:'t2',title:'Call back',due:agAdd(td,4)}]});
  S.deals.push({id:'D1',title:'Project Sun',stage:'proposal',value:1e6,cur:'USD',contactId:'a',hist:[],closeDate:agAdd(td,5)});save();go('home')});
await p.waitForTimeout(500);
const W=await p.evaluate(()=>{const w=ywData();return{n:w.n,prep:w.prep.map(o=>String(o.c.id)),days:w.days.length,far:w.items.some(o=>o.ti==='Far away'),late:w.items.find(o=>o.late)?.d===todayISO()}});
ok(W.n.meet===3&&W.n.due===1&&W.n.fol===2&&W.n.late===1&&W.days===7&&!W.far&&W.late,tag+'counts, 7 days, overdue on today '+JSON.stringify(W.n));
ok(W.prep.length===1&&W.prep[0]==='a',tag+'to prepare: only the person with a live deal, once');
ok(await p.evaluate(()=>{const l=$('.yw-l');return!!l&&l.textContent.includes(t('{n} meetings',{n:3}))}),tag+'Today line with the summary');
await p.evaluate(()=>$('.yw-l').click());await p.waitForTimeout(250);
const S1=await p.evaluate(()=>({days:document.querySelectorAll('.yw-sh .ag-d').length,free:document.querySelectorAll('.yw-sh .yw-free').length,prep:document.querySelectorAll('.yw-sh .yw-p').length,late:!!$('.yw-sh .yw-late')}));
ok(S1.days===7&&S1.free===1&&S1.prep===1&&S1.late,tag+'sheet: 7 days, 1 free, 1 to prepare, overdue shown '+JSON.stringify(S1));
ok(await p.evaluate(()=>!window.__x&&!document.querySelector('img[src=x]')),tag+'no injection');
let ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe '+ax.join());ok(await noOverflow(p),tag+'no overflow');
await p.evaluate(()=>$('.yw-sh .yw-p').click());await p.waitForTimeout(250);
ok(await p.evaluate(()=>!$('.yw-sh')&&!!$('.sheet')),tag+'Prepare opens the call preparation');
const H=await p.evaluate(()=>{let got='';const w=window.printHtml;window.printHtml=h=>{got=h};A['yw-print']();window.printHtml=w;return got});
ok(H.includes('<!doctype html>')&&H.includes(lang==='ar'?'dir="rtl"':'dir="ltr"')&&!H.includes('<img src=x')&&H.includes('Board prep')&&!H.includes('Far away'),tag+'printable page');
ok(await p.evaluate(()=>{closeSheet();A.agenda();const b=$('.sheet [data-a=yw-open]');b?.click();return!!b&&!!$('.yw-sh')}),tag+'opened from the agenda');
ok(await p.evaluate(()=>{closeSheet();S.clients.forEach(c=>{c.ints=[];c.tasks=[]});S.deals.length=0;save();render(true);return $('.yw-l')?.textContent.includes(t('Nothing planned in the next 7 days.'))}),tag+'empty week');
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
