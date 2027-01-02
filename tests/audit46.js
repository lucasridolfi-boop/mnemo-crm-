// audit46 (jj) on jg–ji: merging two duplicates keeps a person's place on a guest list (and their answer); a translation
// that comes back after the draft was closed and another person's draft opened does not land in it; chase message for a
// deal without client; guest seats typed in Arabic digits; 2 000 people: guest suggestions and Today fast; dark mode axe
// and 320 px Arabic overflow for the event, its invitation, the translate sheet and the chase message
const {chromium}=require('playwright');const {open,axe,noOverflow,ok}=require('./lib');
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of [[{width:1280,height:800},'en'],[{width:320,height:640},'ar']]){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;
// merge keeps the guest
const M=await p.evaluate(()=>{S.clients.length=0;for(const k of Object.keys(S.cos))if(k.startsWith('~h:'))delete S.cos[k];
  S.clients.push({id:'k1',firstname:'Karim',name:'One',ints:[],tasks:[]},{id:'k2',firstname:'Karim',name:'One',ints:[],tasks:[]},{id:'z',firstname:'Zed',name:'Z',ints:[],tasks:[]});
  hvPut('~h:1','Dinner',{kind:'dinner',at:agAdd(todayISO(),3)+'T20:00',g:[{id:'k2',st:'yes'},{id:'z',st:'inv'}]});hvPut('~h:2','Lunch',{kind:'lunch',at:agAdd(todayISO(),5)+'T13:00',g:[{id:'k1',st:'maybe'},{id:'k2',st:'yes'}]});
  mergePeople(person('k1'),person('k2'));S.clients=S.clients.filter(c=>c.id!=='k2');const a=hvOf('~h:1').g.map(g=>g.id+':'+g.st).join(),b2=hvOf('~h:2').g.map(g=>g.id+':'+g.st).join();return{a,b:b2}});
ok(M.a==='k1:yes,z:inv'&&M.b==='k1:yes',tag+'merge keeps the guest and the best answer, no duplicate '+JSON.stringify(M));
// stale translation
const T=await p.evaluate(async()=>{S.clients.push({id:'p1',firstname:'Pia',name:'A',ints:[],tasks:[]},{id:'p2',firstname:'Quinn',name:'B',ints:[],tasks:[]});
  let res;window.ai=()=>new Promise(r=>{res=r});MSG.id='p1';MSG.ai='Dear Pia, thanks.';MSG.pick='ai';draftSheet();const pr=A['tr-draft']({dataset:{k:'fr'},classList:{add(){},remove(){}}});
  closeSheet();MSG.id='p2';MSG.ai='Dear Quinn, see you Monday.';MSG.pick='ai';draftSheet();res('Chère Pia, merci.');await pr;return $('#draft-t').value});
ok(T==='Dear Quinn, see you Monday.',tag+'late translation does not land in another draft '+T);
// chase without client
ok(await p.evaluate(()=>{S.deals.length=0;S.deals.push({id:'x',title:'Orphan',stage:'dd',hist:[],docs:[{id:1,cat:'fin',txt:'Accounts',st:'req'}]});const v=dcChaseTxt(S.deals[0]);return!/\{|undefined|null/.test(v)&&v.includes('Accounts')}),tag+'chase text without a client');
// Arabic seats
ok(await p.evaluate(()=>{hvSheet('~h:1');const el=$('.hv-f [data-f=seats]');el.value='١٢';el.dispatchEvent(new Event('change',{bubbles:true}));const s=hvOf('~h:1').seats;closeSheet();return s===12}),tag+'seats in Arabic digits');
// scale
const P=await p.evaluate(()=>{const td=todayISO();for(let i=0;i<2000;i++)S.clients.push({id:'c'+i,firstname:'P'+i,name:'X',city:i%2?'Dubai':'Paris',company:'Co '+(i%300),ints:[{id:'i'+i,title:'Call',date:agAdd(td,-(i%40))+'T09:00',src:'call'}],tasks:[]});save();
  let t0=performance.now();hvSheet('~h:1');const s=Math.round(performance.now()-t0);closeSheet();t0=performance.now();render(true);return{s,r:Math.round(performance.now()-t0)}});
ok(P.s<800&&P.r<2500,tag+'fast with 2 000 people '+JSON.stringify(P));
// dark + narrow
await p.evaluate(()=>{S.clients.length=40;S.clients.push({id:'k1',firstname:'Karim',name:'One',email:'k@x.com',ints:[],tasks:[]});hvPut('~h:1','Iftar',{kind:'iftar',at:agAdd(todayISO(),3)+'T18:15',place:'Zuma',seats:10,g:[{id:'k1',st:'yes'},{id:S.clients[0].id,st:''}]});
  S.deals.length=0;S.deals.push({id:'x',title:'Project Lynx',sector:'Healthcare',stage:'dd',contactId:'k1',hist:[],docs:[{id:1,cat:'fin',txt:'Accounts',who:'CFO',st:'req'}]});save();render(true);document.documentElement.dataset.theme='dark';document.documentElement.classList.add('dark')});
for(const [run,cls] of [["hvSheet('~h:1')",'hv-sh'],["hvMsg(hvOf('~h:1'),'inv')",'hv-msh'],["A['tr-open']()",'tr-sh'],["dcChase(S.deals[0])",'dc-csh'],["dcSheet(S.deals[0])",'dc-sh']]){
  await p.evaluate(run);await p.waitForTimeout(250);const ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe dark '+cls+' '+ax.join());ok(await noOverflow(p),tag+'no overflow '+cls);await p.evaluate(()=>closeSheet())}
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
