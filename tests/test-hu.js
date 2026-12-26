// hu: relations map of a company — insiders by strength, people who know an insider (links), alumni from job-change
// notes in EN/FR/AR, mentions in notes (whole name only, confidential notes never read), LinkedIn connections, best way
// in, warm path with "Ask for an introduction", entry from target companies and the company page, empty state, axe
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;
await p.evaluate(()=>{S.deals.length=0;S.clients.length=0;S.li=[];const D=n=>new Date(Date.now()-n*864e5).toISOString().slice(0,16);
  const many=n=>Array.from({length:n},(_,i)=>({id:'x'+i+Math.random(),src:'meeting',title:'Catch-up',date:D(3+i*5)}));
  S.clients.push({id:'i1',firstname:'Ines',name:'Inside',company:'Nile Valley Foods',role:'CFO',ints:[],tasks:[]},
    {id:'b1',firstname:'Bilal',name:'Bridge',company:'Gulf Bank',ints:many(12),tasks:[]},
    {id:'a1',firstname:'Amal',name:'Alumna',company:'Desert Capital',ints:[...many(6),{id:'mv',src:'note',title:'Job change',date:D(40),tr:'Passé de Nile Valley Foods à Desert Capital'}],tasks:[]},
    {id:'a2',firstname:'Adel',name:'Arabic',company:'Oasis',ints:[{id:'mv2',src:'note',title:'تغيير وظيفة',date:D(50),tr:'انتقل من Nile Valley Foods إلى Oasis'}],tasks:[]},
    {id:'m1',firstname:'Maya',name:'Mention',ints:[{id:'n1',src:'note',title:'Dinner',date:D(10),tr:'Met the founder of Nile Valley Foods, keen to talk'}],tasks:[]},
    {id:'c1',firstname:'Cora',name:'Conf',ints:[{id:'n2',src:'note',title:'Secret',date:D(9),tr:'Nile Valley Foods may sell soon',conf:true}],tasks:[]},
    {id:'f1',firstname:'Fred',name:'Foodstuff',ints:[{id:'n3',src:'note',title:'Other',date:D(9),tr:'Nile Valley Foodstuffs trading is another firm'}],tasks:[]});
  linkPeople(person('b1'),'i1','','manual');
  S.li=[{f:'Lina',l:'Linked',co:'Nile Valley Foods',pos:'Head of Strategy'},{f:'Other',l:'Person',co:'Elsewhere',pos:''}];save();render(true)});
const R=await p.evaluate(()=>{const r=rmData('Nile Valley Foods');return{ins:r.inside.map(c=>c.id).join(),br:r.br.map(o=>o.c.id+'>'+o.to.id).join(),al:r.alumni.map(o=>o.c.id).sort().join(),mn:r.ment.map(o=>o.c.id).join(),li:r.li.length,best:r.best&&r.best.w+':'+r.best.c.id,path:r.path?r.path.chain.map(c=>c.id).join('>'):''}});
ok(R.ins==='i1'&&R.br==='b1>i1',tag+'insiders and people who know them '+JSON.stringify(R));
ok(R.al==='a1,a2',tag+'alumni from job-change notes (FR, AR)');
ok(R.mn==='m1',tag+'mentions: whole name only, confidential notes never read');
ok(R.li===1,tag+'LinkedIn connections at the company');
ok(R.best==='br:b1'&&R.path==='b1>i1',tag+'best way in and warm path');
await p.evaluate(()=>A['rm-open']({dataset:{k:'Nile Valley Foods'}}));await p.waitForTimeout(250);
const U=await p.evaluate(()=>({h:[...document.querySelectorAll('.rm-sh .rm-h')].length,rows:document.querySelectorAll('.rm-sh .rm-l li').length,in:$('.rm-sh .co-in')?.textContent.includes('Bilal'),reach:!!$('.rm-sh [data-a=reach]'),secret:document.querySelector('.rm-sh').textContent.includes('may sell')}));
ok(U.h===5&&U.rows===6&&U.in&&U.reach&&!U.secret,tag+'sheet sections '+JSON.stringify(U));
let ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe '+ax.join());ok(await noOverflow(p),tag+'no overflow');
ok(await p.evaluate(()=>{$('.rm-sh .rm-p[data-id=i1]').click();return!$('#scrim').classList.contains('on')||!$('.rm-sh')}),tag+'a row opens the person');
ok(await p.evaluate(()=>{A['rm-open']({dataset:{k:'Unknown Holdings'}});return!!$('.rm-sh')&&document.querySelectorAll('.rm-sh .rm-l li').length===0&&$('.rm-sh .hint').textContent.length>20}),tag+'empty state');
ok(await p.evaluate(()=>{closeSheet();tgPut('Nile Valley Foods',{sec:'',geo:'',st:'watch'});A['tg-open']();const b=$('.tg-sh [data-a=rm-open]');return!!b&&b.dataset.k==='Nile Valley Foods'}),tag+'entry from target companies');
ok(await p.evaluate(()=>{closeSheet();A.company({dataset:{k:'Nile Valley Foods'}});return!!$('.sheet [data-a=rm-open]')}),tag+'entry from the company page');
await p.evaluate(()=>closeSheet());
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
