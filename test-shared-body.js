import puppeteer from 'puppeteer';

(async () => {
  const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-setuid-sandbox'] });
  const page = await browser.newPage();
  await page.goto('https://ais-pre-sxokdr5txoijehewadpntc-255457624478.asia-northeast1.run.app', { waitUntil: 'networkidle0' });
  const body = await page.$eval('body', el => el.innerHTML);
  console.log("BODY:", body.substring(0, 1000));
  await browser.close();
  process.exit(0);
})();
