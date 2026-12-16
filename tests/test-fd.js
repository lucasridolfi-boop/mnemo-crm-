// fd: advisers on the other side — add from Mnemo / new person, role, remove+undo, row link, suggestions from past deals,
// profile blocks both ways, guards (self, duplicate), deleted adviser, corrupt data
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;
await p.evaluate(()=>{const now=new Date().toISOString();
  S.clients.push({id:'h1',firstname:'Karim',name:'Saab',company:'Gulf Capital',ints:[]},{id:'h2',firstname:'Dana',name:'Hill',company:'Al Tamimi',ints:[]},{id:'h3',firstname:'Marc',name:'Roy',company:'Rothschild',ints:[]});
  S.deals.push({id:'hp',title:'Past deal',stage:'lost',value:1,cur:'USD',createdAt:now,stageAt:now,hist:[],ivs:[{id:'h1',st:'declined',at:now,adv:[{id:'h3',k:'fin'}]}]});
  S.deals.push({id:'hd',title:'Oryx Telecom sale',stage:'qualified',value:1,cur:'USD',createdAt:now,stageAt:now,hist:[],raise:{target:1},ivs:[{id:'h1',st:'nda',at:now}],zz:[]});
  S.deals.push({id:'hz',title:'Corrupt',stage:'lead',value:1,cur:'USD',hist:[],ivs:[{id:'h1',st:'nda',adv:'x'},{id:'h2',st:'nda',adv:[null,{id:'gone',k:'law'},{id:'h3',k:'weird'}]}]});
  save();render(true);A['deal-edit']({dataset:{id:'hd'}})});
