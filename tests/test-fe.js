// fe: weekly review of mandates — moved / missed / next 14 days per mandate, quiet ones listed, KPIs, one-week window,
// button in Deals, prints, RTL, injection-safe, closed deals left out, corrupt data
const {chromium}=require('playwright');const {VPS,open,ok}=require('./lib');
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;
await p.evaluate(()=>{const D=n=>agAdd(todayISO(),n),T=n=>D(n)+'T10:00:00Z';S.deals=[];window.__x=0;
  S.clients.push({id:'w1',firstname:'Hind',name:'A',ints:[]},{id:'w2',firstname:'Yazan',name:'B<img src=x onerror="window.__x=1">',ints:[]},{id:'w3',firstname:'Ola',name:'C',ints:[]});
  S.deals.push({id:'wa',title:'Active sale',stage:'negotiation',value:5e7,cur:'USD',mandate:'sell',createdAt:T(-60),stageAt:T(-60),hist:[],raise:{target:5e7},tzSent:{w3:D(-2)},
    ivs:[{id:'w1',st:'offer',at:T(-3),amt:48e6,hist:[{st:'nda',at:T(-30)},{st:'offer',at:T(-3)}]},{id:'w2',st:'declined',at:T(-1),hist:[{st:'nda',at:T(-20)},{st:'declined',at:T(-1)}],dr:{k:'price',at:T(-1)}},{id:'w3',st:'nda',at:T(-10),hist:[{st:'nda',at:T(-10)}]}],
    check:[{id:1,title:'SPA mark-up',done:false,due:D(-4)},{id:2,title:'Signing',done:false,due:D(9)},{id:3,title:'Far',done:false,due:D(40)}]});
  S.deals.push({id:'wq',title:'Quiet mandate',stage:'qualified',value:1,cur:'USD',mandate:'buy',createdAt:T(-90),stageAt:T(-90),hist:[]});
  S.deals.push({id:'wo',title:'Old week',stage:'qualified',value:1,cur:'USD',mandate:'raise',createdAt:T(-90),stageAt:T(-90),hist:[],ivs:[{id:'w1',st:'nda',at:T(-12),hist:[{st:'nda',at:T(-12)}]}]});
  S.deals.push({id:'wl',title:'Closed one',stage:'won',value:1,cur:'USD',mandate:'sell',createdAt:T(-90),stageAt:T(-2),hist:[]});
  S.deals.push({id:'wn',title:'No mandate lead',stage:'lead',value:1,cur:'USD',createdAt:T(-5),stageAt:T(-5),hist:[]});
  S.deals.push({id:'wz',title:'Corrupt',stage:'lead',mandate:'sell',hist:[],ivs:[null,{id:'w1',hist:'x'}],tzSent:5,pl:[1],check:{}});save();render(true)});
const w=await p.evaluate(()=>wkData().map(o=>o.d.id+':'+o.moved+':'+o.late.length+':'+o.next.length).join(' '));
ok(/^wa:/.test(w)&&!/wl:|wn:/.test(w),tag+'open mandates only, the active one first ('+w+')');
ok(/wa:3:1:1/.test(w),tag+'active: 3 moves (teaser, offer, decline; the NDA is older), 1 missed, 1 next in 14 days');
ok(/wo:0:0:0/.test(w),tag+'NDA 12 days ago is outside the week');
const h=await p.evaluate(()=>wkHtml());const rp=await b.newPage();await rp.setContent(h);await rp.waitForTimeout(300);const tx=await rp.evaluate(()=>document.body.innerText);
ok(/Hind/.test(tx)&&/48/.test(tx),tag+'offer with name and amount');
ok(/Yazan/.test(tx)&&{en:/Price/,fr:/Prix/,ar:/السعر/}[lang].test(tx),tag+'decline with reason');
ok(/SPA mark-up/.test(tx)&&/Signing/.test(tx)&&!/Far/.test(tx),tag+'missed + next 14 days only');
ok(/Quiet mandate/.test(tx)&&/Old week/.test(tx)&&!/Closed one/.test(tx),tag+'quiet mandates listed, closed left out');
const k=await rp.evaluate(()=>[...document.querySelectorAll('.kpi b')].map(x=>x.textContent).join());ok(k==='4,1,1,1',tag+'KPIs '+k);
ok(!(await rp.evaluate(()=>window.__x))&&!h.includes('<img src=x'),tag+'names escaped');
ok(await rp.evaluate(l=>document.documentElement.dir===(l==='ar'?'rtl':'ltr'),lang),tag+'direction');
const pdf=await rp.pdf({format:'A4'});ok(pdf.length>1000,tag+'prints to PDF');await rp.close();
// button in Deals prints
await p.evaluate(()=>{window.__pr='';printHtml=h=>{window.__pr=h};go('deals')});await p.waitForTimeout(300);
await p.click('[data-a=wk-pdf]');await p.waitForTimeout(200);ok(await p.evaluate(()=>/Active sale/.test(window.__pr)),tag+'Deals button prints the review');
// nothing open → toast
await p.evaluate(()=>{S.deals=[];save();A['wk-pdf']()});ok(await p.evaluate(()=>/mandate|mandat|تفويض/.test($('#toast')?.textContent||'')),tag+'no mandate → toast');
errs=errs.concat(p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
