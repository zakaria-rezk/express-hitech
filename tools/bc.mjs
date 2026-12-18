import puppeteer from 'puppeteer-core';
const OUT='/downloads/shots';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--hide-scrollbars']});
const base='https://express-hitech.vercel.app';
const errs=[];
async function page(url,w,h,dsf){
  const p=await b.newPage();
  p.on('pageerror',e=>errs.push(url+': '+e.message));
  await p.setViewport({width:w,height:h,deviceScaleFactor:dsf||1,isMobile:w<500,hasTouch:w<500});
  await p.goto(url,{waitUntil:'networkidle2',timeout:60000});
  await new Promise(r=>setTimeout(r,2200));
  return p;
}
// B: turn on lamp + blinds + screen
let p=await page(base+'/demo/b',1440,900,1);
await p.evaluate(()=>{const hs=[...document.querySelectorAll('.hotspot')]; [0,1,2].forEach(i=>hs[i].click());});
await new Promise(r=>setTimeout(r,1400));
await p.screenshot({path:`${OUT}/b2-1440.png`});
await p.close();
p=await page(base+'/demo/b',390,844,2);
await p.evaluate(()=>{const hs=[...document.querySelectorAll('.hotspot')]; [0,1].forEach(i=>hs[i].click());});
await new Promise(r=>setTimeout(r,1400));
await p.screenshot({path:`${OUT}/b2-390.png`});
await p.close();
// C
p=await page(base+'/demo/c',1440,900,1);
const box=await p.evaluate(()=>{const el=document.querySelector('.plan-stage');const r=el.getBoundingClientRect();return {top:r.top+window.scrollY,h:r.height,vh:window.innerHeight};});
await p.evaluate((y)=>window.scrollTo(0,y), box.top+(box.h-box.vh)*0.42);
await new Promise(r=>setTimeout(r,1500));
await p.screenshot({path:`${OUT}/c2-1440.png`});
await p.close();
p=await page(base+'/demo/c',390,844,2);
const box2=await p.evaluate(()=>{const el=document.querySelector('.plan-stage');const r=el.getBoundingClientRect();return {top:r.top+window.scrollY,h:r.height,vh:window.innerHeight};});
await p.evaluate((y)=>window.scrollTo(0,y), box2.top+(box2.h-box2.vh)*0.6);
await new Promise(r=>setTimeout(r,1500));
await p.screenshot({path:`${OUT}/c2-390.png`});
await p.close();
console.log('ERR: '+(errs.length?errs.slice(0,3).join(' | '):'none'));
await b.close();
