import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']});
const p=await b.newPage(); await p.setViewport({width:1440,height:900});
await p.goto('http://localhost:3111/',{waitUntil:'networkidle2'});
const r=await p.evaluate(()=>{
  const out={};
  for (const el of document.querySelectorAll('h1,h2,h3,p,a,span,li,button')) {
    const cs=getComputedStyle(el); const ff=cs.fontFamily.split(',')[0].replace(/["']/g,'');
    const k=ff+'|'+cs.fontWeight; out[k]=(out[k]||0)+1;
  }
  return out;
});
console.log(JSON.stringify(r,null,1));
await b.close();
