import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--hide-scrollbars']});
for (const [w,h] of [[390,844],[1440,900]]){
  const p=await b.newPage(); await p.setViewport({width:w,height:h,deviceScaleFactor:1,isMobile:w<500,hasTouch:w<500});
  await p.goto('http://localhost:3111/',{waitUntil:'networkidle2'});
  await new Promise(r=>setTimeout(r,1200));
  const r = await p.evaluate(()=>{
    const panel=document.querySelector('.panel'); const stage=document.querySelector('.photo-stage');
    const pr=panel.getBoundingClientRect(), sr=stage.getBoundingClientRect();
    return {panelBottomInDoc:Math.round(pr.bottom+scrollY), docH:document.documentElement.scrollHeight, stageH:Math.round(sr.height), panelW:Math.round(pr.width), panelH:Math.round(pr.height)};
  });
  console.log(w, JSON.stringify(r)); await p.close();
}
await b.close();
