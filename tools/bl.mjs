import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--hide-scrollbars']});
const wait=(ms)=>new Promise(r=>setTimeout(r,ms));
for (const [w,h,tag] of [[1440,900,'1440'],[390,844,'390']]){
  const p=await b.newPage(); await p.setViewport({width:w,height:h,deviceScaleFactor:w<500?2:1,isMobile:w<500,hasTouch:w<500});
  await p.goto('http://localhost:3111/',{waitUntil:'networkidle2'}); await wait(1200);
  await p.evaluate(()=>document.querySelector('.photo-stage').scrollIntoView({block:'center'})); await wait(400);
  await p.evaluate(()=>{const r=[...document.querySelectorAll('.switch-row')].find(x=>(x.textContent||'').includes('الستائر')); const s=r?.querySelector('input[type=range]'); if(s){const set=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set; set.call(s,'100'); s.dispatchEvent(new Event('input',{bubbles:true})); s.dispatchEvent(new Event('change',{bubbles:true}));}});
  await wait(900);
  await p.screenshot({path:`/downloads/shots/blind-${tag}.png`});
  const st = await p.evaluate(()=>{const s=document.querySelector('.photo-closed'); return {closed:!!s, op:s?getComputedStyle(s).opacity:null};});
  console.log(tag, JSON.stringify(st));
  await p.close();
}
await b.close();
