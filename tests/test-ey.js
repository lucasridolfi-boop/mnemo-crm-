// ey: process report for the client — anonymous (no buyer names), offers lettered by amount, exclusivity by letter,
// movements since the last update, decline reasons, closing conditions, next steps, RTL, button in the tracker, prints
const {chromium}=require('playwright');const {VPS,open,ok,noOverflow}=require('./lib');const fs=require('fs');
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;
const h=await p.evaluate(()=>{const now=new Date().toISOString(),old=agAdd(todayISO(),-40)+'T10:00:00Z',rec=agAdd(todayISO(),-3)+'T10:00:00Z';
  [['y0','Mona','Client'],['y1','Faisal','Alpha'],['y2','Ghada','Beta'],['y3','Hamad','Gamma'],['y4','Imane','Delta']].forEach(([id,f,n])=>S.clients.push({id,firstname:f,name:n,company:n+' Capital',ints:[],createdAt:now}));
  S.deals.push({id:'yd',title:'Oasis Foods sale',stage:'negotiation',value:6e7,cur:'USD',mandate:'sell',stageAt:old,createdAt:old,hist:[],contactId:'y0',cu:agAdd(todayISO(),-10),raise:{target:6e7},
    ivs:[{id:'y1',st:'offer',at:old,amt:5e7,hist:[{st:'nda',at:old},{st:'offer',at:rec}],terms:{val:7e7,cond:'Board seat, 90-day closing',until:agAdd(todayISO(),12)}},
         {id:'y2',st:'offer',at:old,amt:55e6,hist:[{st:'offer',at:old}],terms:{until:agAdd(todayISO(),-2)}},
         {id:'y3',st:'declined',at:rec,hist:[{st:'nda',at:rec},{st:'declined',at:rec}],dr:{k:'price',at:rec}},
         {id:'y4',st:'dataroom',at:rec,hist:[{st:'dataroom',at:rec}],hold:todayISO()}],
    excl:{id:'y1',from:agAdd(todayISO(),-1),until:agAdd(todayISO(),30)},
    check:[{id:1,title:'SPA first draft',done:false,due:agAdd(todayISO(),-4)},{id:2,title:'Management presentation',done:false,due:agAdd(todayISO(),6)},{id:3,title:'Far step',done:false,due:agAdd(todayISO(),60)}],
    cps:[{id:1,txt:'Competition clearance',who:'Buyer',due:agAdd(todayISO(),-1),st:'open'},{id:2,txt:'Landlord consent',who:'Seller',st:'met'}],
    qa:[{q:'Revenue split?',st:'done',a:'x'},{q:'Leases?',st:'open'}]});
  save();render(true);return prHtml(S.deals.find(d=>d.id==='yd'))});
const names=['Faisal','Ghada','Hamad','Imane','Alpha','Beta','Gamma','Delta'];
ok(!names.some(n=>h.includes(n)),tag+'no buyer name or company in the report');
ok(/Mona/.test(h),tag+'prepared for the client');
const rp=await b.newPage();await rp.setContent(h);const tx=await rp.evaluate(()=>document.body.innerText);
const rows=await rp.evaluate(()=>[...document.querySelectorAll('tbody')][0]?[...document.querySelectorAll('table')[0].querySelectorAll('tbody tr')].map(r=>r.innerText):[]);
ok(rows.length===2&&/55/.test(rows[0])&&/50/.test(rows[1]),tag+'offers ranked by amount');
ok(/A/.test(rows[0].split('\t')[0])&&/B/.test(rows[1].split('\t')[0]),tag+'lettered A, B');
ok(/Exclusive|Exclusi|حصري/.test(rows[1])&&!/Exclusive|Exclusi|حصري/.test(rows[0]),tag+'exclusive offer marked by letter');
ok(/Board seat/.test(rows[1]),tag+'offer conditions shown');
ok(await rp.evaluate(()=>!!document.querySelector('td.late')),tag+'expired validity flagged');
const kpi=await rp.evaluate(()=>[...document.querySelectorAll('.kpi b')].map(x=>x.textContent));ok(kpi[0]==='4'&&kpi[3]==='2'&&kpi.length===5,tag+'funnel '+kpi.join('/'));
ok(/SPA first draft/.test(tx)&&/Management presentation/.test(tx)&&!/Far step/.test(tx),tag+'next steps: late + 3 weeks');
ok(/Competition clearance/.test(tx)&&/Landlord consent/.test(tx),tag+'closing conditions listed');
ok({en:/Price 1/,fr:/Prix 1/,ar:/1/}[lang].test(tx),tag+'decline reasons');
ok({en:/NDAs signed · 1/,fr:/NDA signés · 1/,ar:/عدم الإفصاح · 1/}[lang].test(tx)&&{en:/Offers received · 1/,fr:/Offres reçues · 1/,ar:/عروض مستلمة · 1/}[lang].test(tx),tag+'movements since last update');
ok({en:/1 party on hold/,fr:/1/,ar:/1/}[lang].test(tx)&&/1 open|1 ouverte|1/.test(tx),tag+'exclusivity line + DD status');
ok(await rp.evaluate(l=>document.documentElement.dir===(l==='ar'?'rtl':'ltr'),lang),tag+'direction');
const pdf=await rp.pdf({format:'A4'});const pages=(pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g)||[]).length;ok(pages===1,tag+'fits on one A4 page ('+pages+')');
if(lang==='en'){fs.writeFileSync(__dirname+'/../tests/.last-report.pdf',pdf)}
await rp.close();
// corrupt / minimal data
const m=await p.evaluate(()=>{const d={id:'ym',title:'Min',stage:'lead',hist:[],ivs:[{id:'zz',st:'offer'}],cps:'x',check:5,qa:null,excl:{id:'nope'}};try{return prHtml(d).length>500}catch(e){return e.message}});
ok(m===true,tag+'minimal / corrupt deal renders '+m);
// the button in the tracker prints
await p.evaluate(()=>{window.__pr=0;const o=printHtml;window.printHtml=h=>{window.__pr=h};A['deal-edit']({dataset:{id:'yd'}})});await p.waitForTimeout(300);
ok(await p.evaluate(()=>!!$('#rz-yd [data-a=pr-pdf]')),tag+'button in the tracker');
await p.evaluate(()=>{printHtml=h=>{window.__pr=h}});await p.click('#rz-yd [data-a=pr-pdf]');await p.waitForTimeout(200);
ok(await p.evaluate(()=>typeof window.__pr==='string'&&window.__pr.includes('Oasis Foods sale')),tag+'click → print');
ok(await noOverflow(p),tag+'no horizontal overflow');
errs=errs.concat(p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
