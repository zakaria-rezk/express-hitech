import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--hide-scrollbars']});
for (const [w,h,tag] of [[1440,900,'1440'],[390,844,'390']]){
  const p=await b.newPage(); await p.setViewport({width:w,height:h,deviceScaleFactor:w<500?2:1,isMobile:w<500,hasTouch:w<500});
  await p.goto('http://localhost:3111/',{waitUntil:'networkidle2'});
  await p.evaluate(async()=>{for(let y=0;y<document.body.scrollHeight;y+=500){window.scrollTo(0,y);await new Promise(r=>setTimeout(r,60));}});
  await p.evaluate(()=>{const s=document.querySelector('#systems')||document.querySelectorAll('section')[2]; s.scrollIntoView({block:'start'});});
  await new Promise(r=>setTimeout(r,800));
  await p.screenshot({path:`/downloads/shots/body-${tag}.png`});
  const f=await p.evaluate(()=>{const el=document.querySelector('p.lead')||document.querySelector('p'); const cs=getComputedStyle(el); return cs.fontFamily.split(',')[0]+' '+cs.fontWeight+' | text: '+(el.textContent||'').slice(0,60);});
  console.log(tag, f); await p.close();
}
await b.close();
