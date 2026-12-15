// Share images and icons (T6 og_spec §1, §4, §5; D-25a). node tools/make_assets.js [--kit]
// Writes into static/, which the build copies to the site root. Uses the site's fallback faces (Archivo, Vazirmatn)
// unless --kit is passed: then it loads the Adobe kit by its CSS link (never by copying font files), for a re-render on
// Ahmed's computer where the kit is reachable. Project names and credit lines are read from the built pages in dist/.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), sharp = require('sharp');
const ROOT = path.join(__dirname, '..'), ST = path.join(ROOT, 'static'), DIST = path.join(ROOT, 'dist');
const KIT = process.argv.includes('--kit');
const TMP = fs.mkdtempSync(path.join(require('os').tmpdir(), 'ag-assets-'));
const SLUGS = ['fifae-world-cup-riyadh-2024', 'saudi-esports-awards-2025', 'saudi-national-esports-team-2026', 'bright-future', 'prime-eleague-2026', 'saudi-eleague-pubg-mobile'];
const INK = '#0B0A09', PAPER = '#EDE7D8', BRASS = '#BA984C';
fs.mkdirSync(path.join(ST, 'og'), { recursive: true });

const fontFaces = KIT
  ? `<link rel="stylesheet" href="https://use.typekit.net/yix6bdk.css"><style>:root{--lat:"acumin-variable",sans-serif;--latc:"acumin-variable",sans-serif;--ara:"cofo-sans-pro-arabic",sans-serif}</style>`
  : `<style>@font-face{font-family:'AG Arabic';src:url('file://${ROOT}/src/fonts/vazirmatn-arabic-var.woff2') format('woff2');font-weight:100 900}
@font-face{font-family:'AG Latin';src:url('file://${ROOT}/src/fonts/archivo-var.woff2') format('woff2');font-weight:100 900;font-stretch:62% 125%}
:root{--lat:'AG Latin';--latc:'AG Latin';--ara:'AG Arabic'}</style>`;
const BASE = `<!doctype html><html><head><meta charset="utf-8">${fontFaces}<style>*{box-sizing:border-box;margin:0;padding:0}body{background:${INK}}
.og{position:relative;width:1200px;height:630px;background:${INK};color:${PAPER};overflow:hidden}
.ch{position:absolute;top:44px;font:500 20px/1 var(--lat);letter-spacing:.06em;white-space:nowrap}
.hl{position:absolute;font-weight:700}
.hl.en{left:330px;top:108px;font-family:var(--latc);font-size:84px;line-height:.94;font-stretch:75%;letter-spacing:-.01em}
.hl.ar{right:330px;top:96px;font-family:var(--ara);font-size:88px;line-height:1.26;direction:rtl;text-align:right}
.b{color:${BRASS}}
.lk{position:absolute;top:410px;display:flex;flex-direction:column;font-size:26px;line-height:32px}
.lk b{font-weight:700;margin-bottom:12px}.lk.en{left:330px;font-family:var(--lat)}.lk.ar{right:330px;font-family:var(--ara);direction:rtl;text-align:right;line-height:34px}
.lk .h{font-family:var(--lat);font-size:23.4px}
.fl{position:absolute;left:48px;right:48px;top:566px;height:2px;background:#7C7870}
.st i{position:absolute;background:#302D22}
.cov{position:absolute;left:330px;top:116px;width:540px;height:338px;object-fit:contain}
.cr{position:absolute;top:478px;width:540px;font-size:20px;line-height:28px;color:#938F85;font-weight:500}
.cr.en{left:330px;font-family:var(--lat)}.cr.ar{right:330px;font-family:var(--ara);direction:rtl;text-align:right}
.cr bdi,.cr [lang=en]{font-family:var(--lat);font-size:18px}
</style></head><body>`;

const stairEn = '<div class="st"><i style="left:960px;top:494px;width:192px;height:72px"></i><i style="left:840px;top:518px;width:120px;height:48px"></i><i style="left:768px;top:542px;width:72px;height:24px"></i></div>';
const stairAr = '<div class="st"><i style="left:48px;top:494px;width:192px;height:72px"></i><i style="left:240px;top:518px;width:120px;height:48px"></i><i style="left:360px;top:542px;width:72px;height:24px"></i></div>';
const OG_DEFAULT = {
  en: `<div class="og"><div class="ch" style="left:48px">AHMED GAMAL</div><h1 class="hl en">FROM TEASER<br><span class="b">TO TROPHY.</span></h1><div class="lk en"><b>Ahmed Gamal</b><span>Esports Visual Designer</span><span class="h">@gamaldirects</span></div><div class="fl"></div>${stairEn}</div>`,
  ar: `<div class="og"><div class="ch" style="right:48px">AHMED GAMAL</div><h1 class="hl ar">من التشويق<br><span class="b">إلى التتويج.</span></h1><div class="lk ar"><b>أحمد جمال</b><span>مصمم بصري للرياضات الإلكترونية</span><bdi dir="ltr" class="h">@gamaldirects</bdi></div><div class="fl"></div>${stairAr}</div>`,
};
function fromPage(slug, lang) {
  const f = path.join(DIST, lang === 'en' ? 'en' : '', 'work', slug, 'index.html');
  const h = fs.readFileSync(f, 'utf8');
  const name = h.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)[1].replace(/<[^>]+>/g, '').trim();
  const credit = h.match(/<p class="credit">([\s\S]*?)<\/p>/)[1].replace(/ class="[^"]*"/g, '');
  return { name, credit };
}
function ogProject(slug, lang) {
  const { name, credit } = fromPage(slug, lang);
  /* v0.17.1: the cover master is read at whatever width it was exported (3200 PNG since Q4/OP4; it was a 1600 WebP) */
  const cf = fs.readdirSync(path.join(ROOT, 'masters')).find(f => new RegExp(`^${slug}-\\d+\\.(webp|png|jpg)$`).test(f));
  const cover = `file://${ROOT}/masters/${cf}`;
  const [wm, nm] = lang === 'ar' ? ['right:48px', 'left:48px'] : ['left:48px', 'right:48px'];
  return `<div class="og"><div class="ch" style="${wm}">AHMED GAMAL</div><div class="ch" style="${nm};letter-spacing:.02em">${name}</div>`
    + `<img class="cov" src="${cover}" alt=""><p class="cr ${lang}">${credit}</p></div>`;
}

