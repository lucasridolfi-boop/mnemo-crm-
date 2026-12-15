// Smoke: every view and the main sheets render in en / fr / ar, desktop and phone — no JS error, no horizontal scroll, axe clean.
const {chromium}=require('playwright'),{VPS,open,axe,noOverflow,ok}=require('./lib');
(async()=>{const b=await chromium.launch();let errs=[];
for(const[vp,lang]of VPS){const p=await open(b,vp,lang),tag=`[${vp.width} ${lang}] `;
  for(const v of['today','people','network','map','deals']){await p.evaluate(v=>{closeSheet();go(v)},v);await p.waitForTimeout(350);
    ok(await noOverflow(p),tag+v+': no horizontal scroll');const a=await axe(p,'#view, main, body');ok(!a.length,tag+v+': axe '+a.join(' | '))}
  const pid=await p.evaluate(()=>S.clients[0].id);await p.evaluate(id=>go('people',id),pid);await p.waitForTimeout(350);ok(await noOverflow(p),tag+'person page: no horizontal scroll');
  {const a=await axe(p,'body');ok(!a.length,tag+'person page: axe '+a.join(' | '))}
  const sheets=[['settings',()=>A.settings()],['duplicates',()=>A.dups()],['capture',()=>A.capture({dataset:{tab:'note'}})]];
  const deals=await p.evaluate(()=>S.deals.map(d=>d.id));
  for(const id of deals)sheets.push(['deal '+id,new Function(`A['deal-edit']({dataset:{id:'${id}'}})`)]);
  for(const[name,f]of sheets){const e=await p.evaluate(`(()=>{try{(${f.toString()})();return''}catch(x){return x.message}})()`);await p.waitForTimeout(300);
    ok(!e&&await p.isVisible('.sheet'),tag+name+' sheet opens '+e);ok(await noOverflow(p),tag+name+': no horizontal scroll');}
  {await p.evaluate(()=>A.settings());const a=await axe(p,'.sheet');ok(!a.length,tag+'settings: axe '+a.join(' | '))}
  {await p.evaluate(id=>A['deal-edit']({dataset:{id}}),deals[0]);const a=await axe(p,'.sheet');ok(!a.length,tag+'deal sheet: axe '+a.join(' | '))}
  errs=errs.concat(p.errs);await p.ctx.close()}
ok(!errs.length,'no JS errors '+errs.join(' | '));await b.close()})();
