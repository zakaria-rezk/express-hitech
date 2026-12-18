import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']});
const p=await b.newPage();
await p.setViewport({width:390,height:844,deviceScaleFactor:1,isMobile:true,hasTouch:true});
await p.goto('https://express-hitech.vercel.app/',{waitUntil:'networkidle2'});
await new Promise(r=>setTimeout(r,1200));
console.log(JSON.stringify(await p.evaluate(()=>{
  const g=s=>{const e=document.querySelector(s); if(!e) return null; const r=e.getBoundingClientRect(); const c=getComputedStyle(e); return {r:[Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)],minH:c.minHeight,h:c.height,disp:c.display};};
  return {stage:g('.photo-stage'),box:g('.photo-box'),panel:g('.panel'),stageParent:g('.photo-stage')&&document.querySelector('.photo-stage').parentElement.className};
})));
await b.close();
