// jh: translate — in a draft (EN / FR / AR chips under the text): replaced in place, Undo brings the original back, the
// prompt asks to keep figures and names, a figure missing from the translation is pointed out, same language refused,
// no AI → a clear message and the text untouched; the sheet of its own (palette): original and translation side by side,
// target chosen, editable result, Copy; language detection; injection, axe, overflow, 0 JS errors
const {chromium}=require('playwright');const {VPS,open,axe,noOverflow,ok}=require('./lib');
(async()=>{const b=await chromium.launch();let errs=[];
for(const [vp,lang] of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;
ok(await p.evaluate(()=>trLangOf('Bonjour, nous vous remercions')==='fr'&&trLangOf('Thank you for the call')==='en'&&trLangOf('شكرا على الاتصال')==='ar'),tag+'language detection');
ok(await p.evaluate(()=>trFigs('Price USD 12,500,000 and 30% by 15 March','السعر 12.500.000 دولار و30٪ بحلول 15 مارس').length===0&&trFigs('Price 12 m, exclusivity 45 days','Prix 12 M, exclusivité 30 jours').join()==='45'),tag+'figure check (separators, Arabic text) '+await p.evaluate(()=>trFigs('Price 12 m, exclusivity 45 days','Prix 12 M, exclusivité 30 jours').join()));
await p.evaluate(()=>{const c=S.clients[0];MSG.id=c.id;MSG.ai='Dear Karim, the price is USD 12 m with 45 days of exclusivity. <img src=x onerror="window.__x=1">';MSG.pick='ai';draftSheet();
  window.__q='';window.ai=async q=>{window.__q=q;return 'Cher Karim, le prix est de 12 M USD avec 30 jours d’exclusivité.'}});
await p.waitForTimeout(150);
ok(await p.evaluate(()=>document.querySelectorAll('.tr-row .tr-c .chip').length===3),tag+'3 language chips in the draft');
ok(!(await axe(p,'.sheet')).length,tag+'axe draft '+(await axe(p,'.sheet')).join());
ok(await noOverflow(p),tag+'no overflow draft');
await p.evaluate(()=>$('.tr-row [data-k=fr]').click());await p.waitForTimeout(250);
const D=await p.evaluate(()=>({v:$('#draft-t').value,q:__q,w:$('#tr-dw').textContent}));
ok(D.v.startsWith('Cher Karim')&&/French/.test(D.q)&&/exactly as written/.test(D.q)&&D.q.includes('USD 12 m'),tag+'translated in place, prompt keeps figures and names');
ok(D.w.includes('45'),tag+'missing figure pointed out '+D.w);
await p.evaluate(()=>$('#toast button').click());await p.waitForTimeout(100);
ok(await p.evaluate(()=>$('#draft-t').value.startsWith('Dear Karim')&&!$('#tr-dw').textContent),tag+'Undo brings the original back');
// same language
await p.evaluate(()=>$('.tr-row [data-k=en]').click());await p.waitForTimeout(100);
ok(await p.evaluate(()=>$('#draft-t').value.startsWith('Dear Karim')&&$('#toast').textContent.includes(t('The message is already in this language.'))),tag+'same language refused');
// no AI
await p.evaluate(()=>{window.ai=async()=>{throw Object.assign(new Error('Access code required'),{status:401})}});
await p.evaluate(()=>$('.tr-row [data-k=ar]').click());await p.waitForTimeout(250);
ok(await p.evaluate(()=>$('#draft-t').value.startsWith('Dear Karim')&&$('#tr-dw').textContent.length>10&&![...document.querySelectorAll('.tr-c .chip')].some(b=>b.disabled)),tag+'no AI: clear message, text untouched, chips usable');
// sheet of its own
await p.evaluate(()=>{closeSheet();window.ai=async q=>{window.__q=q;return 'مرحبًا، نؤكد العرض بقيمة 12 مليون دولار.'};palMore().find(x=>x[0]==='Translate a text')[2]()});await p.waitForTimeout(150);
ok(await p.evaluate(()=>!!$('.tr-sh #tr-src')&&!!$('.tr-sh #tr-out')),tag+'sheet: original and translation');
await p.fill('#tr-src','Hello, we confirm the offer of USD 12 million. <b>bold</b>');await p.evaluate(()=>$('.tr-sh [data-a=tr-to][data-k=ar]').click());await p.waitForTimeout(100);
ok(await p.evaluate(()=>$('.tr-sh .tr-c .chip.on').dataset.k==='ar'&&$('#tr-src').value.includes('USD 12 million')),tag+'target chosen, text kept');
await p.evaluate(()=>$('[data-a=tr-go]').click());await p.waitForTimeout(300);
const T=await p.evaluate(()=>({out:$('#tr-out').value,q:__q,w:$('#tr-w').textContent,copy:!!$('[data-a=tr-copy]'),b:!!$('.tr-sh b')}));
ok(T.out.includes('12 مليون')&&/Arabic/.test(T.q)&&!T.w&&T.copy&&!T.b,tag+'translated, figures found, Copy, escaped');
ok(!(await axe(p,'.sheet')).length,tag+'axe sheet '+(await axe(p,'.sheet')).join());
ok(await noOverflow(p),tag+'no overflow sheet');
await p.fill('#tr-out','نص معدّل');ok(await p.evaluate(()=>TR.out==='نص معدّل'),tag+'result editable');
ok(!(await p.evaluate(()=>window.__x)),tag+'no injection');
await p.evaluate(()=>closeSheet());
errs.push(...p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
