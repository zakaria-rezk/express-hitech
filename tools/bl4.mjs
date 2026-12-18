import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--hide-scrollbars']});
async function shot(w,h,file){
  const p=await b.newPage(); await p.setViewport({width:w,height:h,deviceScaleFactor:w<500?2:1,isMobile:w<500,hasTouch:w<500});
  await p.goto('https://express-hitech.vercel.app/',{waitUntil:'networkidle2',timeout:60000});
  await new Promise(r=>setTimeout(r,1600));
  await p.evaluate(()=>{document.querySelector('.photo-stage').scrollIntoView({block:'center'});
    [...document.querySelectorAll('.switch-row')].forEach(r=>{const txt=r.textContent||'';const on=r.getAttribute('aria-checked')==='true';
      if(txt.includes('الإضاءة')&&!on) r.click();
      if(txt.includes('الستائر')&&on) r.click();});});
  await new Promise(r=>setTimeout(r,1800));
  await p.screenshot({path:`/downloads/shots/${file}`}); await p.close();
}
await shot(1440,900,'b4-closed-1440.png');
await shot(390,844,'b4-closed-390.png');
console.log('ok'); await b.close();
