import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--hide-scrollbars']});
const wait=(ms)=>new Promise(r=>setTimeout(r,ms));
async function shot(w,h,file){
  const p=await b.newPage(); await p.setViewport({width:w,height:h,deviceScaleFactor:w<500?2:1,isMobile:w<500,hasTouch:w<500});
  await p.goto('http://localhost:3111/',{waitUntil:'networkidle2',timeout:60000});
  await wait(1500);
  await p.evaluate(()=>document.querySelector('.photo-stage').scrollIntoView({block:'center'})); await wait(400);
  const set = async (l,on)=>{ await p.evaluate((l,on)=>{const r=[...document.querySelectorAll('.switch-row')].find(x=>(x.textContent||'').includes(l)); const t=r?.querySelector('.sw-toggle'); if(t&&(t.getAttribute('aria-checked')==='true')!==on) t.click();},l,on); await wait(420); };
  for (const l of ['التكييف','الكاميرا','الإنذار','الإضاءة']) await set(l, l==='الإضاءة'?false:true);
  for (let i=0;i<6;i++){
    const cur = await p.evaluate(()=>{const r=[...document.querySelectorAll('.switch-row')].find(x=>(x.textContent||'').includes('التكييف')); const m=(r?.textContent||'').match(/([0-9]{2})/); return m?parseInt(m[1]):null;});
    if (cur===null||cur<=22) break;
    await p.evaluate(()=>{const r=[...document.querySelectorAll('.switch-row')].find(x=>(x.textContent||'').includes('التكييف')); const btns=[...r.querySelectorAll('.ac-step')]; btns[1]?.click();}); await wait(320);
  }
  await wait(1500);
  const st = await p.evaluate(()=>[...document.querySelectorAll('.switch-row')].map(r=>r.textContent.replace(/\s+/g,' ')));
  const box = await p.evaluate(()=>{const el=document.querySelector('.panel'); const r=el.getBoundingClientRect(); return {w:Math.round(r.width),h:Math.round(r.height),top:Math.round(r.top)};});
  await p.screenshot({path:`/downloads/shots/${file}`});
  console.log(file, JSON.stringify(box)); console.log(st.join(' | '));
  await p.close();
}
await shot(1440,900,'loc-1440.png');
await shot(390,844,'loc-390.png');
await b.close();
