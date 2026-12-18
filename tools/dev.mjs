import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--hide-scrollbars']});
for (const [w,h,tag] of [[1440,900,'1440'],[390,844,'390']]){
  const p=await b.newPage(); await p.setViewport({width:w,height:h,deviceScaleFactor:w<500?2:1,isMobile:w<500,hasTouch:w<500});
  await p.goto('http://localhost:3111/',{waitUntil:'networkidle2'});
  await new Promise(r=>setTimeout(r,1000));
  await p.evaluate(async()=>{ for(let y=0;y<document.body.scrollHeight;y+=500){window.scrollTo(0,y);await new Promise(r=>setTimeout(r,90));}});
  await p.evaluate(()=>{const s=document.querySelector('#devices')||document.querySelector('.devices'); s.scrollIntoView({block:'start'});});
  await new Promise(r=>setTimeout(r,900));
  const el = await p.$('#devices');
  if (el) await el.screenshot({path:`/downloads/shots/dev-${tag}.png`});
  else await p.screenshot({path:`/downloads/shots/dev-${tag}.png`});
  const info = await p.evaluate(()=>{
    const sec=document.querySelector('#devices');
    const arts=[...document.querySelectorAll('.cat-art img')].map(i=>i.getAttribute('src'));
    return {section: !!sec, arts, plate: !!document.querySelector('.contact-plate')};
  });
  console.log(tag, JSON.stringify(info)); await p.close();
}
await b.close();
