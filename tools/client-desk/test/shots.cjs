// Takes the screenshots in docs/. Usage: node test/shots.cjs <page.html> <out folder> [prefix]
const { chromium } = require('playwright'); const { pathToFileURL } = require('node:url'); const { join, resolve } = require('node:path');
const [page, out, prefix = 'review'] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch();
  for (const width of [375, 1440]) for (const colorScheme of ['light', 'dark']) {
    const c = await b.newContext({ viewport: { width, height: width === 375 ? 812 : 900 }, deviceScaleFactor: 1, colorScheme, reducedMotion: 'reduce' });
    const p = await c.newPage(); await p.goto(pathToFileURL(resolve(page)).href);
    if (prefix === 'review') { await p.waitForFunction(() => !document.getElementById('approve').disabled); await p.evaluate(() => new Promise((r) => { const v = document.getElementById('video'); v.onseeked = () => setTimeout(r, 200); v.currentTime = 7; }));
    if (prefix === 'review') await p.evaluate(() => { document.getElementById('video').blur(); }); }
    await p.screenshot({ path: join(out, `${prefix}-${width}-${colorScheme}.png`), fullPage: true });
    if (prefix === 'review' && colorScheme === 'light') {
      await p.click('#mark'); await p.keyboard.type('Bitte „acht Module“ kleiner schreiben.'); await p.waitForTimeout(200);
      await p.screenshot({ path: join(out, `change-${width}.png`) });
      await p.click('#discard'); await p.fill('#name', 'Maria Muster'); await p.click('#approve'); await p.click('#approve'); await p.waitForTimeout(300);
      await p.screenshot({ path: join(out, `done-${width}.png`) });
    }
    await c.close();
  }
  await b.close();
})();
