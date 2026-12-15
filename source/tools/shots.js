// Quick screenshots + console errors + overflow: node tools/shots.js <outdir> <url-path>... --vp=390x844,1366x768 [--full]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const args = process.argv.slice(2);
const out = args[0]; const paths = args.slice(1).filter(a => !a.startsWith('--'));
const vpArg = (args.find(a => a.startsWith('--vp=')) || '--vp=390x844,1366x768').slice(5);
const full = args.includes('--full');
const base = (args.find(a => a.startsWith('--base=')) || '--base=http://localhost:8013').slice(7);
fs.mkdirSync(out, { recursive: true });
(async () => {
  const browser = await chromium.launch();
  for (const vp of vpArg.split(',')) {
    const [w, h] = vp.split('x').map(Number);
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, hasTouch: w < 900, reducedMotion: 'reduce' });
    // fonts: Adobe kit is blocked in this sandbox; abort it so the calibrated fallbacks are used immediately
    await ctx.route(/typekit\.net/, r => r.abort());
    for (const p of paths) {
      const page = await ctx.newPage(); const errs = [];
      page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
      page.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
      await page.goto(base + p, { waitUntil: 'load' });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(400);
      const m = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, h: document.documentElement.scrollHeight }));
      const name = (p.replace(/\//g, '_').replace(/^_|_$/g, '') || 'home') + `_${w}x${h}` + (full ? '_full' : '') + '.png';
      await page.screenshot({ path: path.join(out, name), fullPage: full });
      console.log(name, JSON.stringify(m), m.sw > m.cw ? 'OVERFLOW' : '', errs.filter(e => !/typekit|ERR_FAILED|Failed to load resource/.test(e)).join(' | '));
      await page.close();
    }
    await ctx.close();
  }
  await browser.close();
})();
