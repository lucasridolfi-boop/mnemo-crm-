// io: deal health — active (recent exchange, a party moved, next step), slowing (no exchange for 30 days, no next
// step), stalled (no exchange, long in stage, overdue step), won/lost ignored, reasons in words, suggested action
// (overdue step first, then get back to the client), deal card chip, deal sheet line, Today list sorted by score with
// "In 7 days" (Undo), injection, axe, overflow, 0 JS errors
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;
await p.evaluate(()=>{S.clients.length=0;S.deals.length=0;const td=todayISO(),X='<img src=x onerror="window.__x=1">',ago=n=>new Date(Date.now()-n*864e5).toISOString();
  const ev=n=>[{id:uid(),title:'Call',date:agAdd(td,-n)+'T10:00',src:'call',tr:'',sum:''}];
  S.clients.push({id:'a',firstname:'Amal',name:'Active',ints:ev(3),tasks:[{id:'t',title:'Send model',due:agAdd(td,2)}]},{id:'p',firstname:'Pia',name:'Party',ints:ev(4),tasks:[]},
    {id:'s',firstname:'Sami',name:'Slow',ints:ev(30),tasks:[]},{id:'z',firstname:'Zed',name:'Stop'+X,ints:[],tasks:[]});
  S.deals.push({id:'A1',title:'Active deal',stage:'proposal',stageAt:ago(5),value:1e6,cur:'USD',contactId:'a',hist:[],ivs:[{id:'p',st:'nda',hist:[{st:'nda',at:ago(4)}]}]},
    {id:'S1',title:'Slow deal',stage:'proposal',stageAt:ago(10),value:2e6,cur:'USD',contactId:'s',hist:[]},
    {id:'Z1',title:'Stopped '+X,stage:'proposal',stageAt:ago(200),value:3e6,cur:'USD',contactId:'z',hist:[],check:[{id:'c1',title:'Sign SPA',due:agAdd(td,-5)}]},
    {id:'W1',title:'Won',stage:'won',stageAt:ago(400),value:1,cur:'USD',contactId:'z',hist:[]});save();go('home')});
await p.waitForTimeout(500);
const H=await p.evaluate(()=>Object.fromEntries(S.deals.map(d=>[d.id,hlOf(d)&&{lv:hlOf(d).lv,why:hlOf(d).why,act:hlOf(d).act?.k}])));
ok(H.A1.lv==='ok'&&H.S1.lv==='slow'&&H.Z1.lv==='stop'&&H.W1===null,tag+'levels '+JSON.stringify([H.A1.lv,H.S1.lv,H.Z1.lv]));
ok(H.S1.why.some(w=>/29|30/.test(w))&&H.S1.act==='call'&&H.Z1.act==='step'&&H.Z1.why.length>=3,tag+'reasons and actions '+JSON.stringify([H.S1,H.Z1.act]));
const T=await p.evaluate(()=>({rows:[...document.querySelectorAll('.hl-r b')].map(x=>x.textContent),btn:!!document.querySelector('.hl-r [data-a=draft][data-id="s"]')}));
ok(T.rows.length===2&&T.rows[0].startsWith('Stopped')&&T.btn,tag+'Today list: stalled first, slowing with Get back button '+JSON.stringify(T.rows));
ok(await p.evaluate(()=>!window.__x&&!document.querySelector('img[src=x]')),tag+'no injection on Today');
let ax=await axe(p,'#view');ok(!ax.length,tag+'axe Today '+ax.join());ok(await noOverflow(p),tag+'no overflow Today');
// snooze
ok(await p.evaluate(()=>{document.querySelector('.hl-r [data-a=hl-snz][data-id="S1"]').click();const hid=!document.querySelector('.hl-r [data-a=hl-snz][data-id="S1"]')&&S.deals[1].hlSnz>todayISO();$('#toast button')?.click();return hid&&!S.deals[1].hlSnz&&!!document.querySelector('.hl-r [data-a=hl-snz][data-id="S1"]')}),tag+'In 7 days hides, Undo restores');
// deal sheet and cards
ok(await p.evaluate(()=>{A['deal-edit']({dataset:{id:'Z1'}});const l=$('.sheet .hl-l');return!!l&&l.classList.contains('hl-stop')&&l.textContent.includes(t('Stalled'))}),tag+'deal sheet line');
ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe deal sheet '+ax.join());
ok(await p.evaluate(()=>{A['deal-edit']({dataset:{id:'A1'}});const l=$('.sheet .hl-l');return l.classList.contains('hl-ok')&&l.textContent.includes(t('1 party moved in the last 3 weeks'))}),tag+'active deal line with the party that moved');
await p.evaluate(()=>{closeSheet();go('deals')});await p.waitForTimeout(500);
const C=await p.evaluate(()=>({n:document.querySelectorAll('.card.deal .hl-c').length,won:[...document.querySelectorAll('.card.deal')].some(x=>x.textContent.includes('Won')&&x.querySelector('.hl-c'))}));
ok(C.n===2&&!C.won,tag+'chips on slowing and stalled cards only '+JSON.stringify(C));
ax=await axe(p,'#view');ok(!ax.length,tag+'axe deals '+ax.join());
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