/* icons: Victory Steps in Paper on Ink, no letters (D-01 of T6 / D-25a) */
const SVG32 = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" fill="${INK}"/><path fill="${PAPER}" d="M4 21h5v5H4zM9 16h7v10H9zM16 11h12v15H16z"/></svg>`;
/* 16 px master with every edge on a whole pixel (og_spec §5) */
const SVG16 = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" shape-rendering="crispEdges"><rect width="16" height="16" fill="${INK}"/><path fill="${PAPER}" d="M2 10h3v3H2zM5 7h3v6H5zM8 4h6v9H8z"/></svg>`;
/* maskable: the whole stair inside the central safe circle (radius 40 %) */
const SVGMASK = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" fill="${INK}"/><g transform="translate(100 158.5) scale(13)"><path fill="${PAPER}" d="M0 10h5v5H0zM5 5h7v10H5zM12 0h12v15H12z"/></g></svg>`;

function ico(pngs) { // ICO with PNG payloads
  const head = Buffer.alloc(6 + 16 * pngs.length); head.writeUInt16LE(0, 0); head.writeUInt16LE(1, 2); head.writeUInt16LE(pngs.length, 4);
  let off = head.length;
  pngs.forEach(([size, buf], i) => { const o = 6 + 16 * i; head[o] = size; head[o + 1] = size; head[o + 2] = 0; head[o + 3] = 0;
    head.writeUInt16LE(1, o + 4); head.writeUInt16LE(32, o + 6); head.writeUInt32LE(buf.length, o + 8); head.writeUInt32LE(off, o + 12); off += buf.length; });
  return Buffer.concat([head, ...pngs.map(p => p[1])]);
}

(async () => {
  const b = await chromium.launch();
  async function shot(html, w, h, out) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    if (!KIT) await ctx.route(/typekit\.net/, r => r.abort());
    const p = await ctx.newPage(); const f = path.join(TMP, 'p.html'); fs.writeFileSync(f, html);
    await p.goto('file://' + f); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(150);
    const buf = await p.screenshot({ clip: { x: 0, y: 0, width: w, height: h } });
    await ctx.close(); if (out) fs.writeFileSync(out, buf); return buf;
  }
  const svgPage = (svg, s) => `<!doctype html><html><head><style>*{margin:0}body{background:${INK}}svg{display:block;width:${s}px;height:${s}px}</style></head><body>${svg}</body></html>`;
  fs.writeFileSync(path.join(ST, 'favicon.svg'), SVG32 + '\n');
  const p16 = await shot(svgPage(SVG16, 16), 16, 16), p32 = await shot(svgPage(SVG32, 32), 32, 32);
  fs.writeFileSync(path.join(ST, 'favicon.ico'), ico([[16, p16], [32, p32]]));
  await shot(svgPage(SVG32, 180), 180, 180, path.join(ST, 'apple-touch-icon.png'));
  await shot(svgPage(SVG32, 192), 192, 192, path.join(ST, 'icon-192.png'));
  await shot(svgPage(SVG32, 512), 512, 512, path.join(ST, 'icon-512.png'));
  await shot(svgPage(SVGMASK, 512), 512, 512, path.join(ST, 'icon-maskable-512.png'));
  for (const lang of ['ar', 'en']) {
    await shot(BASE + OG_DEFAULT[lang] + '</body></html>', 1200, 630, path.join(ST, 'og', `default-${lang}.png`));
    /* client covers are photographic: a 256-colour PNG at quality 95 keeps each file under the 300 KB that WhatsApp previews allow */
    for (const s of SLUGS) { const buf = await shot(BASE + ogProject(s, lang) + '</body></html>', 1200, 630);
      fs.writeFileSync(path.join(ST, 'og', `${s}-${lang}.png`), await sharp(buf).png({ palette: true, quality: 95, effort: 10, dither: 0.6 }).toBuffer()); }
  }
  await b.close();
  fs.rmSync(TMP, { recursive: true, force: true });
  for (const f of fs.readdirSync(path.join(ST, 'og'))) console.log('og/' + f, fs.statSync(path.join(ST, 'og', f)).size);
  console.log('icons', ['favicon.svg', 'favicon.ico', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png'].map(f => f + ' ' + fs.statSync(path.join(ST, f)).size).join(', '));
})();
