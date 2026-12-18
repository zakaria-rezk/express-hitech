import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--hide-scrollbars']});
async function shot(w,h,file,open){
  const p=await b.newPage(); await p.setViewport({width:w,height:h,deviceScaleFactor:w<500?2:1,isMobile:w<500,hasTouch:w<500});
  await p.goto('https://express-hitech.vercel.app/',{waitUntil:'networkidle2',timeout:60000});
  await new Promise(r=>setTimeout(r,1600));
  await p.evaluate((o)=>{document.querySelector('.photo-stage').scrollIntoView({block:'center'});
    [...document.querySelectorAll('.switch-row')].forEach(r=>{const on=r.getAttribute('aria-checked')==='true';
      const isBlinds=(r.textContent||'').includes('الستائر'); if(isBlinds){ if(o&&on) r.click(); if(!o&&!on) r.click(); }});},open);
  await new Promise(r=>setTimeout(r,1400));
  await p.screenshot({path:`/downloads/shots/${file}`}); await p.close();
}
await shot(1440,900,'bl-closed-1440.png',false);
await shot(1440,900,'bl-open-1440.png',true);
await shot(390,844,'bl-closed-390.png',false);
console.log('ok'); await b.close();
