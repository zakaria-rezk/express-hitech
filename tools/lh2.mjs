import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']});
const p=await b.newPage();
const r={};
for (const [k,u] of [['ar','https://express-hitech.vercel.app/'],['en','https://express-hitech.vercel.app/en/']]){
  await p.goto(u,{waitUntil:'networkidle2',timeout:60000});
  const m=await p.evaluate(()=>{const nav=performance.getEntriesByType('navigation')[0]||{};const lcp=performance.getEntriesByType('largest-contentful-paint').pop();return {ttfb:Math.round(nav.responseStart||0),dcl:Math.round(nav.domContentLoadedEventEnd||0),load:Math.round(nav.loadEventEnd||0),lcp:lcp?Math.round(lcp.startTime):null,transfers:performance.getEntriesByType('resource').length};});
  r[k]=m;
}
console.log(JSON.stringify(r)); await b.close();
