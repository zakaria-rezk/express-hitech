import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--hide-scrollbars','--autoplay-policy=no-user-gesture-required']});
async function shot(w,h,file){
  const p=await b.newPage(); await p.setViewport({width:w,height:h,deviceScaleFactor:w<500?2:1,isMobile:w<500,hasTouch:w<500});
  await p.goto('https://express-hitech.vercel.app/',{waitUntil:'networkidle2',timeout:60000});
  await new Promise(r=>setTimeout(r,1600));
  const info = await p.evaluate(()=>{
    document.querySelector('.photo-stage').scrollIntoView({block:'center'});
    const rows=[...document.querySelectorAll('.switch-row')];
    const find=(k)=>rows.find(r=>(r.textContent||'').includes(k));
    const state=(r)=>r?r.querySelector('.sw-toggle')?.getAttribute('aria-checked'):null;
    const set=(k,on)=>{const r=find(k); if(!r) return; const t=r.querySelector('.sw-toggle'); if((t.getAttribute('aria-checked')==='true')!==on) t.click();};
    set('التكييف',true); set('الكاميرا',true); set('الإنذار',true); set('الإضاءة',false);
    const ac=find('التكييف');
    let cur=null; const m=(ac?.textContent||'').match(/(\d{2})/); if(m) cur=parseInt(m[1]);
    const minus=[...(ac?.querySelectorAll('.ac-step')||[])][1];
    let clicks=0; while(minus && cur!==null && cur>22 && clicks<10){minus.click();cur--;clicks++;}
    return {cur, clicks, rows:rows.length, lights:state(find('الإضاءة')), ac:state(find('التكييف'))};
  });
  await new Promise(r=>setTimeout(r,1500));
  await p.screenshot({path:`/downloads/shots/${file}`});
  console.log(file, JSON.stringify(info)); await p.close();
}
await shot(1440,900,'lv-1440.png');
await shot(390,844,'lv-390.png');
await b.close();
