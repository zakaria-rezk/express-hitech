import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--hide-scrollbars']});
async function grab(w,h,roomIdx,file,on){
  const p=await b.newPage();
  await p.setViewport({width:w,height:h,deviceScaleFactor:w<500?2:1,isMobile:w<500,hasTouch:w<500});
  await p.goto('https://express-hitech.vercel.app/',{waitUntil:'networkidle2',timeout:60000});
  await new Promise(r=>setTimeout(r,1800));
  await p.evaluate((i)=>{const el=document.querySelector('.photo-stage'); el.scrollIntoView({block:'center'}); const btns=[...document.querySelectorAll('.panel .room-btn')]; if(btns[i]) btns[i].click();},roomIdx);
  await new Promise(r=>setTimeout(r,1200));
  if(on) await p.evaluate(()=>{const sw=[...document.querySelectorAll('.switch-row')]; sw.forEach((s,i)=>{ if(i!==3) s.click(); });});
  await new Promise(r=>setTimeout(r,1200));
  await p.screenshot({path:`/downloads/shots/${file}`});
  await p.close();
}
for (let i=0;i<4;i++) await grab(1440,900,i,`room${i}-1440.png`,true);
await grab(390,844,0,'room0-390.png',true);
await grab(390,844,1,'room1-390.png',true);
console.log('ok');
await b.close();
