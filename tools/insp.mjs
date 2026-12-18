import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--hide-scrollbars']});
const p=await b.newPage(); await p.setViewport({width:1440,height:900});
await p.goto('https://express-hitech.vercel.app/',{waitUntil:'networkidle2',timeout:60000});
await new Promise(r=>setTimeout(r,1500));
console.log(await p.evaluate(()=>{
  document.querySelector('.photo-stage').scrollIntoView({block:'center'});
  return [...document.querySelectorAll('.switch-row')].map(r=>r.textContent.replace(/\s+/g,' ').slice(0,80)+' || '+(r.querySelector('.sw-toggle')?.getAttribute('aria-checked')));
}));
await b.close();
