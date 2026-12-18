import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--hide-scrollbars']});
const wait=(ms)=>new Promise(r=>setTimeout(r,ms));
const setBlind=(v)=>`(()=>{const r=[...document.querySelectorAll('.switch-row')].find(x=>(x.textContent||'').includes('الستائر'));const s=r?.querySelector('input[type=range]');if(s){const set=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;set.call(s,'${v}');s.dispatchEvent(new Event('input',{bubbles:true}));s.dispatchEvent(new Event('change',{bubbles:true}));return true}return false})()`;
for (const [w,h,tag] of [[1440,900,'1440'],[390,844,'390']]){
  const p=await b.newPage(); await p.setViewport({width:w,height:h,deviceScaleFactor:w<500?2:1,isMobile:w<500,hasTouch:w<500});
  await p.goto('http://localhost:3111/',{waitUntil:'networkidle2'}); await wait(1400);
  await p.evaluate(()=>document.querySelector('.photo-stage').scrollIntoView({block:'center'})); await wait(500);
  await p.screenshot({path:`/downloads/shots/shut-open-${tag}.png`});
  const flipped=await p.evaluate(setBlind(100)); await wait(1200);
  await p.screenshot({path:`/downloads/shots/shut-closed-${tag}.png`});
  const m=await p.evaluate(()=>{
    const f=document.querySelector('.photo-frame').getBoundingClientRect();
    const img=document.querySelector('.photo-shut');
    const hs=[...document.querySelectorAll('.hotspot')].map(x=>{const r=x.getBoundingClientRect();return {l:x.getAttribute('aria-label'),fx:+((r.left+r.width/2-f.left)/f.width).toFixed(3),fy:+((r.top+r.height/2-f.top)/f.height).toFixed(3)}});
    return {frame:{w:Math.round(f.width),h:Math.round(f.height)}, shutOpacity:img?getComputedStyle(img).opacity:null, spots:hs};
  });
  console.log(tag,'flipped',flipped,JSON.stringify(m));
  await p.close();
}
await b.close();
