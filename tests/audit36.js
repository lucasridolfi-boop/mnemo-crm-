// audit36 (hn): parties on hold during an exclusivity are never "slow"; deleting the latest asking-price revision brings
// the deal value back (Undo restores it); every new sheet (targets, price, responsiveness, deal review) at 320 px in
// Arabic without overflow or axe issue; confidential notes keep their flag when the debrief is edited; edge cases
const {chromium}=require('playwright');const {open,axe,noOverflow,ok}=require('./lib');
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of [[{width:320,height:640},'ar'],[{width:1280,height:800},'en']]){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;
await p.evaluate(()=>{S.deals.length=0;S.clients.length=0;const D=n=>new Date(Date.now()-n*864e5).toISOString(),td=todayISO();
  S.clients.push({id:'k1',firstname:'Karim',name:'Haddad Al Mansouri',company:'Oasis Foods',ints:[{id:'n1',src:'note',title:'Private',date:agAdd(td,-1)+'T10:00',tr:'Very private context about the founder family',conf:true}],tasks:[]},{id:'b1',firstname:'Bader',name:'Long Name Investor',company:'Gulf Capital Partners Limited',ints:[],tasks:[]},{id:'b2',firstname:'Omar',name:'Held',company:'Desert',ints:[],tasks:[]});
  S.deals.push({id:'X1',title:'Project with a rather long title for small screens',mandate:'sell',stage:'negotiation',value:45e6,cur:'USD',contactId:'k1',createdAt:D(90),hist:[],raise:{target:0},
    px:{l:[{id:'p1',date:agAdd(td,-90),amt:50e6,note:''},{id:'p2',date:agAdd(td,-10),amt:45e6,note:'After the first round of offers'}]},
    excl:{id:'b1',until:agAdd(td,20)},
    ivs:[{id:'b1',st:'offer',at:D(20),amt:42e6,ah:[{at:agAdd(td,-30),amt:38e6},{at:agAdd(td,-20),amt:42e6}],hist:[{st:'contacted',at:D(60)},{st:'ndasent',at:D(55)},{st:'nda',at:D(50)},{st:'dataroom',at:D(40)},{st:'offer',at:D(20)}]},
         {id:'b2',st:'ndasent',at:D(30),hold:true,hist:[{st:'contacted',at:D(35)},{st:'ndasent',at:D(30)}]}]});
  S.cos={'~t:nile valley foods':{name:'Nile Valley Foods with a long name',t:{sec:'Healthcare',geo:'Saudi Arabia',size:'Revenue $60m, 1,200 staff',why:'Founder in his late sixties, no successor named; strong GCC distribution and a long explanation.',trig:'Succession, minority stake sale',next:agAdd(td,-1),st:'watch'},at:new Date().toISOString()}};
  save();render(true)});
// 1) hold during exclusivity
const H=await p.evaluate(()=>{const d=S.deals[0],ex=!!exOf(d),x=ivsOf(d)[1];return{ex,hold:exHold(d,x),slow:swSlow(d).length,row:swRowHtml(d,x)}});
ok(H.ex&&H.hold&&H.slow===0&&H.row==='',tag+'party on hold is not slow '+JSON.stringify(H));
// 2) delete the latest asking price revision
await p.evaluate(()=>A['px-open']({dataset:{id:'X1'}}));await p.waitForTimeout(250);
let ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe price '+ax.join());ok(await noOverflow(p),tag+'no overflow price');
await p.evaluate(()=>A['px-del']({dataset:{id:'X1',x:'p2'}}));await p.waitForTimeout(150);
ok(await p.evaluate(()=>S.deals[0].value===50e6&&pxData(S.deals[0]).cur===50e6),tag+'deal value follows the remaining revision');
await p.evaluate(()=>$('#toast button').click());await p.waitForTimeout(150);
ok(await p.evaluate(()=>S.deals[0].value===45e6&&pxL(S.deals[0]).length===2),tag+'undo restores value and revision');
// 3) sheets at small width
for(const [a,cls] of [["A['tg-open']()",'tg-sh'],["A['sw-open']({dataset:{id:'X1'}})",'sw-sh'],["A['wr-open']()",'wr-sh'],["A['da-open']({dataset:{id:'X1'}})",'']]){
  await p.evaluate(x=>{closeSheet();eval(x)},a);await p.waitForTimeout(250);if(!cls)continue;
  ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe '+cls+' '+ax.join());ok(await noOverflow(p),tag+'no overflow '+cls)}
await p.evaluate(()=>{closeSheet();A['tg-edit']({dataset:{k:'~t:nile valley foods'}})});await p.waitForTimeout(200);
ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe target form '+ax.join());ok(await noOverflow(p),tag+'no overflow target form');
// 4) confidential flag survives a debrief edit (Object.assign keeps it)
ok(await p.evaluate(()=>{closeSheet();const i=person('k1').ints[0];Object.assign(i,{title:'Edited',tr:'Edited private text that is long enough',sum:''});return i.conf===true&&events(person('k1'))[0].text===''}),tag+'confidential flag kept on edit');
// 5) edge: target with only spaces refused, price add with a past date keeps the latest as value
ok(await p.evaluate(()=>{A['tg-edit']({dataset:{}});$('#tg-n').value='   ';A['tg-save']();return!!$('#tg-n')&&Object.keys(S.cos).length===1}),tag+'blank target refused');
ok(await p.evaluate(()=>{closeSheet();A['px-open']({dataset:{id:'X1'}});$('#px-dt').value=agAdd(todayISO(),-200);$('#px-amt').value='60000000';A['px-add']({dataset:{id:'X1'}});return S.deals[0].value===45e6&&pxL(S.deals[0]).length===3}),tag+'older revision does not change the current price');
await p.evaluate(()=>closeSheet());
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
