// Every literal t('…') key used in index.html must exist in L.fr and L.ar.
const fs=require('fs'),{chromium}=require('playwright');
(async()=>{const src=fs.readFileSync(__dirname+'/../index.html','utf8');const keys=new Set();
  for(const m of src.matchAll(/\bt\('((?:[^'\\]|\\.)*)'/g))keys.add(m[1].replace(/\\'/g,"'").replace(/\\n/g,'\n').replace(/\\\\/g,'\\'));
  const b=await chromium.launch(),p=await b.newPage();await p.route(/fonts|nominatim|netlify/,r=>r.abort());await p.goto('file://'+require('path').resolve(__dirname,'../index.html')+'?demo');await p.waitForTimeout(300);
  const miss=await p.evaluate(ks=>{const o={fr:[],ar:[]};for(const k of ks)for(const l of['fr','ar'])if(!(k in L[l]))o[l].push(k);return o},[...keys]);
  for(const l of['fr','ar']){console.log(`\nMissing in ${l}: ${miss[l].length}`);miss[l].slice(0,40).forEach(k=>console.log('  '+k))}
  console.log((miss.fr.length||miss.ar.length?'FAIL':'PASS')+' i18n: '+keys.size+' keys checked');await b.close()})();
