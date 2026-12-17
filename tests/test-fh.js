// fh: learned appetite — sectors / geographies where a party went far, offered tickets, declines for sector or geography;
// ranking in "Who to invite?", profile line and the warning when the record contradicts the declared profile; corrupt data, XSS
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
const seed=()=>{const h=(...a)=>a.map(st=>({st,at:'2026-01-10T10:00:00Z'})),D=(id,sector,geo,ivs,o={})=>S.deals.push({id,title:'Deal '+id,stage:'lost',value:20000000,cur:'USD',hist:[],raise:{target:1},sector,geo,ivs,...o});
  S.clients.push({id:'p1',firstname:'Rami',name:'Fares',company:'Desert Ventures',ints:[]},
    {id:'p2',firstname:'Sami',name:'Aoun',company:'Cedar Fund',ints:[],inv:{min:10000000,max:30000000,cur:'USD',sectors:['Fintech'],geos:['UAE']}},
    {id:'p3',firstname:'Nour',name:'Khalil',company:'Atlas Partners',ints:[],inv:{min:1000000,max:5000000,cur:'USD',sectors:['Real estate']}},
    {id:'p4',firstname:'Hadi',name:'Zein',company:'Zein Holding',ints:[],inv:{min:10000000,max:30000000,cur:'USD',sectors:['Fintech'],geos:['UAE']}});
  D('f1','Fintech','UAE',[{id:'p1',st:'offer',amt:20000000,hist:h('contacted','nda','dataroom','offer')},{id:'p2',st:'declined',dr:{k:'sector'},hist:h('contacted','declined')}]);
  D('f2','Fintech','Saudi Arabia',[{id:'p1',st:'declined',dr:{k:'price'},hist:h('contacted','nda','dataroom','declined')}]);
  D('f3','Logistics','UAE',[{id:'p3',st:'offer',amt:40000000,hist:h('contacted','nda','dataroom','offer')}]);
  D('f4','Fintech','UAE',[{id:'p3',st:'contacted'}]);
  D('fx',5,null,[null,'x',{id:'p1',st:'offer',amt:'abc',hist:'x',dr:'x'}]);
  D('fz','<img src=x onerror=window.__x=1>','<b>geo</b>',[{id:'p3',st:'dataroom',hist:h('contacted','dataroom')}]);
  S.deals.push({id:'T',title:'Target raise',stage:'qualified',value:25000000,cur:'USD',hist:[],raise:{target:1},sector:'Fintech',geo:'UAE',ivs:[]});
  save();render(true)};
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;
await p.evaluate(seed);
const a=await p.evaluate(()=>{const o=apOf(person('p1'));return{sec:o.sec,geo:o.geo,n:o.n,med:o.med,a3:apOf(person('p3')),a2:apOf(person('p2'))}});
ok(a.n===3&&a.sec.Fintech===2&&a.geo.UAE===1&&a.geo['Saudi Arabia']===1,tag+'went far: sectors and geographies counted (declined for price still counts) '+JSON.stringify(a.sec));
ok(a.med===20000000,tag+'offered ticket, corrupt amount ignored');
ok(a.a2.nsec.Fintech===1&&!Object.keys(a.a2.sec).length,tag+'declined for the sector is a negative signal, not engagement');
ok(a.a3.sec.Logistics===1&&!a.a3.sec.Fintech,tag+'just contacted is not engagement');
const L=await p.evaluate(()=>{const l=inviteFor(S.deals.find(d=>d.id==='T'));return l.map(o=>({id:o.c.id,sc:o.sc,why:o.why.join(' | ')}))});
const W=await p.evaluate(()=>({far:t('Went far on {n} {x} deals',{n:2,x:t('Fintech')}),off:t('Offered about {x} before',{x:money(20000000)}),dec:t('Declined {x} before',{x:t('Fintech')})}));
const g=id=>L.find(o=>o.id===id);
ok(g('p1')&&g('p1').why.includes(W.far)&&g('p1').why.includes(W.off),tag+'person without a profile suggested from their record '+(g('p1')||{}).why);
ok(g('p2')&&g('p2').why.includes(W.dec)&&g('p4')&&g('p2').sc<g('p4').sc,tag+'declined the sector before → ranked below the same profile without that record');
ok(L.findIndex(o=>o.id==='p1')<L.findIndex(o=>o.id==='p2'),tag+'record beats declared profile that declined');
ok(await p.evaluate(()=>!apOf(person('p1'),S.deals.find(d=>d.id==='f1')).sec.Fintech||apOf(person('p1'),S.deals.find(d=>d.id==='f1')).sec.Fintech===1),tag+'the deal itself is left out');
// who-inv sheet
await p.evaluate(()=>A['who-inv']({dataset:{id:'T'}}));await p.waitForTimeout(300);
ok(await p.evaluate(w=>$('.sheet').textContent.includes(w),W.far),tag+'reason shown in Who to invite');
let ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe who-inv '+ax.join());ok(await noOverflow(p),tag+'no overflow who-inv');
// profiles
await p.evaluate(()=>{closeSheet();go('people','p3')});await p.waitForTimeout(400);
const P3=await p.evaluate(()=>({l:$('.ap-l')?.textContent||'',w:$('.ap-w')?.textContent||'',nl:t('{x} not in the profile',{x:t('Logistics')}),out:t('offers around {x}, outside the ticket',{x:money(40000000)}),x:!!window.__x,img:!!document.querySelector('.ap-l img')}));
ok(P3.l.includes(await p.evaluate(()=>t('Learned from {n} processes',{n:3}))),tag+'profile line with the number of processes');
ok(P3.w.includes(P3.nl)&&P3.w.includes(P3.out),tag+'warning: sector not in the profile, offers outside the ticket '+P3.w);
ok(!P3.x&&!P3.img&&P3.l.includes('<img'),tag+'sector text escaped');
ax=await axe(p,'.ap-l');ok(!ax.length,tag+'axe profile line '+ax.join());ok(await noOverflow(p),tag+'no overflow profile');
await p.evaluate(()=>go('people','p1'));await p.waitForTimeout(400);
ok(await p.evaluate(()=>!!$('.ap-l')&&!$('.ap-w')),tag+'no declared profile → learned line, no warning');
await p.evaluate(()=>go('people','p4'));await p.waitForTimeout(400);
ok(await p.evaluate(()=>!$('.ap-l')),tag+'no record → no line');
await p.evaluate(()=>go('people','p2'));await p.waitForTimeout(400);
ok(await p.evaluate(()=>($('.ap-w')?.textContent||'').includes(t('declined {x} for the sector',{x:t('Fintech')}))),tag+'warning: declined a sector the profile claims');
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
