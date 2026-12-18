import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--hide-scrollbars']});
const p=await b.newPage();
await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await p.goto('https://express-hitech.vercel.app/',{waitUntil:'networkidle2',timeout:60000});
await new Promise(r=>setTimeout(r,3000));
const box=await p.evaluate(()=>{const el=document.querySelector('.journey');const r=el.getBoundingClientRect();return {top:r.top+window.scrollY,h:r.height,vh:window.innerHeight};});
for (const [i,pr] of [[1,0.05],[2,0.5]]) {
  await p.evaluate((y)=>window.scrollTo(0,y), box.top+(box.h-box.vh)*pr);
  await new Promise(r=>setTimeout(r,2200));
  await p.screenshot({path:`/downloads/shots/m2-${i}.png`});
}
await b.close(); console.log('ok');
