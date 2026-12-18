import fs from 'node:fs';
import puppeteer from 'puppeteer-core';
const OUT = '/downloads/shots';
fs.mkdirSync(OUT, { recursive: true });
const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome', headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader', '--hide-scrollbars'],
});
const log = [];
const errs = [];
async function page(url, w, h, dsf, mobile) {
  const p = await browser.newPage();
  p.on('pageerror', (e) => errs.push(e.message));
  p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await p.setViewport({ width: w, height: h, deviceScaleFactor: dsf, isMobile: mobile, hasTouch: mobile });
  await p.goto(url, { waitUntil: 'networkidle2', timeout: 45000 });
  await new Promise((r) => setTimeout(r, 1500));
  await p.evaluate(async () => {
    const h = document.documentElement.scrollHeight;
    for (let y = 0; y < h; y += 500) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 70)); }
    window.scrollTo(0, 0);
  });
  await new Promise((r) => setTimeout(r, 500));
  return p;
}
// AR 1440
{
  const p = await page('https://express-hitech.vercel.app/', 1440, 900, 1, false);
  await p.evaluate(() => document.querySelector('#home').scrollIntoView({ block: 'center' }));
  await new Promise((r) => setTimeout(r, 4000));
  const fps = await p.evaluate(async () => { let n = 0; const t0 = performance.now(); await new Promise((r) => { const l = () => { n++; if (performance.now() - t0 < 2500) requestAnimationFrame(l); else r(); }; requestAnimationFrame(l); }); return +(n / ((performance.now() - t0) / 1000)).toFixed(1); });
  log.push('AR1440 fps ' + fps);
  const demo = await p.$('.demo-grid');
  await demo.screenshot({ path: `${OUT}/ar-1440-demo-dark.png` });
  await p.click('#scene-morning');
  await new Promise((r) => setTimeout(r, 1800));
  await demo.screenshot({ path: `${OUT}/ar-1440-demo-morning.png` });
  await p.click('#scene-cinema');
  await new Promise((r) => setTimeout(r, 1800));
  await demo.screenshot({ path: `${OUT}/ar-1440-demo-cinema.png` });
  await p.evaluate(() => window.scrollTo(0, 0));
  await new Promise((r) => setTimeout(r, 600));
  await p.screenshot({ path: `${OUT}/ar-1440-dark-full.png`, fullPage: true });
  await p.click('.theme-btn');
  await new Promise((r) => setTimeout(r, 1500));
  await p.evaluate(() => document.querySelector('#home').scrollIntoView({ block: 'center' }));
  await new Promise((r) => setTimeout(r, 900));
  await demo.screenshot({ path: `${OUT}/ar-1440-demo-light.png` });
  await p.evaluate(() => window.scrollTo(0, 0));
  await new Promise((r) => setTimeout(r, 800));
  await p.screenshot({ path: `${OUT}/ar-1440-light-full.png`, fullPage: true });
  log.push('theme after toggle ' + (await p.evaluate(() => document.documentElement.getAttribute('data-theme'))));
  await p.reload({ waitUntil: 'networkidle2' });
  log.push('theme after reload ' + (await p.evaluate(() => document.documentElement.getAttribute('data-theme'))));
  await p.close();
}
// AR 390
{
  const p = await page('https://express-hitech.vercel.app/', 390, 844, 2, true);
  await p.evaluate(() => document.querySelector('#home').scrollIntoView({ block: 'center' }));
  await new Promise((r) => setTimeout(r, 3500));
  const demo = await p.$('.demo-grid');
  await demo.screenshot({ path: `${OUT}/ar-390-demo-dark.png` });
  await p.evaluate(() => window.scrollTo(0, 0));
  await new Promise((r) => setTimeout(r, 600));
  await p.screenshot({ path: `${OUT}/ar-390-dark-full.png`, fullPage: true });
  log.push('AR390 overflow ' + JSON.stringify(await p.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth])));
  await p.close();
}
// EN 1440 + 390
{
  const p = await page('https://express-hitech.vercel.app/en/', 1440, 900, 1, false);
  await p.evaluate(() => document.querySelector('#home').scrollIntoView({ block: 'center' }));
  await new Promise((r) => setTimeout(r, 4000));
  const demo = await p.$('.demo-grid');
  await demo.screenshot({ path: `${OUT}/en-1440-demo-dark.png` });
  await p.evaluate(() => window.scrollTo(0, 0));
  await new Promise((r) => setTimeout(r, 600));
  await p.screenshot({ path: `${OUT}/en-1440-dark-full.png`, fullPage: true });
  await p.close();
  const q = await page('https://express-hitech.vercel.app/en/', 390, 844, 2, true);
  await q.evaluate(() => window.scrollTo(0, 0));
  await new Promise((r) => setTimeout(r, 1200));
  await q.screenshot({ path: `${OUT}/en-390-dark-full.png`, fullPage: true });
  log.push('EN390 overflow ' + JSON.stringify(await q.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth])));
  await q.close();
}
console.log(log.join('\n'));
console.log('ERRORS: ' + (errs.length ? [...new Set(errs)].slice(0, 8).join(' | ') : 'none'));
await browser.close();
