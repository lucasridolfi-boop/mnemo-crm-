// audit42 (ir) on in–iq: deal health and "After the signing" never suggest writing to a do-not-contact client, survives missing stage dates,
// unknown stages and deleted clients; closing anniversaries with an invalid date, a deleted client, 29 February on a
// non-leap year, the agenda line opening the deal; committee memo on a bare deal (no value, no title, offers without
// amounts, raise amounts), Arabic print; JSON backup keeps memo and anniversaries; dark mode axe and 320 px Arabic for
// cm-sh, lr-sh and the Today sections (slowing deals, anniversaries)
const {chromium}=require('playwright');const {open,axe,noOverflow,ok}=require('./lib');
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of [[{width:1280,height:800},'fr'],[{width:320,height:640},'ar']]){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;
await p.evaluate(()=>{S.clients.length=0;S.deals.length=0;for(const k of Object.keys(S.cos||{}))if(k.startsWith('~t:'))delete S.cos[k];const td=todayISO();
  const yAgo=(y,dd)=>{const d=new Date();d.setUTCFullYear(d.getUTCFullYear()-y);d.setUTCDate(d.getUTCDate()+dd);return d.toISOString()};
  S.clients.push({id:'n',firstname:'Nadia',name:'Nocontact',ints:[],tasks:[],dnc:{why:'asked'}},{id:'k',firstname:'Kim',name:'Client',ints:[],tasks:[]},{id:'i',firstname:'Ian',name:'Investor',ints:[],tasks:[]});
  S.deals.push({id:'H1',title:'Quiet deal',mandate:'sell',stage:'nego',stageAt:yAgo(0,-120),value:5e6,cur:'USD',contactId:'n',hist:[]},
    {id:'H2',title:'No dates',stage:'weird',value:1,cur:'USD',contactId:'gone',hist:[]},
    {id:'H3',title:'',stage:'proposal',cur:'USD',hist:[],ivs:[{id:'k',st:'offer',hist:[]},{id:'i',st:'offer',amt:2e6,hist:[]}],raise:{target:5e6}},
    {id:'A1',title:'Bad date',stage:'won',stageAt:'not a date',value:1,cur:'USD',contactId:'k',hist:[]},
    {id:'A2',title:'Gone client',stage:'won',stageAt:yAgo(1,2),value:1,cur:'USD',contactId:'gone',hist:[]},
    {id:'A3',title:'Leap',mandate:'sell',stage:'won',stageAt:'2024-02-29T10:00:00Z',value:1,cur:'USD',contactId:'k',hist:[]},
    {id:'A4',title:'Soon',mandate:'sell',stage:'won',stageAt:yAgo(1,2),value:1,cur:'USD',contactId:'k',hist:[]});save();render(true)});
// deal health
const H=await p.evaluate(()=>{const a=hlOf(S.deals[0]),b=hlOf(S.deals[1]),c=hlOf(S.deals[2]);go('home');return{a:a&&{lv:a.lv,k:a.act?.k},b:!!b,c:!!c,draftN:!!document.querySelector('.hl-r [data-a=draft][data-id="n"]')}});
ok(H.a.lv!=='ok'&&H.a.k!=='call'&&!H.draftN,tag+'stalled deal with a do-not-contact client: no message suggested '+JSON.stringify(H));
ok(H.b&&H.c,tag+'health on unknown stage, deleted client, no dates');
ok(await p.evaluate(()=>{const d={id:'P1',title:'Signed',mandate:'sell',stage:'won',stageAt:agAdd(todayISO(),-35)+'T10:00:00Z',value:1,cur:'USD',contactId:'n',hist:[],ivs:[{id:'k',st:'offer',hist:[]}]};S.deals.push(d);
  const l=pcItems().filter(o=>o.d.id==='P1').map(o=>o.c.id);S.deals.pop();return l.join()==='k'}),tag+'after the signing skips a do-not-contact client');
// anniversaries
const AN=await p.evaluate(()=>{const l=anvItems().map(o=>o.d.id);const leap=anvDate(S.deals[5],2027),ag=agItems(todayISO(),agAdd(todayISO(),6)).filter(o=>o.k==='anv').map(o=>o.deal.id);return{l,leap,ag}});
ok(AN.l.join()==='A4'&&AN.leap==='2027-02-28'&&AN.ag.join()==='A4',tag+'invalid date and deleted client skipped, 29 Feb → 28 Feb '+JSON.stringify(AN));
ok(await p.evaluate(()=>{go('agenda');const bt=[...document.querySelectorAll('.ag-it')].find(x=>x.querySelector('.k-anv'));if(!bt)return'none';bt.click();return!!$('.sheet')&&$('.sheet').textContent.includes('Soon')}),tag+'agenda anniversary opens the deal');
await p.evaluate(()=>closeSheet());
// committee memo on a bare deal
const CMx=await p.evaluate(()=>{const d=S.deals[2];A['cm-open']({dataset:{id:'H3'}});const f=$('.cm-facts').textContent,th=$('#cm-th').value;let h='';const pr=printHtml;printHtml=x=>{h=x};document.querySelector('[data-a=cm-lg][data-k=ar]').click();$('[data-a=cm-print]').click();printHtml=pr;
  return{f,th,nan:/NaN|undefined|null/.test(f+th+h),ar:h.includes('dir="rtl"'),off:f}});
ok(!CMx.nan&&CMx.ar,tag+'memo on a bare deal: no NaN / undefined, Arabic print rtl '+CMx.f.slice(0,160));
ok(/2/.test(CMx.off),tag+'raise offer amount used');
let ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe cm '+ax.join());ok(await noOverflow(p),tag+'no overflow cm');
// backup round trip
ok(await p.evaluate(()=>{S.deals[6].anv={k:1};const js=JSON.parse(JSON.stringify(S.deals.map(dealSane)));const d2=js.find(x=>x.id==='H3'),d6=js.find(x=>x.id==='A4');return d2.cm?.lg==='ar'&&d6.anv?.k===1}),tag+'memo and anniversaries survive the sanitizer');
// dark mode
await p.evaluate(()=>{closeSheet();delete S.deals[6].anv;document.documentElement.dataset.theme='dark';document.documentElement.classList.add('dark');go('home')});await p.waitForTimeout(300);
ax=await axe(p,'#view');ok(!ax.length,tag+'axe dark Today '+ax.join());ok(await noOverflow(p),tag+'no overflow Today');
for(const [open,cls] of [["A['cm-open']({dataset:{id:'H1'}})",'cm-sh'],["A['letter']?A['letter']({dataset:{}}):lrSheet()",'lr-sh']]){await p.evaluate(open);await p.waitForTimeout(250);
  ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe dark '+cls+' '+ax.join());ok(await noOverflow(p),tag+'no overflow '+cls);await p.evaluate(()=>closeSheet())}
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
