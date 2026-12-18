import puppeteer from 'puppeteer-core';
import fs from 'fs';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']});
let all='';
for (const u of ['http://localhost:3111/','http://localhost:3111/en/']){
  const p=await b.newPage(); await p.setViewport({width:1440,height:900});
  await p.goto(u,{waitUntil:'networkidle2'});
  await p.evaluate(async()=>{for(let y=0;y<document.body.scrollHeight;y+=600){window.scrollTo(0,y);await new Promise(r=>setTimeout(r,60));}});
  await new Promise(r=>setTimeout(r,500));
  all += await p.evaluate(()=>{
    let s=document.body.innerText+' '+document.title+' ';
    for (const el of document.querySelectorAll('*')){
      for (const a of el.attributes){ if(/^(aria-label|alt|placeholder|title|content|data-label)$/.test(a.name)) s+=' '+a.value; }
    }
    return s;
  });
  await p.close();
}
await b.close();
const extra='0123456789٠١٢٣٤٥٦٧٨٩٪%°—–-·×←→‹›«»()[]{}.,:;!?/\\|@#$&*+=_~^<>"\'`’‘“”…';
fs.writeFileSync('/tmp/used.txt', all+extra);
console.log('chars', new Set(all+extra).size);
