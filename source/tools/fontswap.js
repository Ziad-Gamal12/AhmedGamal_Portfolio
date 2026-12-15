// CLS from the fallback-font swap (C-052): the local woff2 files are delayed 3 s so the page paints in the system font first,
// then swaps; layout-shift entries without recent input are summed. Typekit is aborted. node tools/fontswap.js
const { chromium } = require('playwright');
const BASE = 'http://localhost:8013';
(async () => { const b = await chromium.launch(); const rows = [];
  for (const u of ['/', '/work/', '/work/saudi-esports-awards-2025/', '/brief/', '/about/', '/services/', '/en/']) for (const [w, h, dpr, mob] of [[390, 844, 3, true], [1440, 900, 1, false]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, isMobile: mob, hasTouch: mob });
    await ctx.route(/typekit\.net/, r => r.abort());
    await ctx.route(/\/assets\/fonts\/.*\.woff2$/, r => setTimeout(() => r.continue().catch(() => {}), 3000));
    await ctx.addInitScript(() => { window.__ls = []; new PerformanceObserver(l => l.getEntries().forEach(e => { if (!e.hadRecentInput) window.__ls.push(e.value) })).observe({ type: 'layout-shift', buffered: true }); });
    const p = await ctx.newPage(); await p.goto(BASE + u, { waitUntil: 'domcontentloaded' });
    await p.waitForTimeout(1500); const swapped0 = await p.evaluate(() => [...document.fonts].some(f => f.status === 'loaded' && /^AG/.test(f.family.replace(/"/g, ''))));
    await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(2500);
    const cls = await p.evaluate(() => window.__ls.reduce((a, b) => a + b, 0));
    rows.push(`${w}x${h}@${dpr} ${u} CLS ${cls.toFixed(4)}${swapped0 ? ' (fonts were early)' : ''}`); await ctx.close(); }
  await b.close(); console.log(rows.join('\n')); })();
