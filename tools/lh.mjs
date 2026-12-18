import puppeteer from 'puppeteer-core';
import lighthouse from 'lighthouse';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--remote-debugging-port=9333','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});
const url='https://express-hitech.vercel.app/';
const r=await lighthouse(url,{port:9333,output:'json',logLevel:'error',formFactor:'mobile',screenEmulation:{mobile:true,width:390,height:844,deviceScaleFactor:2,disabled:false},onlyCategories:['performance','accessibility','best-practices','seo']});
const c=r.lhr.categories, a=r.lhr.audits;
console.log(JSON.stringify({perf:Math.round(c.performance.score*100),a11y:Math.round(c.accessibility.score*100),bp:Math.round(c['best-practices'].score*100),seo:Math.round(c.seo.score*100),lcp:a['largest-contentful-paint'].displayValue,cls:a['cumulative-layout-shift'].displayValue,tbt:a['total-blocking-time'].displayValue,fcp:a['first-contentful-paint'].displayValue}));
await b.close();
