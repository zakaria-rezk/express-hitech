import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--hide-scrollbars','--autoplay-policy=no-user-gesture-required']});
const wait=(ms)=>new Promise(r=>setTimeout(r,ms));
const p=await b.newPage(); await p.setViewport({width:1440,height:900});
await p.goto('http://localhost:3111/',{waitUntil:'networkidle2'}); await wait(2500);
await p.evaluate(()=>document.querySelector('.photo-stage').scrollIntoView({block:'center'})); await wait(1000);
await p.evaluate(()=>{const r=[...document.querySelectorAll('.switch-row')].find(x=>(x.textContent||'').includes('الإنذار')); const t=r.querySelector('.sw-toggle'); if(t.getAttribute('aria-checked')!=='true') t.click();});
await wait(800);
const box = await p.evaluate(()=>{const b=document.querySelector('.test-siren'); if(!b) return null; const r=b.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2};});
console.log('button box', box);
if (box){ await p.mouse.click(box.x, box.y); }
let shot=false;
for (let i=0;i<20;i++){
  const s = await p.evaluate(()=>{const el=document.querySelector('.siren-flash'); return {on:el.dataset.on, op:getComputedStyle(el).opacity};});
  if (i===0||i===4) console.log(i, JSON.stringify(s));
  if (Number(s.op)>0.05){ await p.screenshot({path:'/downloads/shots/siren-1440.png'}); shot=true; break; }
  await wait(120);
}
console.log('shot',shot);
await b.close();
