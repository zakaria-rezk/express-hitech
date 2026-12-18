import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--hide-scrollbars']});
for (const [w,h,tag] of [[1440,900,'1440'],[390,844,'390']]){
  const p=await b.newPage(); await p.setViewport({width:w,height:h,deviceScaleFactor:w<500?2:1,isMobile:w<500,hasTouch:w<500});
  await p.goto('http://localhost:3111/',{waitUntil:'networkidle2'});
  await new Promise(r=>setTimeout(r,1200));
  await p.screenshot({path:`/downloads/shots/hero-${tag}.png`});
  const fonts=await p.evaluate(()=>{const cs=getComputedStyle(document.querySelector('h1'));return cs.fontFamily+' | '+cs.fontWeight;});
  console.log(tag, fonts); await p.close();
}
await b.close();
