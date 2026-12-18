import puppeteer from 'puppeteer-core';
import fs from 'fs';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']});
let all='';
for (const u of ['http://localhost:3111/','http://localhost:3111/en/']){
  const p=await b.newPage(); await p.setViewport({width:1440,height:900});
  await p.goto(u,{waitUntil:'networkidle2'});
  await p.evaluate(async()=>{for(let y=0;y<document.body.scrollHeight;y+=600){window.scrollTo(0,y);await new Promise(r=>setTimeout(r,60));}});
  await new Promise(r=>setTimeout(r,600));
  all += await p.evaluate(()=>document.body.innerText+' '+(document.querySelector('meta[name=description]')?.content||'')+' '+document.title);
  await p.close();
}
await b.close();
const extra='0123456789٠١٢٣٤٥٦٧٨٩٪%°—–-–·×÷←→‹›«»()[]{}.,:;!?/\\|@#$&*+=_~^<>"\'`’‘“”…';
fs.writeFileSync('/tmp/used.txt', all+extra);
console.log('chars', new Set(all+extra).size);
