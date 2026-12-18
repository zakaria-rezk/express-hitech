import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']});
for (const [w,h] of [[1440,900],[390,844]]){
  const p=await b.newPage(); await p.setViewport({width:w,height:h,isMobile:w<500,hasTouch:w<500});
  await p.goto('http://localhost:3111/',{waitUntil:'networkidle2'}); await new Promise(r=>setTimeout(r,2500));
  const c=await p.evaluate(()=>({stages:document.querySelectorAll('.photo-stage').length, flashes:document.querySelectorAll('.siren-flash').length, buttons:document.querySelectorAll('.test-siren').length, panels:document.querySelectorAll('.panel').length}));
  console.log(w, JSON.stringify(c)); await p.close();
}
await b.close();
