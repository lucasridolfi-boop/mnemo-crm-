// es: call brief before a call with a buyer / investor on a deal
const {chromium}=require('playwright');const {AXE,URL}=require('./lib');
(async()=>{const b=await chromium.launch();const ok=(c,m)=>console.log((c?'PASS ':'FAIL ')+m);const errs=[];
for(const [vp,lang] of [[{width:1280,height:900},'en'],[{width:390,height:844},'fr'],[{width:360,height:740},'ar']]){
const mob=vp.width<500;const ctx=await b.newContext({viewport:vp,isMobile:mob,hasTouch:mob});await ctx.grantPermissions(['clipboard-read','clipboard-write']);const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());await p.route(/fonts|nominatim|netlify/,r=>r.abort());
await p.goto(URL);await p.waitForTimeout(400);const tag=`[${vp.width} ${lang}] `;
await p.evaluate(l=>{S.cfg.lang=l;saveCfg();const td=todayISO(),D=n=>agAdd(td,n)+'T10:00:00Z',now=new Date().toISOString();
  S.clients.push({id:'b1',firstname:'Rania',name:'Khoury',company:'Levant Partners',role:'Partner',ints:[{id:'i1',src:'call',title:'Call on synergies',sum:'Keen on the logistics arm',date:D(-3)},{id:'i2',src:'email',title:'Sent the IM',date:D(-12)},{id:'i3',src:'note',title:'Old note',date:D(-40)},{id:'i4',src:'meeting',title:'Future visit',date:D(5)}],createdAt:now},
    {id:'b2',firstname:'Sam',name:'Other',company:'Rival Capital',ints:[],createdAt:now},{id:'b3',firstname:'Dan',name:'Gone',ints:[],createdAt:now});
  S.deals.push({id:'bd',title:'Falcon sale',stage:'lead',value:2e7,cur:'USD',mandate:'sell',stageAt:now,createdAt:now,hist:[],contactId:S.clients[0].id,raise:{target:2e7},
    qa:[{q:'What is the EBITDA bridge for 2025?',by:'b1',st:'done',a:'See tab 3',at:D(-5)},{q:'Customer concentration top 5?',by:'b1',st:'open',at:D(-2)},{q:'Capex plan?',by:'b2',st:'open',at:D(-2)}],
    ivs:[{id:'b1',st:'offer',at:D(-1),amt:15000000,terms:{val:6e7,cond:'Exclusivity 6 weeks, earn-out on 2026 EBITDA',until:agAdd(td,10)},hist:[{st:'contacted',at:D(-30)},{st:'nda',at:D(-25)},{st:'dataroom',at:D(-15)},{st:'offer',at:D(-1)}]},
      {id:'b2',st:'dataroom',at:D(-10),amt:'',hist:[{st:'dataroom',at:D(-10)}]},{id:'b3',st:'declined',at:D(-8),amt:''}]});
  save();render(true);A['deal-edit']({dataset:{id:'bd'}});
  window.__p=[];ai=async q=>{__p.push(q);return JSON.stringify({points:['Confirm the earn-out mechanics on 2026 EBITDA','Push for a shorter 4-week exclusivity','Ask when they can send the SPA mark-up']})}},lang);
await p.waitForTimeout(500);
const btns=await p.evaluate(()=>[...document.querySelectorAll('.sheet [data-a=cb-open]')].map(x=>x.dataset.p).sort().join());
ok(btns==='b1,b2',tag+'call brief button on active rows, not on declined: '+btns);
await p.click('.sheet [data-a=cb-open][data-p=b1]');await p.waitForTimeout(400);
const tx=await p.evaluate(()=>document.querySelector('.sheet').innerText.replace(/[⁨⁩]/g,''));
ok({en:/Call brief · Rania Khoury/,fr:/Fiche d’appel · Rania Khoury/,ar:/ملخص المكالمة · Rania Khoury/}[lang].test(tx),tag+'title');
ok(/Levant Partners/.test(tx)&&/Falcon sale/.test(tx),tag+'company and deal');
ok(/Exclusivity 6 weeks/.test(tx),tag+'offer conditions shown');
ok(/EBITDA bridge/.test(tx)&&/Customer concentration/.test(tx)&&!/Capex plan/.test(tx),tag+'only their DD questions');
ok(await p.evaluate(()=>document.querySelectorAll('.sheet .cb-l .cb-open').length===1),tag+'open question flagged');
ok(/Call on synergies/.test(tx)&&/Sent the IM/.test(tx)&&/Old note/.test(tx)&&!/Future visit/.test(tx),tag+'last 3 past exchanges, no future meeting');
ok(await p.evaluate(()=>document.querySelectorAll('.sheet .cb-hist span').length===4),tag+'status history shown');
await p.waitForTimeout(800);await p.addScriptTag({content:AXE});
const ax=await p.evaluate(async()=>(await axe.run('.sheet',{runOnly:['wcag2a','wcag2aa']})).violations.map(v=>v.id+':'+v.nodes.length));ok(!ax.length,tag+'axe call brief '+ax.join());
ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),tag+'no horizontal overflow');
await p.click('.sheet [data-a=cb-ai]');await p.waitForTimeout(600);
const ai1=await p.evaluate(()=>({pts:[...document.querySelectorAll('.sheet .cb-pts li')].map(x=>x.textContent),q:__p[0]||'',cb:S.deals.find(d=>d.id==='bd').ivs.find(x=>x.id==='b1').cb}));
ok(ai1.pts.length===3&&/earn-out/.test(ai1.pts[0]),tag+'3 points shown');
ok(ai1.cb&&ai1.cb.pts.length===3,tag+'points kept on the tracker row');
ok(/EBITDA bridge/.test(ai1.q)&&/Call on synergies/.test(ai1.q)&&/1 dataroom/.test(ai1.q)&&!/Sam|Rival|Capex/.test(ai1.q),tag+'prompt has their facts, others anonymous');
ok(new RegExp('Write in '+{en:'English',fr:'French',ar:'Arabic'}[lang]).test(ai1.q),tag+'prompt language');
await p.click('.sheet [data-a=cb-copy]');await p.waitForTimeout(300);
const clip=await p.evaluate(()=>navigator.clipboard.readText());ok(/Rania Khoury/.test(clip)&&/EBITDA bridge/.test(clip)&&/earn-out/.test(clip)&&/Call on synergies/.test(clip),tag+'copy: full brief as text');
await p.click('.sheet [data-a=rz-back]');await p.waitForTimeout(300);ok(await p.isVisible('#rz-bd'),tag+'Back returns to the deal');
await p.click('.sheet [data-a=cb-open][data-p=b1]');await p.waitForTimeout(300);ok(await p.evaluate(()=>document.querySelectorAll('.sheet .cb-pts li').length===3),tag+'points still there on reopen');
await p.click('.sheet [data-a=rz-back]');await p.waitForTimeout(300);await p.click('.sheet [data-a=cb-open][data-p=b2]');await p.waitForTimeout(300);
const t2=await p.evaluate(()=>({t:document.querySelector('.sheet').innerText,nda:[...document.querySelectorAll('.sheet .cb-top .chip.orange')].length}));
ok(t2.nda>=1&&/Capex plan/.test(t2.t)&&!/Exclusivity/.test(t2.t),tag+'other buyer: NDA warning, own question, no offer');
ok({en:/No exchange recorded yet/,fr:/Aucun échange/,ar:/لا يوجد تواصل/}[lang].test(t2.t),tag+'empty exchanges message');
await p.evaluate(()=>{ai=async()=>{throw new Error('down')}});await p.click('.sheet [data-a=cb-ai]');await p.waitForTimeout(400);
ok(await p.isVisible('.sheet [data-a=cb-ai]'),tag+'AI failure: sheet stays usable');
await p.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
