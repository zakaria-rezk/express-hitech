import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--hide-scrollbars']});
const p=await b.newPage();
await p.setViewport({width:1440,height:900});
await p.goto('https://express-hitech.vercel.app/',{waitUntil:'networkidle2'});
await new Promise(r=>setTimeout(r,1500));
console.log(JSON.stringify(await p.evaluate(()=>{
  const g=s=>{const e=document.querySelector(s); if(!e) return null; const r=e.getBoundingClientRect(); return [Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)];};
  return {box:g('.photo-box'), img:g('.photo-img'), blinds:g('.blinds-rect'), slat:g('.blinds-slat'), slats:g('.blinds-slats'),
    panel:g('.panel'), stage:g('.photo-stage'), hs:[...document.querySelectorAll('.hotspot')].map(e=>{const r=e.getBoundingClientRect();return [Math.round(r.x),Math.round(r.y)];})};
})));
await b.close();
