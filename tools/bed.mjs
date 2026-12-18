import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--hide-scrollbars']});
const wait=(ms)=>new Promise(r=>setTimeout(r,ms));
for (const [w,h,tag,dpr] of [[1440,900,'1440',1],[390,844,'390',2]]){
  const p=await b.newPage(); await p.setViewport({width:w,height:h,deviceScaleFactor:dpr,isMobile:w<500,hasTouch:w<500});
  await p.goto('http://localhost:3111/',{waitUntil:'networkidle2'}); await wait(1200);
  await p.evaluate(()=>{[...document.querySelectorAll('.room-btn')].find(x=>x.textContent.trim()==='غرفة النوم')?.click()}); await wait(900);
  if(w<500){ const t=await p.evaluate(()=>document.querySelector('.photo-stage').getBoundingClientRect().top+window.scrollY); await p.evaluate((y)=>window.scrollTo(0,y+140),t); await wait(500); }
  else await p.evaluate(()=>document.querySelector('.photo-stage').scrollIntoView({block:'center'})); await wait(400);
  await p.screenshot({path:`/downloads/shots/bedroom-ring-${tag}.png`});
  const m=await p.evaluate(()=>{const f=document.querySelector('.photo-frame').getBoundingClientRect();const hs=[...document.querySelectorAll('.hotspot')].map(x=>{const r=x.getBoundingClientRect();return {l:x.getAttribute('aria-label'),fx:+((r.left+r.width/2-f.left)/f.width).toFixed(3),fy:+((r.top+r.height/2-f.top)/f.height).toFixed(3)}});return hs;});
  console.log(tag,JSON.stringify(m));
  await p.close();
}
await b.close();
