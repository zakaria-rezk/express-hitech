import puppeteer from 'puppeteer-core';
const wait=(ms)=>new Promise(r=>setTimeout(r,ms));
for (const [w,h,tag] of [[1440,900,'1440'],[390,844,'390']]){
  const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--hide-scrollbars','--autoplay-policy=no-user-gesture-required']});
  const p=await b.newPage(); await p.setViewport({width:w,height:h,deviceScaleFactor:w<500?2:1,isMobile:w<500,hasTouch:w<500});
  await p.goto('http://localhost:3111/',{waitUntil:'networkidle2'});
  await wait(2500);
  await p.evaluate(()=>document.querySelector('.photo-stage').scrollIntoView({block:'center'}));
  await wait(1200);
  // arm
  for (let i=0;i<3;i++){
    const armed = await p.evaluate(()=>{
      const r=[...document.querySelectorAll('.switch-row')].find(x=>(x.textContent||'').includes('الإنذار'));
      const t=r?.querySelector('.sw-toggle'); if(!t) return 'no-row';
      if(t.getAttribute('aria-checked')==='true') return 'armed';
      t.click(); return 'clicked';
    });
    await wait(600);
    if (armed==='armed') break;
  }
  let has=false;
  for (let i=0;i<10;i++){ has = await p.evaluate(()=>!!document.querySelector('.test-siren')); if (has) break; await wait(300); }
  const clicked = await p.evaluate(()=>{const b=document.querySelector('.test-siren'); if(!b) return false; b.click(); return true;});
  let shot=false;
  for (let i=0;i<20;i++){
    const o = await p.evaluate(()=>Number(getComputedStyle(document.querySelector('.siren-flash')).opacity));
    if (o>0.05){ await p.screenshot({path:`/downloads/shots/siren-${tag}.png`}); shot=true; break; }
    await wait(120);
  }
  console.log(tag,{has,clicked,shot});
  await p.close(); await b.close();
}
