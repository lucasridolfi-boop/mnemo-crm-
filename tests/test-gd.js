// gd: feedback from a voice / pasted note — dictation appends to the note (fake speech recognition), "Fill in from the
// note": keyword reader without AI in EN / FR / AR, AI path (mocked), never over what is already chosen, questions found
// → ticked → added to the DD register asked by that party on save (no duplicates), axe, overflow, XSS
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
const seed=()=>{S.clients.push({id:'b1',firstname:'Bader',name:'Buyer',company:'Gulf Holdings',ints:[]});
  S.deals.push({id:'V1',title:'Project Oasis',mandate:'sell',stage:'negotiation',value:1,cur:'USD',hist:[],raise:{target:1},ivs:[{id:'b1',st:'dataroom'}],qa:[{id:'q0',q:'Who are the top 10 customers?',st:'open',at:todayISO()}]});
  save();render(true)};
const fakeSR=()=>{window.__sr=null;window.webkitSpeechRecognition=window.SpeechRecognition=class{constructor(){window.__sr=this}start(){}stop(){this.onend&&this.onend()}}};
(async()=>{const b=await chromium.launch();let errs=[];
// keyword reader
{const p=await open(b,{width:1280,height:900},'en');await p.evaluate(seed);
const G=await p.evaluate(()=>({en:fbGuess('Very interested, love the team. They find it too expensive and worry about the top client at 40%. Who are the top 10 customers? What is the churn?'),
  fr:fbGuess('Peu intéressés : trop cher, inquiets de la marge et du litige en cours. Pouvez-vous envoyer les comptes 2025 ?'),
  ar:fbGuess('مهتم جدا لكن السعر أعلى من توقعاتنا؟ لا، قلقون من الإدارة. هل يمكن إرسال الحسابات؟'),
  none:fbGuess('Nice lunch.')}));
ok(G.en.int==='high'&&G.en.px==='below'&&G.en.cc.includes('val')&&G.en.cc.includes('cust')&&G.en.qs.length===2,'EN keywords '+JSON.stringify(G.en));
ok(G.fr.int==='low'&&G.fr.px==='below'&&G.fr.cc.includes('margin')&&G.fr.cc.includes('legal')&&G.fr.qs[0].startsWith('Pouvez-vous'),'FR keywords (accents) '+JSON.stringify(G.fr));
ok(G.ar.int==='high'&&G.ar.cc.includes('mgmt')&&G.ar.qs.length===2,'AR keywords (hamza) '+JSON.stringify(G.ar));
ok(!G.none.int&&!G.none.px&&!G.none.cc.length&&!G.none.qs.length,'nothing invented');
// AI path, mocked: never over what is chosen
await p.evaluate(fakeSR);
await p.evaluate(()=>{A['fb-open']({dataset:{id:'V1'}});A['fb-new']({dataset:{id:'V1'}})});await p.waitForTimeout(300);
await p.selectOption('#fb-i','low');
const A1=await p.evaluate(async()=>{$('#fb-n').value='They loved it, price is fine, but they want the auditor report. Who are the top 10 customers?';const old=window.ai;window.ai=async()=>JSON.stringify({int:'high',px:'in',cc:['data','bogus'],qs:['Can you share the auditor report?','Who are the top 10 customers?']});
  await A['fb-read']($('[data-a=fb-read]'));window.ai=old;return{i:$('#fb-i').value,x:$('#fb-x').value,cc:[...document.querySelectorAll('#fb-f [name=fb-c]:checked')].map(e=>e.value).join(),qs:[...document.querySelectorAll('#fb-qs [name=fb-q]')].map(e=>e.value),toast:$('#toast').textContent}});
ok(A1.i==='low'&&A1.x==='in'&&A1.cc==='data','AI fills only empty fields, unknown concerns dropped '+JSON.stringify(A1));
ok(A1.qs.length===1&&A1.qs[0]==='Can you share the auditor report?','questions already in the register left out');
ok(A1.toast==='Filled from the note. Check before saving.','toast');
let ax=await axe(p,'.sheet');ok(!ax.length,'axe form with questions '+ax.join());
await p.click('.fb-sh [data-a=fb-save]');await p.waitForTimeout(250);
const S1=await p.evaluate(()=>{const d=S.deals.find(x=>x.id==='V1');return{qa:d.qa.map(q=>[q.q,q.by,q.st]),fb:d.fb.length,toast:$('#toast').textContent}});
ok(S1.qa.length===2&&S1.qa[1][0]==='Can you share the auditor report?'&&S1.qa[1][1]==='b1'&&S1.qa[1][2]==='open'&&S1.fb===1,'saved: feedback + question asked by the party '+JSON.stringify(S1.qa));
ok(S1.toast==='Feedback saved · 1 question added to due diligence','save toast');
// dictation
await p.evaluate(()=>A['fb-new']({dataset:{id:'V1'}}));await p.waitForTimeout(250);
ok(await p.evaluate(()=>!!$('[data-a=fb-mic]')),'mic button where speech recognition exists');
await p.fill('#fb-n','First part.');await p.click('[data-a=fb-mic]');
ok(await p.evaluate(()=>$('[data-a=fb-mic]').getAttribute('aria-pressed')==='true'),'mic on');
await p.evaluate(()=>{const r=window.__sr;r.onresult({resultIndex:0,results:[Object.assign([{transcript:'they want the Q3 numbers'}],{isFinal:true})]})});
ok(await p.evaluate(()=>$('#fb-n').value==='First part. they want the Q3 numbers'),'dictation appended');
await p.click('[data-a=fb-mic]');ok(await p.evaluate(()=>$('[data-a=fb-mic]').getAttribute('aria-pressed')==='false'),'mic off');
// keyword fallback through the button (AI unreachable)
await p.fill('#fb-n','Too expensive. Can we see the leases?');await p.click('[data-a=fb-read]');await p.waitForTimeout(1500);
ok(await p.evaluate(()=>$('#fb-x').value==='below'&&$('#fb-f [value=val]').checked&&$('#fb-qs [name=fb-q]').value==='Can we see the leases?'&&$('#toast').textContent.startsWith('Filled from key words')),'fallback without AI');
// unticked question not added
await p.uncheck('#fb-qs [name=fb-q]');await p.click('.fb-sh [data-a=fb-save]');await p.waitForTimeout(200);
ok(await p.evaluate(()=>S.deals.find(x=>x.id==='V1').qa.length===2),'unticked question not added');
// too short
await p.evaluate(()=>A['fb-new']({dataset:{id:'V1'}}));await p.waitForTimeout(200);await p.click('[data-a=fb-read]');await p.waitForTimeout(100);
ok(await p.evaluate(()=>$('#toast').textContent==='Write or dictate what they said first.'),'empty note refused');
// XSS in questions
await p.evaluate(async()=>{$('#fb-n').value='x <img src=x onerror="window.__x=1"> is this ok?';await A['fb-read']($('[data-a=fb-read]'))});await p.waitForTimeout(1500);
ok(await p.evaluate(()=>!window.__x&&!document.querySelector('#fb-qs img')),'no HTML injection');
errs.push(...p.errs);await p.ctx.close()}
for(const [vp,lang] of VPS.slice(1)){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;await p.evaluate(fakeSR);await p.evaluate(seed);
await p.evaluate(()=>{A['fb-open']({dataset:{id:'V1'}});A['fb-new']({dataset:{id:'V1'}})});await p.waitForTimeout(300);
await p.fill('#fb-n',lang==='fr'?'Trop cher. Avez-vous les baux ?':'السعر مرتفع. هل لديكم عقود الإيجار؟');await p.click('[data-a=fb-read]');await p.waitForTimeout(1500);
ok(await p.evaluate(()=>$('#fb-x').value==='below'&&!!$('#fb-qs [name=fb-q]')),tag+'keywords in this language');
const ax=await axe(p,'.sheet');ok(!ax.length,tag+'axe '+ax.join());ok(await noOverflow(p),tag+'no overflow');
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
