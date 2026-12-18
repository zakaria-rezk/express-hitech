import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--hide-scrollbars']});
async function grab(w,h,i,file,all){
  const p=await b.newPage();
  await p.setViewport({width:w,height:h,deviceScaleFactor:w<500?2:1,isMobile:w<500,hasTouch:w<500});
  await p.goto('https://express-hitech.vercel.app/',{waitUntil:'networkidle2',timeout:60000});
  await new Promise(r=>setTimeout(r,1700));
  await p.evaluate((idx)=>{document.querySelector('.photo-stage').scrollIntoView({block:'center'}); const btns=[...document.querySelectorAll('.panel .room-btn')]; if(btns[idx]) btns[idx].click();},i);
  await new Promise(r=>setTimeout(r,900));
  if(all) await p.evaluate(()=>{[...document.querySelectorAll('.switch-row')].forEach(s=>{ if(s.getAttribute('aria-checked')==='false') s.click(); });});
  await new Promise(r=>setTimeout(r,1100));
  await p.screenshot({path:`/downloads/shots/${file}`});
  await p.close();
}
for (let i=0;i<4;i++) await grab(1440,900,i,`f${i}-1440.png`,true);
for (let i=0;i<4;i++) await grab(390,844,i,`f${i}-390.png`,true);
console.log('ok');
await b.close();
