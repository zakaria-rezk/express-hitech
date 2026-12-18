import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--hide-scrollbars']});
const wait=(ms)=>new Promise(r=>setTimeout(r,ms));
const rooms=[['المعيشة','living','الإضاءة'],['غرفة النوم','bedroom','الإضاءة'],['المطبخ','kitchen','الموسيقى'],['التراس','terrace','الإضاءة']];
for (const [label,id,flip] of rooms){
  const p=await b.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
  await p.goto('http://localhost:3111/',{waitUntil:'networkidle2'}); await wait(1200);
  await p.evaluate((l)=>{const t=[...document.querySelectorAll('.room-btn')].find(x=>x.textContent.trim()===l); t&&t.click();},label);
  await wait(700);
  const top=await p.evaluate(()=>document.querySelector('.photo-stage').getBoundingClientRect().top+window.scrollY);
  await p.evaluate((y)=>window.scrollTo(0,y+140),top); await wait(600);
  const flipped=await p.evaluate((name)=>{
    const row=[...document.querySelectorAll('.switch-row')].find(x=>(x.textContent||'').includes(name));
    if(!row) return 'no-row';
    const sw=row.querySelector('[role=switch]'); sw.click(); return sw.getAttribute('aria-checked');
  },flip);
  await wait(1200);
  const st=await p.evaluate(()=>{
    const hdr=document.querySelector('.hdr').getBoundingClientRect();
    const box=document.querySelector('.photo-box').getBoundingClientRect();
    const f=document.querySelector('.photo-frame').getBoundingClientRect();
    return {hdrH:Math.round(hdr.height),boxTop:Math.round(box.top),boxH:Math.round(box.height),frameW:Math.round(f.width),frameH:Math.round(f.height),scrollY:Math.round(window.scrollY)};
  });
  await p.screenshot({path:`/downloads/shots/sticky-${id}-390.png`});
  const tap=await p.evaluate(()=>{const hs=[...document.querySelectorAll('.hotspot')]; if(!hs.length) return 'none'; hs[0].click(); return hs[0].getAttribute('aria-pressed');});
  await wait(900);
  const after=await p.evaluate(()=>document.querySelector('.hotspot')?.getAttribute('aria-pressed'));
  await p.screenshot({path:`/downloads/shots/sticky-${id}-390-tap.png`});
  console.log(id,'flipBefore',flipped,'sticky',JSON.stringify(st),'tapBefore',tap,'tapAfter',after);
  await p.close();
}
await b.close();
