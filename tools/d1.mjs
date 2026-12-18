import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']});
const p=await b.newPage();
p.on('pageerror',e=>console.log('PAGEERROR',e.message.slice(0,120)));
await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
await p.goto('http://localhost:3111/',{waitUntil:'domcontentloaded'});
await new Promise(r=>setTimeout(r,1500));
console.log(await p.evaluate(()=>JSON.stringify({hdr:!!document.querySelector('.hdr'),fill:!!document.querySelector('.photo-fill'),stage:!!document.querySelector('.photo-stage')})));
await b.close();
