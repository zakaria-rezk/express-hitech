import puppeteer from 'puppeteer-core';
import fs from 'node:fs';

const html = `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=IBM+Plex+Sans+Arabic:wght@400;500&display=swap" rel="stylesheet">
<style>
  html,body{margin:0;width:1200px;height:630px;background:#0A0A18;overflow:hidden}
  .og{position:relative;width:1200px;height:630px;padding:64px 72px;box-sizing:border-box;
      background:radial-gradient(90% 80% at 78% 0%, rgba(238,143,43,.16), rgba(10,10,24,0) 62%),#0A0A18;
      display:flex;flex-direction:column;justify-content:space-between;font-family:'IBM Plex Sans Arabic',sans-serif;color:#F3EEE6}
  .plate{background:#F3EEE6;border-radius:3px;padding:12px 18px;display:inline-block;align-self:flex-start}
  .plate img{height:52px;display:block}
  h1{font-family:'Amiri',serif;font-weight:700;font-size:82px;line-height:1.22;margin:0;letter-spacing:0}
  .row{display:flex;align-items:center;justify-content:space-between;gap:24px}
  p{margin:0;font-size:24px;color:#CFC9C1}
  .bar{display:block;width:74px;height:3px;background:#EE8F2B;border-radius:2px}
  .url{font-size:20px;color:#9C98AA;letter-spacing:.04em}
</style></head><body>
<div class="og">
  <div class="plate"><img src="file:///tmp/eh/public/brand/eh-logo.png"></div>
  <h1>البيت بيتصرّف<br>قبل ما تطلب.</h1>
  <div class="row">
    <p>أنظمة بيت ذكي · أجهزة وشبكات · الغردقة، البحر الأحمر</p>
    <span class="bar"></span>
  </div>
</div></body></html>`;

fs.writeFileSync('/tmp/eh/tools/og.html', html);
const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: 'new',
  args: ['--no-sandbox', '--allow-file-access-from-files', '--font-render-hinting=none', '--force-device-scale-factor=1'],
});
const page = await browser.newPage();
await page.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1 });
await page.goto('file:///tmp/eh/tools/og.html', { waitUntil: 'networkidle0', timeout: 45000 });
await page.evaluate(() => document.fonts.ready);
await new Promise((r) => setTimeout(r, 900));
await page.screenshot({ path: '/tmp/eh/public/og.jpg', type: 'jpeg', quality: 92 });
await browser.close();
console.log('og written');
