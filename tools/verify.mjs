import puppeteer from 'puppeteer-core';
const OUT='/downloads/shots';
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--hide-scrollbars'] });
const log=[]; const errs=[];
async function go(url,w,h,dsf,mobile){
  const p=await b.newPage();
  p.on('pageerror',e=>errs.push(e.message));
  p.on('console',m=>{if(m.type()==='error')errs.push(m.text());});
  await p.setViewport({width:w,height:h,deviceScaleFactor:dsf,isMobile:mobile,hasTouch:mobile});
  await p.goto(url,{waitUntil:'networkidle2',timeout:45000});
  await new Promise(r=>setTimeout(r,1800));
  return p;
}
{
  const p=await go('https://express-hitech.vercel.app/',1440,900,1,false);
  await p.evaluate(()=>document.querySelector('#systems').scrollIntoView({block:'start'}));
  await new Promise(r=>setTimeout(r,2200));
  await p.screenshot({path:`${OUT}/ar-systems-1440.png`});
  const vis=await p.evaluate(()=>{const el=document.querySelector('.sys-item');return getComputedStyle(el).opacity;});
  log.push('sys-item opacity '+vis);
  await p.evaluate(()=>document.querySelector('#devices').scrollIntoView({block:'start'}));
  await new Promise(r=>setTimeout(r,1600));
  await p.screenshot({path:`${OUT}/ar-devices-1440.png`});
  await p.evaluate(()=>document.querySelector('#home').scrollIntoView({block:'center'}));
  await new Promise(r=>setTimeout(r,3500));
  const fps=await p.evaluate(async()=>{let n=0;const t0=performance.now();await new Promise(r=>{const l=()=>{n++;if(performance.now()-t0<2500)requestAnimationFrame(l);else r();};requestAnimationFrame(l);});return +(n/((performance.now()-t0)/1000)).toFixed(1);});
  log.push('fps 1440 '+fps);
  const demo=await p.$('.demo-grid');
  await demo.screenshot({path:`${OUT}/ar-1440-demo-final.png`});
  await p.evaluate(()=>window.scrollTo(0,0));
  await new Promise(r=>setTimeout(r,700));
  await p.screenshot({path:`${OUT}/ar-1440-final.png`,fullPage:true});
  await p.close();
}
{
  const p=await go('https://express-hitech.vercel.app/',390,844,2,true);
  await p.evaluate(async()=>{const h=document.documentElement.scrollHeight;for(let y=0;y<h;y+=400){window.scrollTo(0,y);await new Promise(r=>setTimeout(r,60));}window.scrollTo(0,0);});
  await new Promise(r=>setTimeout(r,1800));
  await p.screenshot({path:`${OUT}/ar-390-final.png`,fullPage:true});
  await p.close();
}
{
  const p=await go('https://express-hitech.vercel.app/en/',1440,900,1,false);
  await p.evaluate(async()=>{const h=document.documentElement.scrollHeight;for(let y=0;y<h;y+=400){window.scrollTo(0,y);await new Promise(r=>setTimeout(r,60));}window.scrollTo(0,0);});
  await new Promise(r=>setTimeout(r,1800));
  await p.screenshot({path:`${OUT}/en-1440-final.png`,fullPage:true});
  await p.close();
}
console.log(log.join('\n'));
console.log('ERRORS: '+(errs.length?[...new Set(errs)].slice(0,6).join(' | '):'none'));
await b.close();
