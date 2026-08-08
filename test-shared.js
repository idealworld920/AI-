import puppeteer from 'puppeteer';

(async () => {
  const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-setuid-sandbox'] });
  const page = await browser.newPage();
  page.on('console', msg => console.log('BROWSER LOG:', msg.text()));
  page.on('pageerror', err => console.log('BROWSER ERROR:', err.toString()));
  await page.goto('https://ais-pre-sxokdr5txoijehewadpntc-255457624478.asia-northeast1.run.app', { waitUntil: 'networkidle0' });
  const content = await page.content();
  console.log("HTML:", content.substring(0, 300));
  await browser.close();
  process.exit(0);
})();
