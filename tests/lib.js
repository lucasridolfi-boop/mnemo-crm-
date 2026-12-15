// Shared helpers for the browser tests
const fs=require('fs'),path=require('path');
const AXE=fs.readFileSync(require.resolve('axe-core/axe.min.js'),'utf8');
const URL='file://'+path.resolve(__dirname,'../index.html')+'?demo';
const VPS=[[{width:1280,height:900},'en'],[{width:390,height:844},'fr'],[{width:360,height:740},'ar']];
async function open(b,vp,lang){const mob=vp.width<500;const ctx=await b.newContext({viewport:vp,isMobile:mob,hasTouch:mob});const p=await ctx.newPage();p.errs=[];
  p.on('pageerror',e=>p.errs.push(e.message));p.on('dialog',d=>d.accept());await p.route(/fonts|nominatim|netlify/,r=>r.abort());
  await p.goto(URL);await p.waitForTimeout(400);if(lang)await p.evaluate(l=>{S.cfg.lang=l;saveCfg();render(true)},lang);p.ctx=ctx;return p}
async function axe(p,sel){await p.waitForTimeout(700);if(!await p.evaluate(()=>!!window.axe))await p.addScriptTag({content:AXE});
  return p.evaluate(async s=>(await axe.run(s,{runOnly:['wcag2a','wcag2aa']})).violations.map(v=>v.id+':'+v.nodes.length+' '+(v.nodes[0]?.target||'')),sel)}
const noOverflow=p=>p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1);
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);return c};
module.exports={AXE,URL,VPS,open,axe,noOverflow,ok};
