import puppeteer from 'puppeteer-core';
const OUT='/downloads/shots';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--hide-scrollbars']});
const base='https://express-hitech.vercel.app';
const errs=[];
async function shot(url,file,fn){
  const p=await b.newPage();
  p.on('pageerror',e=>errs.push(url+': '+e.message));
  await p.setViewport({width:1440,height:900,deviceScaleFactor:1});
  await p.goto(url,{waitUntil:'networkidle2',timeout:60000});
  await new Promise(r=>setTimeout(r,2500));
  if(fn) await fn(p);
  await p.screenshot({path:`${OUT}/${file}`});
  await p.close();
}
await shot(base+'/demo/a','dA.png',async(p)=>{await new Promise(r=>setTimeout(r,1800));});
await shot(base+'/demo/b','dB.png',async(p)=>{
  await p.evaluate(()=>{document.querySelectorAll('.hotspot').forEach((el,i)=>{if(i!==2) el.click();});});
  await new Promise(r=>setTimeout(r,1800));
});
await shot(base+'/demo/c','dC.png',async(p)=>{
  const box=await p.evaluate(()=>{const el=document.querySelector('.plan-stage');const r=el.getBoundingClientRect();return {top:r.top+window.scrollY,h:r.height,vh:window.innerHeight};});
  await p.evaluate((y)=>window.scrollTo(0,y), box.top+(box.h-box.vh)*0.42);
  await new Promise(r=>setTimeout(r,1500));
});
console.log('ERR: '+(errs.length?errs.slice(0,3).join(' | '):'none'));
await b.close();
