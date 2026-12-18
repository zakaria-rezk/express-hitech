import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--hide-scrollbars']});
const wait=(ms)=>new Promise(r=>setTimeout(r,ms));
const setBlind=(v)=>`(()=>{const r=[...document.querySelectorAll('.switch-row')].find(x=>(x.textContent||'').includes('الستائر'));const s=r?.querySelector('input[type=range]');if(s){const set=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;set.call(s,'${v}');s.dispatchEvent(new Event('input',{bubbles:true}));s.dispatchEvent(new Event('change',{bubbles:true}));return true}return false})()`;
const room=(l)=>`[...document.querySelectorAll('.room-btn')].find(x=>x.textContent.trim()==='${l}')?.click()`;
// desktop, all four rooms
for (const [label,id] of [['المعيشة','living'],['غرفة النوم','bedroom'],['المطبخ','kitchen'],['التراس','terrace']]){
  const p=await b.newPage(); await p.setViewport({width:1440,height:900,deviceScaleFactor:1});
  await p.goto('http://localhost:3111/',{waitUntil:'networkidle2'}); await wait(1200);
  await p.evaluate(room(label)); await wait(800);
  await p.evaluate(()=>document.querySelector('.photo-stage').scrollIntoView({block:'center'})); await wait(500);
  await p.screenshot({path:`/downloads/shots/room-${id}-1440.png`});
  if(id==='living'){
    await p.evaluate(setBlind(100)); await wait(1300);
    await p.screenshot({path:'/downloads/shots/shut-closed-1440.png'});
    const rows=await p.evaluate(()=>[...document.querySelectorAll('.switch-row .sw-name')].map(x=>x.textContent));
    console.log('living rows', JSON.stringify(rows));
  } else {
    const rows=await p.evaluate(()=>[...document.querySelectorAll('.switch-row .sw-name')].map(x=>x.textContent));
    console.log(id,'rows', JSON.stringify(rows));
  }
  await p.close();
}
// phone: living, open and shut, pinned
{
  const p=await b.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
  await p.goto('http://localhost:3111/',{waitUntil:'networkidle2'}); await wait(1300);
  const top=await p.evaluate(()=>document.querySelector('.photo-stage').getBoundingClientRect().top+window.scrollY);
  await p.evaluate((y)=>window.scrollTo(0,y+140),top); await wait(500);
  await p.screenshot({path:'/downloads/shots/phone-living-open.png'});
  await p.evaluate(setBlind(100)); await wait(1400);
  await p.screenshot({path:'/downloads/shots/phone-living-shut.png'});
  await p.evaluate(setBlind(50)); await wait(1200);
  await p.screenshot({path:'/downloads/shots/phone-living-half.png'});
  console.log('phone pinned', JSON.stringify(await p.evaluate(()=>{const h=document.querySelector('.hdr').getBoundingClientRect(),b=document.querySelector('.photo-box').getBoundingClientRect();return {hdr:Math.round(h.height),boxTop:Math.round(b.top)}})));
  await p.close();
}
await b.close();
