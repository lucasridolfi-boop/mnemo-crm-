// audit41 (im) on ii–il: merging two people moves data room sends, teaser and process-letter dates to the kept record
// (kept entry wins); data room counts ignore deleted people; network watch ticks only people named in full (company
// hits unticked), regex characters in names; who-decides block hidden on a company of one with no deal, roles after a
// merge; week ahead with a deleted person in a task, dark mode axe and 320 px Arabic for yw-sh / vd-sh / vl-sh / dm-sh
const {chromium}=require('playwright');const {open,axe,noOverflow,ok}=require('./lib');
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of [[{width:1280,height:800},'fr'],[{width:320,height:640},'ar']]){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;
await p.evaluate(()=>{S.clients.length=0;S.deals.length=0;for(const k of Object.keys(S.cos||{}))if(k.startsWith('~t:'))delete S.cos[k];const td=todayISO();
  S.clients.push({id:'k',firstname:'Kim',name:'Client',company:'Gulf',ints:[],tasks:[{id:'t1',title:'Call',due:agAdd(td,1)}]},{id:'a',firstname:'Ali',name:'Keep',company:'Gulf',ints:[],tasks:[]},{id:'a2',firstname:'Ali',name:'Keep',company:'Gulf',dm:'dec',ints:[],tasks:[]},
    {id:'r',firstname:'J.',name:'(Bob) Smith+',ints:[],tasks:[]});
  S.deals.push({id:'D1',title:'Project Sun',mandate:'sell',stage:'proposal',value:1e6,cur:'USD',contactId:'k',hist:[],raise:{target:1},ivs:[{id:'a',st:'nda',hist:[]},{id:'a2',st:'dataroom',hist:[]}],
    tzSent:{a2:'2026-12-01'},pl:{a:'2026-12-05',a2:'2026-12-02'},vd:{docs:[{id:'q',name:'IM',ver:1,nda:true,at:'2026-12-01',to:{a2:{at:'2026-12-03',ver:1,seen:''},gone:{at:'2026-12-03',ver:1,seen:''}}}]}});save();render(true)});
// data room counts ignore deleted people
await p.evaluate(()=>A['vd-open']({dataset:{id:'D1'}}));await p.waitForTimeout(200);
ok(await p.evaluate(()=>$('.vd-sh .vd-h').textContent.includes(t('sent to 1 party'))),tag+'data room count ignores a deleted person');
// merge
const M=await p.evaluate(()=>{closeSheet();const d=S.deals[0];mergePeople(person('a'),person('a2'));const doc=vdOf(d)[0];return{to:Object.keys(doc.to).sort().join(),tz:JSON.stringify(d.tzSent),pl:JSON.stringify(d.pl),dm:person('a').dm,ivs:ivsOf(d).length}});
ok(M.to==='a,gone'&&M.tz==='{"a":"2026-12-01"}'&&M.pl==='{"a":"2026-12-05"}'&&M.dm==='dec'&&M.ivs===1,tag+'merge moves sends, teaser and letter dates, role '+JSON.stringify(M));
// network watch
const W=await p.evaluate(()=>{A.watch();$('#vl-t').value='Gulf region update: J. (Bob) Smith+ joins the board. Ali Keep comments on the Gulf market.';A['vl-find']();return{ids:VL.hits.map(h=>String(h.c.id)+':'+h.why).join(),chk:[...document.querySelectorAll('[data-vl]')].map(x=>x.dataset.vl+':'+x.checked).join()}});
ok(W.ids.startsWith('r:named')||W.ids.includes('r:named'),tag+'regex characters in a name '+W.ids);
ok(W.chk.includes('r:true')&&W.chk.includes('a:true')&&W.chk.includes('k:false'),tag+'company-only hits unticked '+W.chk);
let ax;
// dark mode
await p.evaluate(()=>{document.documentElement.dataset.theme='dark';document.documentElement.classList.add('dark')});
for(const [a,cls] of [["A.watch()",'vl-sh'],["A['vl-find']()",'vl-sh'],["A['yw-open']()",'yw-sh'],["A['vd-open']({dataset:{id:'D1'}})",'vd-sh'],["A['vd-mode']({dataset:{id:'D1',k:'party'}})",'vd-sh'],["A['dm-edit']({dataset:{k:'Gulf'}})",'dm-sh'],["A.company({dataset:{k:'Gulf'}})",'company']]){
  await p.evaluate(x=>{if(!x.includes('vl-find')&&!x.includes('vd-mode'))closeSheet();if(x.includes('vl-find'))$('#vl-t').value='Ali Keep joins the Gulf board as chair this week.';eval(x)},a);await p.waitForTimeout(250);
  ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe dark '+cls+' '+ax.join());ok(await noOverflow(p),tag+'no overflow '+cls)}
ok(await p.evaluate(()=>{closeSheet();S.clients.push({id:'solo',firstname:'Solo',name:'One',company:'Lonely Co',ints:[],tasks:[]});A.company({dataset:{k:'Lonely Co'}});return!!$('.dm-c .hint')&&!$('.dm-c .tm-warn')}),tag+'company of one, no deal: hint, no warning');
ok(await p.evaluate(()=>{closeSheet();const k=person('k');S.clients=S.clients.filter(c=>c!==k);try{ywData();A['yw-open']();return!!$('.yw-sh')}catch(e){return false}}),tag+'week ahead survives a deleted deal contact');
await p.evaluate(()=>{closeSheet();document.documentElement.dataset.theme='';document.documentElement.classList.remove('dark')});
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
