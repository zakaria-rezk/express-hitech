import puppeteer from 'puppeteer-core';
const OUT='/downloads/shots';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--hide-scrollbars']});
const p=await b.newPage();
const errs=[]; p.on('pageerror',e=>errs.push('PE: '+e.message)); p.on('console',m=>{if(m.type()==='error')errs.push('CE: '+m.text());});
await p.setViewport({width:1440,height:900,deviceScaleFactor:1});
await p.goto('https://express-hitech.vercel.app/',{waitUntil:'networkidle2',timeout:60000});
await new Promise(r=>setTimeout(r,3500));
const box=await p.evaluate(()=>{const el=document.querySelector('.journey'); if(!el) return null; const r=el.getBoundingClientRect(); return {top:r.top+window.scrollY,h:r.height,vh:window.innerHeight};});
console.log('box',JSON.stringify(box));
if(box){
  for (const [i,pr] of [[1,0.02],[2,0.35],[3,0.98]]) {
    await p.evaluate((y)=>window.scrollTo(0,y), box.top+(box.h-box.vh)*pr);
    await new Promise(r=>setTimeout(r,2600));
    await p.screenshot({path:`${OUT}/j3-${i}.png`});
  }
}
console.log('ERRORS: '+(errs.length?[...new Set(errs)].slice(0,4).join(' | '):'none'));
await b.close();
