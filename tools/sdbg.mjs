import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required']});
const wait=(ms)=>new Promise(r=>setTimeout(r,ms));
const p=await b.newPage(); await p.setViewport({width:1440,height:900});
await p.goto('http://localhost:3111/',{waitUntil:'networkidle2'}); await wait(1200);
await p.evaluate(()=>document.querySelector('.photo-stage').scrollIntoView({block:'center'})); await wait(300);
await p.evaluate(()=>{const r=[...document.querySelectorAll('.switch-row')].find(x=>(x.textContent||'').includes('الإنذار')); const t=r?.querySelector('.sw-toggle'); if(t&&t.getAttribute('aria-checked')!=='true') t.click();});
await wait(600);
const clicked = await p.evaluate(()=>{const b=document.querySelector('.test-siren'); if(!b) return 'no-button'; b.click(); return 'clicked';});
for (let i=0;i<8;i++){
  await wait(250);
  const s = await p.evaluate(()=>{const el=document.querySelector('.siren-flash'); const cs=el?getComputedStyle(el):null; return {on:el?.dataset.on, op:cs?.opacity, anim:cs?.animationName};});
  console.log(i, clicked, JSON.stringify(s));
}
await b.close();
