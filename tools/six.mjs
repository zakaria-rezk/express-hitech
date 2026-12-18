import puppeteer from 'puppeteer-core';
const OUT='/downloads/shots';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--hide-scrollbars']});
const p=await b.newPage();
const errs=[]; p.on('pageerror',e=>errs.push(e.message));
await p.setViewport({width:1440,height:900,deviceScaleFactor:1});
await p.goto('https://express-hitech.vercel.app/',{waitUntil:'networkidle2',timeout:60000});
await new Promise(r=>setTimeout(r,2500));
const box=await p.evaluate(()=>{const el=document.querySelector('.journey');const r=el.getBoundingClientRect();return {top:r.top+window.scrollY,h:r.height,vh:window.innerHeight};});
const at=async(pr)=>{await p.evaluate((y)=>window.scrollTo(0,y), box.top+(box.h-box.vh)*pr); await new Promise(r=>setTimeout(r,1900));};
const pts=[0.02,0.2,0.38,0.55,0.75,0.97];
for (let i=0;i<pts.length;i++){ await at(pts[i]); await p.screenshot({path:`${OUT}/six-d${i+1}.png`}); }
await p.click('.theme-btn');
await new Promise(r=>setTimeout(r,1500));
for (let i=0;i<pts.length;i++){ await at(pts[i]); await p.screenshot({path:`${OUT}/six-l${i+1}.png`}); }
console.log('ERRORS: '+(errs.length?[...new Set(errs)].slice(0,3).join(' | '):'none'));
await b.close();
