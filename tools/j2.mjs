import puppeteer from 'puppeteer-core';
const OUT='/downloads/shots';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--hide-scrollbars']});
const p=await b.newPage();
const errs=[]; p.on('pageerror',e=>errs.push(e.message));
await p.setViewport({width:1440,height:900,deviceScaleFactor:1});
await p.goto('https://express-hitech.vercel.app/',{waitUntil:'networkidle2',timeout:60000});
await new Promise(r=>setTimeout(r,2500));
const box=await p.evaluate(()=>{const el=document.querySelector('.journey');const r=el.getBoundingClientRect();return {top:r.top+window.scrollY, h:r.height, vh:window.innerHeight};});
const go=async(pr)=>{await p.evaluate((y)=>window.scrollTo(0,y), box.top+(box.h-box.vh)*pr); await new Promise(r=>setTimeout(r,2000));};
for (const [i,pr] of [[1,0.02],[2,0.2],[3,0.35],[4,0.5],[5,0.72],[6,0.98]]) { await go(pr); await p.screenshot({path:`${OUT}/j2-${i}.png`}); }
await p.click('.theme-btn');
await new Promise(r=>setTimeout(r,1200));
for (const [i,pr] of [[1,0.02],[2,0.5],[3,0.98]]) { await go(pr); await p.screenshot({path:`${OUT}/j2L-${i}.png`}); }
console.log('ERRORS: '+(errs.length?[...new Set(errs)].slice(0,3).join(' | '):'none'));
await b.close();
