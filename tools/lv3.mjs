import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--hide-scrollbars']});
const wait=(ms)=>new Promise(r=>setTimeout(r,ms));
async function shot(w,h,file){
  const p=await b.newPage(); await p.setViewport({width:w,height:h,deviceScaleFactor:w<500?2:1,isMobile:w<500,hasTouch:w<500});
  await p.goto('https://express-hitech.vercel.app/',{waitUntil:'networkidle2',timeout:60000});
  await wait(1600);
  await p.evaluate(()=>document.querySelector('.photo-stage').scrollIntoView({block:'center'}));
  await wait(400);
  for (const label of ['التكييف','الكاميرا','الإنذار']){
    await p.evaluate((l)=>{const r=[...document.querySelectorAll('.switch-row')].find(x=>(x.textContent||'').includes(l)); const t=r?.querySelector('.sw-toggle'); if(t&&t.getAttribute('aria-checked')!=='true') t.click();},label);
    await wait(500);
  }
  const before = await p.evaluate(()=>{const r=[...document.querySelectorAll('.switch-row')].find(x=>(x.textContent||'').includes('التكييف')); return r?r.textContent.replace(/\s+/g,' '):'';});
  for (let i=0;i<6;i++){
    const cur = await p.evaluate(()=>{const r=[...document.querySelectorAll('.switch-row')].find(x=>(x.textContent||'').includes('التكييف')); const m=(r?.textContent||'').match(/(\d{2})/); return m?parseInt(m[1]):null;});
    if (cur===null||cur<=22) break;
    await p.evaluate(()=>{const r=[...document.querySelectorAll('.switch-row')].find(x=>(x.textContent||'').includes('التكييف')); const btns=[...r.querySelectorAll('.ac-step')]; btns[1]?.click();});
    await wait(350);
  }
  await wait(1400);
  const after = await p.evaluate(()=>{const r=[...document.querySelectorAll('.switch-row')].find(x=>(x.textContent||'').includes('التكييف')); return r?r.textContent.replace(/\s+/g,' '):'';});
  await p.screenshot({path:`/downloads/shots/${file}`});
  console.log(file,'| before:',before,'| after:',after);
  await p.close();
}
await shot(1440,900,'lv-1440.png');
await shot(390,844,'lv-390.png');
await b.close();
