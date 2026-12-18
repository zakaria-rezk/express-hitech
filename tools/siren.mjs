import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--hide-scrollbars','--autoplay-policy=no-user-gesture-required']});
const wait=(ms)=>new Promise(r=>setTimeout(r,ms));
for (const [w,h,tag] of [[1440,900,'1440'],[390,844,'390']]){
  const p=await b.newPage(); await p.setViewport({width:w,height:h,deviceScaleFactor:w<500?2:1,isMobile:w<500,hasTouch:w<500});
  await p.goto('http://localhost:3111/',{waitUntil:'networkidle2'});
  await wait(3200);
  await p.evaluate(()=>document.querySelector('.photo-stage').scrollIntoView({block:'center'}));
  await wait(400);
  await p.evaluate(()=>{const r=[...document.querySelectorAll('.switch-row')].find(x=>(x.textContent||'').includes('الإنذار')); const t=r?.querySelector('.sw-toggle'); if(t&&t.getAttribute('aria-checked')!=='true') t.click();});
  await wait(700);
  await p.evaluate(()=>{const b=document.querySelector('.test-siren'); if(b) b.click();});
  let best=0;
  for (let i=0;i<14;i++){
    const o = await p.evaluate(()=>Number(getComputedStyle(document.querySelector('.siren-flash')).opacity));
    if (o>0.05){ await p.screenshot({path:`/downloads/shots/siren-${tag}.png`}); best=o; break; }
    await wait(120);
  }
  console.log(tag,'flash',best);
  await p.close();
}
await b.close();
