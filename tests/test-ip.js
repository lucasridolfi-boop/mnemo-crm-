// ip: closing anniversaries — client and counterparty (single bidder) of a deal won 1 and 2 years ago, window from
// 7 days before to 14 days after (outside ignored), do-not-contact left out, "Done" with Undo, writing records the year
// (message sent), next year asked again, raise without mandate type → investors who offered, agenda and week ahead,
// first year shown as the 12-month check-in while it is pending, won lines gone from "On this day", sanitizer, merges, injection, axe, overflow, 0 JS errors
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;
await p.evaluate(()=>{S.clients.length=0;S.deals.length=0;for(const k of Object.keys(S.cos||{}))if(k.startsWith('~t:'))delete S.cos[k];const X='<img src=x onerror="window.__x=1">';
  const yAgo=(y,dd)=>{const d=new Date();d.setUTCFullYear(d.getUTCFullYear()-y);d.setUTCDate(d.getUTCDate()+dd);return d.toISOString()};
  S.clients.push({id:'c',firstname:'Cleo',name:'Client'+X,ints:[],tasks:[]},{id:'b',firstname:'Bilal',name:'Buyer',ints:[],tasks:[]},{id:'x',firstname:'Xena',name:'Dnc',ints:[],tasks:[],dnc:{why:'asked'}},
    {id:'i1',firstname:'Ines',name:'Inv',ints:[],tasks:[]},{id:'i2',firstname:'Ivan',name:'Inv2',ints:[],tasks:[]},{id:'f',firstname:'Far',name:'Away',ints:[],tasks:[]});
  S.deals.push({id:'W1',title:'Project Palm '+X,mandate:'sell',stage:'won',stageAt:yAgo(1,3),value:1,cur:'USD',contactId:'c',hist:[],ivs:[{id:'b',st:'offer',hist:[]},{id:'z',st:'declined',hist:[]}]},
    {id:'W2',title:'Old deal',mandate:'sell',stage:'won',stageAt:yAgo(2,-10),value:1,cur:'USD',contactId:'x',hist:[]},
    {id:'W3',title:'Raise won',stage:'won',stageAt:yAgo(2,-2),value:1,cur:'USD',contactId:'f',hist:[],raise:{target:1},ivs:[{id:'i1',st:'offer',hist:[]},{id:'i2',st:'offer',hist:[]}]},
    {id:'W4',title:'Too far',mandate:'sell',stage:'won',stageAt:yAgo(1,30),value:1,cur:'USD',contactId:'f',hist:[]},
    {id:'W5',title:'This year',mandate:'sell',stage:'won',stageAt:yAgo(0,-3),value:1,cur:'USD',contactId:'f',hist:[]},
    {id:'W6',title:'Check-in pending',mandate:'sell',stage:'won',stageAt:yAgo(1,-2),value:1,cur:'USD',contactId:'i1',hist:[]});save();go('home')});
await p.waitForTimeout(500);
const L=await p.evaluate(()=>anvItems().map(o=>o.d.id+':'+o.c.id+':'+o.n+':'+o.diff).sort());
ok(L.length===5&&L.some(x=>x.startsWith('W1:c:1:3'))&&L.some(x=>x.startsWith('W1:b:1'))&&L.some(x=>x.startsWith('W3:i1:2'))&&L.some(x=>x.startsWith('W3:i2:2'))&&L.some(x=>x.startsWith('W3:f:2'))&&!L.some(x=>x.startsWith('W6')),tag+'client, counterparty, raise investors; dnc, too far, this-year and pending 12-month check-in left out '+JSON.stringify(L));
const T=await p.evaluate(()=>({rows:document.querySelectorAll('.anv-r').length,otd:[...document.querySelectorAll('.section h2')].some(h=>h.textContent===t('On this day'))&&document.body.innerHTML.includes('data-why="anniv"')&&!document.querySelector('.anv-r [data-why=anniv]')}));
ok(T.rows===5&&!T.otd,tag+'Today section, no won line left in On this day');
ok(await p.evaluate(()=>!window.__x&&!document.querySelector('img[src=x]')),tag+'no injection');
let ax=await axe(p,'#view');ok(!ax.length,tag+'axe Today '+ax.join());ok(await noOverflow(p),tag+'no overflow Today');
// done + undo
ok(await p.evaluate(()=>{document.querySelector('.anv-r [data-a=anv-done][data-p="b"]').click();const gone=!anvItems().some(o=>o.c.id==='b')&&S.deals[0].anv.b===1;$('#toast button')?.click();return gone&&anvItems().some(o=>o.c.id==='b')}),tag+'Done hides, Undo restores');
// write records the year
const W=await p.evaluate(async()=>{const w=window.ai;window.ai=async()=>'Happy anniversary!';await A.draft({dataset:{id:'c',why:'anniv',deal:'W1',years:'1'}});window.ai=w;await new Promise(r=>setTimeout(r,200));const txt=$('#draft-t')?.value;
  const cp=navigator.clipboard.writeText;navigator.clipboard.writeText=async()=>{};A['draft-copy']();await new Promise(r=>setTimeout(r,300));navigator.clipboard.writeText=cp;return{txt,anv:S.deals[0].anv?.c,left:anvItems().some(o=>o.c.id==='c')}});
ok(W.txt==='Happy anniversary!'&&W.anv===1&&!W.left,tag+'message sent records the year '+JSON.stringify(W));
ok(await p.evaluate(()=>{const d=S.deals[0];d.stageAt=new Date(new Date(d.stageAt).setUTCFullYear(new Date(d.stageAt).getUTCFullYear()-1)).toISOString();const again=anvItems().some(o=>o.c.id==='c'&&o.n===2);d.stageAt=new Date(new Date(d.stageAt).setUTCFullYear(new Date(d.stageAt).getUTCFullYear()+1)).toISOString();return again}),tag+'asked again the next year');
// agenda + week ahead
const AG=await p.evaluate(()=>{const td=todayISO(),l=agItems(agAdd(td,-1),agAdd(td,6)).filter(o=>o.k==='anv');return{n:l.map(o=>o.deal.id).sort().join(),yw:ywData().items.filter(o=>o.k==='anv').length}});
ok(AG.n==='W1'&&AG.yw===1,tag+'agenda and week ahead '+JSON.stringify(AG));
ok(await p.evaluate(()=>{const a=dealSane({id:'z',title:'x',anv:'bad'});const k={id:'1',title:'a',hist:[]},dr={id:'1',title:'a',hist:[],anv:{c:1}};mergeDeals(k,dr);
  const p1={id:'m1',firstname:'M',ints:[],tasks:[]},p2={id:'m2',firstname:'M',ints:[],tasks:[]};S.clients.push(p1,p2);S.deals[0].anv={...S.deals[0].anv,m2:1};mergePeople(p1,p2);return!('anv' in a)&&k.anv?.c===1&&S.deals[0].anv.m1===1&&!S.deals[0].anv.m2}),tag+'sanitizer and merges');
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
