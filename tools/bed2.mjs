import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--hide-scrollbars']});
const wait=(ms)=>new Promise(r=>setTimeout(r,ms));
for (const [w,h,tag,dpr] of [[1440,900,'1440',1],[390,844,'390',2]]){
  const p=await b.newPage(); await p.setViewport({width:w,height:h,deviceScaleFactor:dpr,isMobile:w<500,hasTouch:w<500});
  await p.goto('http://localhost:3111/',{waitUntil:'networkidle2'}); await wait(1200);
  await p.evaluate(()=>{[...document.querySelectorAll('.room-btn')].find(x=>x.textContent.trim()==='غرفة النوم')?.click()}); await wait(900);
  if(w<500){ const t=await p.evaluate(()=>document.querySelector('.photo-stage').getBoundingClientRect().top+window.scrollY); await p.evaluate((y)=>window.scrollTo(0,y+140),t); await wait(500); }
  else await p.evaluate(()=>document.querySelector('.photo-stage').scrollIntoView({block:'center'})); await wait(400);
  await p.screenshot({path:`/downloads/shots/bedring-${tag}.png`});
  const box=await p.evaluate(()=>{const f=document.querySelector('.photo-frame').getBoundingClientRect();return {x:f.left+scrollX+f.width*0.673,y:f.top+scrollY+f.height*0.474,w:f.width,h:f.height}});
  const pad=Math.round(box.w*0.09);
  await p.screenshot({path:`/downloads/shots/bedring-${tag}-crop.png`,clip:{x:Math.max(0,box.x-pad),y:Math.max(0,box.y-pad*0.7),width:pad*2,height:pad*1.6}});
  console.log(tag,JSON.stringify({frame:Math.round(box.w)+'x'+Math.round(box.h)}));
  await p.close();
}
await b.close();
