import puppeteer from 'puppeteer-core';
const OUT='/downloads/shots';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--hide-scrollbars']});
const p=await b.newPage();
const errs=[]; p.on('pageerror',e=>errs.push(e.message));
await p.setViewport({width:1440,height:900,deviceScaleFactor:1});
await p.goto('https://express-hitech.vercel.app/',{waitUntil:'networkidle2',timeout:60000});
await new Promise(r=>setTimeout(r,3000));
const box=await p.evaluate(()=>{const el=document.querySelector('.journey');const r=el.getBoundingClientRect();return {top:r.top+window.scrollY, h:r.height, vh:window.innerHeight};});
console.log('journey box', JSON.stringify(box));
for (const [i,pr] of [[1,0.06],[2,0.34],[3,0.55],[4,0.78],[5,0.97]]) {
  await p.evaluate((y)=>window.scrollTo(0,y), box.top + (box.h - box.vh) * pr);
  await new Promise(r=>setTimeout(r,2200));
  await p.screenshot({path:`${OUT}/journey-${i}.png`});
}
await p.click('.theme-btn');
await new Promise(r=>setTimeout(r,1600));
await p.screenshot({path:`${OUT}/journey-light.png`});
console.log('ERRORS: '+(errs.length?[...new Set(errs)].slice(0,4).join(' | '):'none'));
await b.close();
