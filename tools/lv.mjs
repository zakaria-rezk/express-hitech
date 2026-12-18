import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--hide-scrollbars','--autoplay-policy=no-user-gesture-required']});
async function shot(w,h,file){
  const p=await b.newPage(); await p.setViewport({width:w,height:h,deviceScaleFactor:w<500?2:1,isMobile:w<500,hasTouch:w<500});
  await p.goto('https://express-hitech.vercel.app/',{waitUntil:'networkidle2',timeout:60000});
  await new Promise(r=>setTimeout(r,1600));
  await p.evaluate(()=>{
    document.querySelector('.photo-stage').scrollIntoView({block:'center'});
    const rows=[...document.querySelectorAll('.switch-row')];
    const find=(k)=>rows.find(r=>(r.textContent||'').includes(k));
    const tog=(k)=>{const r=find(k); if(!r) return; const b=r.querySelector('.sw-toggle'); const on=b.getAttribute('aria-checked')==='true'; if(!on) b.click();};
    tog('التكييف'); tog('الكاميرا'); tog('الإنذار');
    const ac=find('التكييف'); if(ac){const minus=[...ac.querySelectorAll('.step')][1]; if(minus){minus.click();minus.click();}}
  });
  await new Promise(r=>setTimeout(r,1500));
  await p.screenshot({path:`/downloads/shots/${file}`});
  const rows = await p.evaluate(()=>document.querySelectorAll('.switch-row').length);
  console.log('rows',rows); await p.close();
}
await shot(1440,900,'lv-1440.png');
await shot(390,844,'lv-390.png');
await b.close();
