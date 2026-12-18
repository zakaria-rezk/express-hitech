import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const ROOT = '/tmp/eh/out';
const PORT = 4321;
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.txt': 'text/plain', '.xml': 'application/xml' };
const server = http.createServer((req, res) => {
  let f = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
  if (!fs.existsSync(f) && fs.existsSync(f + '.html')) f = f + '.html';
  if (!fs.existsSync(f)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});
await new Promise((r) => server.listen(PORT, r));

const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome', headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader', '--hide-scrollbars'],
});
const OUT = '/downloads/shots';
fs.mkdirSync(OUT, { recursive: true });
const errors = [];
const log = [];

async function open(pathname, w, h, dsf = 1, mobile = false) {
  const page = await browser.newPage();
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`[${pathname}] ${m.text()}`); });
  page.on('pageerror', (e) => errors.push(`[${pathname}] pageerror: ${e.message}`));
  await page.setViewport({ width: w, height: h, deviceScaleFactor: dsf, isMobile: mobile, hasTouch: mobile });
  await page.goto(`http://localhost:${PORT}${pathname}`, { waitUntil: 'networkidle2', timeout: 60000 });
  await new Promise((r) => setTimeout(r, 2200));
  await page.evaluate(async () => {
    const h = document.documentElement.scrollHeight;
    for (let y = 0; y < h; y += 420) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 80)); }
    window.scrollTo(0, h); await new Promise((r) => setTimeout(r, 600));
  });
  await new Promise((r) => setTimeout(r, 600));
  return page;
}

const fpsOf = (page) => page.evaluate(async () => {
  let n = 0; const t0 = performance.now();
  await new Promise((r) => { const loop = () => { n++; if (performance.now() - t0 < 3000) requestAnimationFrame(loop); else r(); }; requestAnimationFrame(loop); });
  return +(n / ((performance.now() - t0) / 1000)).toFixed(1);
});

async function capture(tag, pathname, w, h, dsf, mobile) {
  const page = await open(pathname, w, h, dsf, mobile);
  await page.evaluate(() => document.querySelector('#home').scrollIntoView({ block: 'center' }));
  await new Promise((r) => setTimeout(r, 4500));
  const fps = await fpsOf(page);
  log.push(`${tag} fps ${fps}`);
  const demo = await page.$('.demo-grid');
  await page.evaluate(() => window.scrollTo(0, 0));
  await new Promise((r) => setTimeout(r, 700));
  await page.screenshot({ path: `${OUT}/${tag}-dark-full.png`, fullPage: true });
  if (demo) await demo.screenshot({ path: `${OUT}/${tag}-dark-demo.png` });
  await page.evaluate(() => document.querySelector('#home').scrollIntoView({ block: 'center' }));
  await new Promise((r) => setTimeout(r, 900));
  await page.click('.theme-btn');
  await new Promise((r) => setTimeout(r, 1400));
  if (demo) await demo.screenshot({ path: `${OUT}/${tag}-light-demo.png` });
  await page.evaluate(() => window.scrollTo(0, 0));
  await new Promise((r) => setTimeout(r, 900));
  await page.screenshot({ path: `${OUT}/${tag}-light-full.png`, fullPage: true });
  const theme = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
  const stored = await page.evaluate(() => localStorage.getItem('eh-theme'));
  log.push(`${tag} theme after toggle: ${theme} stored: ${stored}`);
  await page.reload({ waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 1200));
  const afterReload = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
  log.push(`${tag} theme after reload: ${afterReload}`);
  const of = await page.evaluate(() => ({ scrollW: document.documentElement.scrollWidth, clientW: document.documentElement.clientWidth }));
  log.push(`${tag} overflow ${JSON.stringify(of)}`);
  await page.close();
}

await capture('ar-1440', '/', 1440, 900, 1, false);
await capture('ar-390', '/', 390, 844, 2, true);
await capture('en-1440', '/en/', 1440, 900, 1, false);
await capture('en-390', '/en/', 390, 844, 2, true);

console.log(log.join('\n'));
console.log('ERRORS:\n' + (errors.length ? [...new Set(errors)].slice(0, 20).join('\n') : 'none'));
await browser.close();
server.close();
