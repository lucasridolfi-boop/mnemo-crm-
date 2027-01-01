// audit45 (jf) on jc–je: org chart with numeric ids (uid) and a 12-level chain (every level shown); French amounts
// ("1 500,50", "2,5") and Arabic ones; gifts and away mode fast with 2 000 people and 300 overdue follow-ups (list capped);
// a follow-up with a time keeps it when moved; a gift dated next year counts in that year; dark mode axe and 320 px Arabic
// overflow for the org chart, the gift sheets and away mode
const {chromium}=require('playwright');const {open,axe,noOverflow,ok}=require('./lib');
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of [[{width:1280,height:800},'en'],[{width:320,height:640},'ar']]){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;
// numeric ids and a long chain
const C=await p.evaluate(()=>{S.clients.length=0;S.deals.length=0;const ids=[];for(let i=0;i<12;i++){const id=1000+i;ids.push(id);S.clients.push({id,firstname:'L'+i,name:'Level',role:i?'Manager '+i:'CEO',company:'Deep Co',ints:[],tasks:[],...(i?{rt:String(1000+i-1)}:{})})}
  save();A.company({dataset:{k:'Deep Co'}});const n=document.querySelectorAll('.oc .oc-n').length;const sel=(()=>{A['dm-edit']({dataset:{k:'Deep Co'}});return $('.dm-sh [data-c=oc-rt][data-id="1005"]')?.value})();closeSheet();return{n,sel,rt:!!rtOf(person(1005))}});
ok(C.n===12&&C.sel==='1004'&&C.rt,tag+'numeric ids, 12 levels all shown '+JSON.stringify(C));
// amounts
ok(await p.evaluate(()=>gfAmt('1 500,50')===1500.5&&gfAmt('2,5')===2.5&&gfAmt('1,500')===1500&&gfAmt('1.500,75')===1500.75&&gfAmt('١٬٢٠٠')===1200&&gfAmt('٢٫٥')===2.5&&gfAmt('12,000.50')===12000.5&&gfAmt('abc')===0),tag+'amounts: French, Arabic, English '+await p.evaluate(()=>[gfAmt('1 500,50'),gfAmt('2,5'),gfAmt('1,500'),gfAmt('1.500,75'),gfAmt('12,000.50')].join('|')));
// scale
const T=await p.evaluate(()=>{S.clients.length=0;S.deals.length=0;const td=todayISO();
  for(let i=0;i<2000;i++)S.clients.push({id:'c'+i,firstname:'P'+i,name:'X',city:'Dubai',company:'Co '+(i%200),birthday:'1980-0'+(1+i%9)+'-1'+(i%9),gifts:i%4?[]:[{id:'g'+i,at:agAdd(td,-370),occ:'newyear',what:'Box',amt:100}],ints:[{id:'i'+i,title:'Call',date:agAdd(td,-(i%60))+'T09:00',src:'call'}],tasks:i<300?[{id:'t'+i,title:'Old',due:agAdd(td,-10-i),done:false}]:[]});
  for(let i=0;i<200;i++)S.deals.push({id:'d'+i,title:'D'+i,stage:'lead',value:1,cur:'USD',contactId:'c'+i,closeDate:agAdd(td,3+i%5),hist:[]});save();
  let t0=performance.now();A['aw-open']();$('#aw-from').value=agAdd(td,2);$('#aw-to').value=agAdd(td,9);$('#aw-to').dispatchEvent(new Event('change',{bubbles:true}));const aw=Math.round(performance.now()-t0),rows=document.querySelectorAll('.aw-r').length;closeSheet();
  t0=performance.now();A['gf-open']();const gf=Math.round(performance.now()-t0);closeSheet();t0=performance.now();render(true);const r=Math.round(performance.now()-t0);return{aw,rows,gf,r}});
ok(T.aw<1500&&T.gf<1500&&T.r<2500,tag+'fast with 2 000 people '+JSON.stringify(T));
ok(T.rows<=130,tag+'away list capped, the rest summed up '+T.rows);
// time kept
ok(await p.evaluate(()=>{const td=todayISO(),c=S.clients[500];c.tasks=[{id:'tt',title:'Call at 3',due:agAdd(td,4)+'T15:00',done:false}];AW.from=agAdd(td,2);AW.to=agAdd(td,9);A['aw-open']();AW.from=agAdd(td,2);AW.to=agAdd(td,9);A['aw-mv']({dataset:{id:c.id,t:'tt',k:'after'}});closeSheet();return/T15:00$/.test(c.tasks[0].due)&&c.tasks[0].due.slice(0,10)>agAdd(td,9)}),tag+'a follow-up with a time keeps it');
// gift next year
ok(await p.evaluate(()=>{const c=S.clients[1],y=+todayISO().slice(0,4)+1;c.gifts=[{id:'f',at:y+'-01-05',occ:'other',what:'Pen',amt:80}];return gfYear(c,y)===80&&gfYear(c)===0}),tag+'gift counted in its own year');
// dark + narrow
await p.evaluate(()=>{S.clients.length=60;S.deals.length=10;const P=(id,f,r,x={})=>({id,firstname:f,name:'Dark',role:r,company:'Night Co',ints:[],tasks:[],...x});S.clients.push(P('n1','Ana','CEO'),P('n2','Ben','CFO',{rt:'n1',dm:'dec'}),P('n3','Carl','Analyst',{rt:'n2'}));S.clients[0].gifts=[{id:'z',at:todayISO(),occ:'newyear',what:'Dates',amt:300}];save();render(true);document.documentElement.dataset.theme='dark';document.documentElement.classList.add('dark')});
for(const [run,cls] of [["A.company({dataset:{k:'Night Co'}})",'oc'],["A['dm-edit']({dataset:{k:'Night Co'}})",'dm-sh'],["A['gf-open']()",'gf-lsh'],["A['gf-note']({dataset:{id:S.clients[0].id,b:'p'}})",'gf-sh'],["A['aw-open']()",'aw-sh']]){
  await p.evaluate(run);await p.waitForTimeout(250);const ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe dark '+cls+' '+ax.join());ok(await noOverflow(p),tag+'no overflow '+cls);await p.evaluate(()=>closeSheet())}
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
