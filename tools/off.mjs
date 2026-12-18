import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--hide-scrollbars']});
async function shot(i,file,turnOff){
  const p=await b.newPage(); await p.setViewport({width:1440,height:900});
  await p.goto('https://express-hitech.vercel.app/',{waitUntil:'networkidle2',timeout:60000});
  await new Promise(r=>setTimeout(r,1500));
  await p.evaluate((idx)=>{document.querySelector('.photo-stage').scrollIntoView({block:'center'});const b=[...document.querySelectorAll('.panel .room-btn')];if(b[idx])b[idx].click();},i);
  await new Promise(r=>setTimeout(r,800));
  await p.evaluate((off)=>{const rows=[...document.querySelectorAll('.switch-row')];
    rows.forEach(r=>{const on=r.getAttribute('aria-checked')==='true'; const label=(r.textContent||'');
      if(label.includes('الإضاءة')){ if(off&&on) r.click(); if(!off&&!on) r.click(); } else if(on) r.click(); });},turnOff);
  await new Promise(r=>setTimeout(r,1200));
  await p.screenshot({path:`/downloads/shots/${file}`}); await p.close();
}
await shot(2,'k-off.png',true); await shot(2,'k-on.png',false);
await shot(0,'l-off.png',true); await shot(0,'l-on.png',false);
console.log('ok'); await b.close();