await p.waitForTimeout(300);
ok(await p.evaluate(()=>!!$('#rz-hd [data-a=av-all]')),tag+'Advisers button in the tracker');
await p.click('#rz-hd [data-a=av-all]');await p.waitForTimeout(200);
ok(await p.evaluate(()=>document.querySelectorAll('.sheet [data-a=av-open]').length===1),tag+'list of parties');
let ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe list '+ax.join());
await p.click('.sheet [data-a=av-open]');await p.waitForTimeout(200);
ok(await p.evaluate(()=>$('.sheet').classList.contains('av-sh')&&document.querySelectorAll('.sheet .chip[data-a=av-add]').length===1&&/Marc/.test($('.sheet .chip[data-a=av-add]').textContent)),tag+'suggests the adviser from a past deal');
ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe adviser sheet '+ax.join());
await p.click('.sheet .chip[data-a=av-add]');await p.waitForTimeout(200);
let a=await p.evaluate(()=>S.deals.find(d=>d.id==='hd').ivs[0].adv);ok(a?.length===1&&a[0].id==='h3'&&a[0].k==='fin',tag+'suggestion added with its role');
// existing person by datalist value
await p.fill('#av-q','Dana Hill — Al Tamimi');await p.selectOption('#av-kn','law');await p.click('.av-add [data-a=av-add]');await p.waitForTimeout(200);
a=await p.evaluate(()=>S.deals.find(d=>d.id==='hd').ivs[0].adv);ok(a.length===2&&a[1].id==='h2'&&a[1].k==='law',tag+'existing person picked');
// new person
const n0=await p.evaluate(()=>S.clients.length);
await p.fill('#av-q','Sara El Khoury');await p.fill('#av-co','PwC Middle East');await p.selectOption('#av-kn','acc');await p.click('.av-add [data-a=av-add]');await p.waitForTimeout(200);
const np=await p.evaluate(()=>{const c=S.clients[S.clients.length-1];return{n:S.clients.length,f:c.firstname,l:c.name,co:c.company,adv:S.deals.find(d=>d.id==='hd').ivs[0].adv.length,link:linksOf(person('h1')).has(String(c.id))}});
ok(np.n===n0+1&&np.f==='Sara'&&np.l==='El Khoury'&&np.co==='PwC Middle East'&&np.adv===3,tag+'new person created with firm');
ok(np.link,tag+'party and adviser linked in the network');
// guards
await p.fill('#av-q','Karim Saab');await p.click('.av-add [data-a=av-add]');await p.waitForTimeout(150);ok(await p.evaluate(()=>S.deals.find(d=>d.id==='hd').ivs[0].adv.length===3),tag+'party cannot advise itself');
await p.fill('#av-q','Dana Hill');await p.click('.av-add [data-a=av-add]');await p.waitForTimeout(150);ok(await p.evaluate(()=>S.deals.find(d=>d.id==='hd').ivs[0].adv.length===3),tag+'no duplicate');
await p.fill('#av-q','');await p.click('.av-add [data-a=av-add]');ok(await p.evaluate(()=>document.activeElement?.id==='av-q'),tag+'empty → focus the field');
// change role, remove + undo
await p.selectOption('.av-r [data-c=av-k][data-av=h2]','tax');await p.waitForTimeout(150);ok(await p.evaluate(()=>S.deals.find(d=>d.id==='hd').ivs[0].adv.find(x=>x.id==='h2').k==='tax'),tag+'role changed');
await p.click('.av-r [data-a=av-del][data-av=h2]');await p.waitForTimeout(150);ok(await p.evaluate(()=>S.deals.find(d=>d.id==='hd').ivs[0].adv.length===2),tag+'removed');
await p.click('#toast button');await p.waitForTimeout(150);ok(await p.evaluate(()=>S.deals.find(d=>d.id==='hd').ivs[0].adv.length===3),tag+'undo');
ok(await noOverflow(p),tag+'no horizontal overflow (sheet)');
// tracker row link
await p.click('.sheet [data-a=rz-back]');await p.waitForTimeout(200);
const row=await p.evaluate(()=>$('#rz-hd .av-l')?.textContent||'');ok(/Marc/.test(row)&&/\+2/.test(row),tag+'row: advised by Marc +2 ('+row+')');
await p.click('#rz-hd .av-l');await p.waitForTimeout(200);ok(await p.evaluate(()=>!!$('.sheet.av-sh')),tag+'row link opens the sheet');
// profiles
await p.evaluate(()=>{closeSheet();go('people','h3')});await p.waitForTimeout(300);
const pa=await p.evaluate(()=>[...document.querySelectorAll('.av-p')].map(x=>x.textContent).join('|'));ok(/Karim/.test(pa)&&/Oryx Telecom sale/.test(pa)&&/Past deal/.test(pa),tag+'adviser profile: advised Karim on 2 deals');
ax=await axe(p,'main');ok(!ax.length,tag+'axe profile '+ax.join());
await p.evaluate(()=>go('people','h1'));await p.waitForTimeout(300);
const pb=await p.evaluate(()=>[...document.querySelectorAll('.av-p')].map(x=>x.textContent).join('|'));ok(/Marc/.test(pb)&&/2/.test(pb)&&/Dana/.test(pb),tag+'party profile: usually advised by Marc (2 deals) ('+pb.slice(0,120)+')');
ok(await noOverflow(p),tag+'no horizontal overflow (profile)');
// corrupt / deleted adviser
const z=await p.evaluate(()=>{const d=S.deals.find(x=>x.id==='hz');return ivsOf(d).map(x=>avOf(x).length).join()+'|'+avName('weird')});ok(/^0,1\|/.test(z),tag+'corrupt or deleted advisers ignored '+z);
errs=errs.concat(p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
// merging people: adviser references and exclusive party follow the kept record
(async()=>{const b=await chromium.launch();const p=await open(b,{width:1280,height:900},'en');
const r=await p.evaluate(()=>{const now=new Date().toISOString();S.clients.push({id:'m1',firstname:'Dana',name:'Hill',ints:[]},{id:'m2',firstname:'Dana',name:'Hill',ints:[]},{id:'m3',firstname:'Ali',name:'B',ints:[]});
  S.deals.push({id:'md',title:'M',stage:'lead',hist:[],excl:{id:'m2',from:todayISO(),until:agAdd(todayISO(),9)},ivs:[{id:'m3',st:'offer',adv:[{id:'m1',k:'law'},{id:'m2',k:'fin'}]},{id:'m2',st:'offer',adv:[]}]});
  mergePeople(person('m1'),person('m2'));const d=S.deals.find(x=>x.id==='md');return JSON.stringify({adv:d.ivs.find(x=>x.id==='m3').adv,excl:d.excl.id})});
ok(r==='{"adv":[{"id":"m1","k":"law"}],"excl":"m1"}',' merge: adviser deduplicated onto kept record, exclusivity follows '+r);
ok(!p.errs.length,'merge: no JS errors');await b.close()})();
