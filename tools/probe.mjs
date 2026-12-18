import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--hide-scrollbars']});
const p=await b.newPage();
await p.setViewport({width:1440,height:900});
await p.goto('https://express-hitech.vercel.app/demo/b',{waitUntil:'networkidle2'});
await new Promise(r=>setTimeout(r,1500));
const out=await p.evaluate(()=>{
  const hs=[...document.querySelectorAll('.hotspot')];
  hs[2].click();
  const el=document.querySelector('.screen-rect');
  const cs=el?getComputedStyle(el):null;
  const r=el?el.getBoundingClientRect():null;
  return {n:hs.length, pressed:hs.map(h=>h.getAttribute('aria-pressed')), attr: el?el.getAttribute('data-on'):null,
    rect: r?[Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)]:null,
    bg: cs?cs.backgroundImage.slice(0,80):null, op: cs?cs.opacity:null, disp: cs?cs.display:null};
});
console.log(JSON.stringify(out));
// C sizing probe
const q=await b.newPage();
await q.setViewport({width:1440,height:900});
await q.goto('https://express-hitech.vercel.app/demo/c',{waitUntil:'networkidle2'});
await new Promise(r=>setTimeout(r,1200));
console.log(JSON.stringify(await q.evaluate(()=>{
  const s=document.querySelector('.plan-svg'); const w=document.querySelector('.plan-wrap'); const h=document.querySelector('.plan-hero');
  const g=el=>{const r=el.getBoundingClientRect(); return [Math.round(r.width),Math.round(r.height)];};
  return {svg:g(s), wrap:g(w), hero:g(h), svgMaxH:getComputedStyle(s).maxHeight, svgH:getComputedStyle(s).height};
})));
await b.close();
