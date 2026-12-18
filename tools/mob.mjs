import puppeteer from 'puppeteer-core';
const OUT='/downloads/shots';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--hide-scrollbars']});
const p=await b.newPage();
await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await p.goto('https://express-hitech.vercel.app/',{waitUntil:'networkidle2',timeout:60000});
await new Promise(r=>setTimeout(r,2500));
const box=await p.evaluate(()=>{const el=document.querySelector('.journey');const r=el.getBoundingClientRect();return {top:r.top+window.scrollY,h:r.height,vh:window.innerHeight};});
for (const [i,pr] of [[1,0.05],[2,0.5],[3,0.97]]) {
  await p.evaluate((y)=>window.scrollTo(0,y), box.top+(box.h-box.vh)*pr);
  await new Promise(r=>setTimeout(r,2000));
  await p.screenshot({path:`${OUT}/m390-${i}.png`});
}
const ov=await p.evaluate(()=>[document.documentElement.scrollWidth, document.documentElement.clientWidth]);
console.log('390 overflow', JSON.stringify(ov));
await p.close();
const q=await b.newPage();
await q.setViewport({width:1440,height:900,deviceScaleFactor:1});
await q.goto('https://express-hitech.vercel.app/en/',{waitUntil:'networkidle2',timeout:60000});
await new Promise(r=>setTimeout(r,2000));
await q.evaluate(async()=>{const h=document.documentElement.scrollHeight;for(let y=0;y<h;y+=500){window.scrollTo(0,y);await new Promise(r=>setTimeout(r,60));}window.scrollTo(0,0);});
await new Promise(r=>setTimeout(r,1500));
await q.screenshot({path:`${OUT}/en-full-final.png`,fullPage:true});
await q.close();
console.log('done');
await b.close();
