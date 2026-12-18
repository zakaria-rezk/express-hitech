import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--hide-scrollbars']});
for (const [w,h] of [[390,844],[390,700],[360,780]]){
  const p=await b.newPage(); await p.setViewport({width:w,height:h,deviceScaleFactor:1,isMobile:true,hasTouch:true});
  await p.goto('http://localhost:3111/',{waitUntil:'networkidle2'}); await new Promise(r=>setTimeout(r,900));
  const m=await p.evaluate(()=>{
    const g=(s)=>{const e=document.querySelector(s); if(!e) return null; const r=e.getBoundingClientRect(); const cs=getComputedStyle(e); return {w:Math.round(r.width),h:Math.round(r.height),css_h:cs.height,ar:cs.aspectRatio,pos:cs.position};};
    return {box:g('.photo-box'),inner:g('.photo-inner'),frame:g('.photo-frame'),vh:innerHeight};
  });
  console.log(w+'x'+h, JSON.stringify(m));
  await p.close();
}
await b.close();
