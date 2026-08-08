import puppeteer from 'puppeteer';
import fs from 'fs';

(async () => {
  const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-setuid-sandbox'] });
  const page = await browser.newPage();
  await page.goto('https://ais-pre-sxokdr5txoijehewadpntc-255457624478.asia-northeast1.run.app', { waitUntil: 'networkidle0' });
  const body = await page.$eval('body', el => el.innerHTML);
  fs.writeFileSync('body.html', body);
  await browser.close();
  process.exit(0);
})();
