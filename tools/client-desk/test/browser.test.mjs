// The owner's side in a real browser, at 375 px. Needs Playwright on the machine; it is not a dependency.
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { execFile, execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { writeReview } from '../lib/page.mjs';
import { JOINERY, makeDesk, readJson, sha, writeJson } from './fixtures.mjs';

let chromium = null;
try { ({ chromium } = createRequire(import.meta.url)('playwright')); } catch { /* reported as skipped below */ }
const opts = { skip: chromium ? false : 'Playwright is not installed here' };
const root = fileURLToPath(new URL('..', import.meta.url));
const FILM = readFileSync(join(root, 'examples/musterbetrieb-solar/edits/2027-01-dachmontage/dachmontage.mp4'));
const cli = (...args) => new Promise((res) => execFile(process.execPath, [join(root, 'desk.mjs'), ...args], (e, out, err) => res({ code: e?.code ?? 0, out: out + err })));
let browser;
before(async () => { if (chromium) browser = await chromium.launch(); });
after(async () => { await browser?.close(); });

async function open(d, { review = {}, init, ready = true, ...ctx } = {}) {
  const r = await writeReview({ root: d.root, client: d.biz.id, edition: d.edition, ...review });
  if (review.patch) writeFileSync(r.path, review.patch(readFileSync(r.path, 'utf8')));
  const c = await browser.newContext({ viewport: { width: 375, height: 812 }, acceptDownloads: true, ...ctx });
  const p = await c.newPage(); const problems = [];
  p.on('pageerror', (e) => problems.push(e.message)); p.on('console', (m) => m.type() === 'error' && problems.push(m.text()));
  p.on('request', (q) => /^(https?|ws)/.test(q.url()) && problems.push(q.url()));
  if (init) await p.addInitScript(init);
  await p.goto(pathToFileURL(r.path).href);
  if (ready) await p.waitForSelector('#approve:enabled');
  return { p, problems, path: r.path };
}
const watch = (p) => p.evaluate(() => document.getElementById('video').play());
async function save(p, action, to) { const [dl] = await Promise.all([p.waitForEvent('download'), action()]); await dl.saveAs(to); return readJson(to); }

test('opens at 375 px, approves, and the desk accepts the saved file', opts, async () => {
  const d = makeDesk({ film: FILM }); const { p, problems } = await open(d);
  assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), 375);
  const before = await cli('can-publish', `${d.biz.id}/${d.edition}`, '--channel', 'instagram', '--root', d.root);
  assert.equal(before.code, 1); assert.match(before.out, /^Nein/);
  await p.click('#play'); await p.fill('#name', '  maria  müller ');
  const file = join(d.root, 'antwort.json');
  const rows = await save(p, () => p.click('#approve'), file);
  assert.equal(rows.length, 2); assert.equal(rows[0].artifact_sha256, sha(FILM)); assert.equal(rows[0].person, 'Maria Müller');
  const a = await cli('approve', '--from', file, '--root', d.root); assert.equal(a.code, 0, a.out);
  for (const ch of ['instagram', 'facebook']) {
    const v = await cli('can-publish', `${d.biz.id}/${d.edition}`, '--channel', ch, '--root', d.root); assert.equal(v.code, 0, v.out);
  }
  assert.deepEqual(problems, []);
});

test('with the keyboard only, in dark mode', opts, async () => {
  const d = makeDesk({ film: FILM, biz: JOINERY, channels: ['instagram'] }); const { p } = await open(d, { colorScheme: 'dark' });
  await p.focus('#name'); await p.keyboard.type('Jörg Groß'); await p.keyboard.press('Tab'); await watch(p);
  const r = await save(p, () => p.keyboard.press('Enter'), join(d.root, 'a.json'));
  assert.equal(r.decision, 'approved'); assert.equal(await p.evaluate(() => document.activeElement.id), 'done-title');
});

test('a change is pinned to a second and arrives at the desk', opts, async () => {
  const d = makeDesk({ film: FILM }); const { p } = await open(d);
  await p.evaluate(() => new Promise((r) => { const v = document.getElementById('video'); v.onseeked = r; v.currentTime = 7.3; }));
  await p.click('#mark'); assert.equal(await p.isVisible('#approve'), false, 'no yes while a change is open');
  await p.click('#send'); assert.match(await p.textContent('#notes-error'), /schreiben/);
  await p.fill('textarea', 'Bitte "Größe" prüfen'); await p.click('#more'); await p.locator('textarea').nth(1).fill('Musik leiser');
  await p.fill('#name', 'Azubi Tom');
  const file = join(d.root, 'n.json'); const rows = await save(p, () => p.click('#send'), file);
  assert.equal(rows[0].decision, 'rejected');
  assert.deepEqual(rows[0].changes, [{ at_s: 7.3, text: 'Bitte "Größe" prüfen' }, { at_s: null, text: 'Musik leiser' }]);
  const a = await cli('approve', '--from', file, '--root', d.root); assert.equal(a.code, 0, a.out); assert.match(a.out, /Sekunde 7.3: Bitte/);
});

test('no name, or a name that may not approve, gives no file', opts, async () => {
  const d = makeDesk({ film: FILM }); const { p } = await open(d); let n = 0; p.on('download', () => n++);
  await p.click('#approve'); assert.match(await p.textContent('#name-error'), /Namen/);
  await p.fill('#name', 'Azubi Tom'); await p.click('#approve'); assert.match(await p.textContent('#name-error'), /Maria Müller/);
  await p.waitForTimeout(200); assert.equal(n, 0);
});

test('a page with another film inside cannot approve', opts, async () => {
  const d = makeDesk({ film: FILM }); const other = Buffer.from(FILM); other[90_000] ^= 1;
  const { p } = await open(d, { ready: false, review: { patch: (h) => h.replace(FILM.toString('base64'), other.toString('base64')) } });
  await p.waitForSelector('#check.bad'); assert.equal(await p.isDisabled('#approve'), true); assert.match(await p.textContent('#check'), /Falsche Fassung/);
  // A no still works, and it is about the film that was sent.
  await p.click('#change'); await p.fill('textarea', 'Bitte nicht zeigen'); await p.fill('#name', 'Maria Müller');
  const rows = await save(p, () => p.click('#send'), join(d.root, 'n.json')); assert.equal(rows[0].artifact_sha256, sha(FILM)); assert.equal(rows[0].opened_sha256, sha(other));
});

test('a film too large for the page is picked by hand and checked', opts, async () => {
  const d = makeDesk({ film: FILM }); const { p } = await open(d, { ready: false, review: { embedLimit: 0 } });
  await p.waitForSelector('#pick:visible'); assert.equal(await p.isDisabled('#approve'), true);
  // Handed over as bytes: Playwright cannot read paths with umlauts in a C locale.
  const pick = (name, buffer) => p.setInputFiles('#file', { name, mimeType: 'video/mp4', buffer });
  await pick('falsch.mp4', FILM.subarray(0, 5000)); await p.waitForSelector('#check.bad'); assert.equal(await p.isDisabled('#approve'), true);
  await pick('umbenannt.mp4', FILM); await p.waitForSelector('#approve:enabled');
});

test('the built-in SHA-256 gives the same hash without crypto.subtle', opts, async () => {
  const d = makeDesk({ film: FILM }); const { p } = await open(d, { init: () => Object.defineProperty(Crypto.prototype, 'subtle', { value: undefined }) });
  assert.equal(await p.evaluate(() => crypto.subtle), undefined);
  await watch(p); await p.fill('#name', 'Maria Müller'); const rows = await save(p, () => p.click('#approve'), join(d.root, 'a.json'));
  assert.equal(rows[0].artifact_sha256, sha(FILM)); assert.equal(rows[0].caption_sha256, sha(Buffer.from(d.biz.text, 'utf8')));
});

test('a film the device cannot play blocks the yes', opts, async () => {
  const d = makeDesk({ film: Buffer.from('not a film at all') }); const { p } = await open(d, { ready: false });
  await p.waitForSelector('#check.bad'); assert.equal(await p.isDisabled('#approve'), true);
});

test('hostile words stay words, and sizes hold', opts, async () => {
  const d = makeDesk({ film: FILM }); const e = readJson(d.editPath);
  e.title = '</script><img src=x onerror=alert(1)> & Söhne'; e.posts[0].text = e.posts[1].text = '<b>fett</b> $& $1 </script>'; writeJson(d.editPath, e);
  const { p, problems } = await open(d); assert.deepEqual(problems, []);
  assert.equal(await p.textContent('h1'), e.title); assert.match(await p.textContent('.post dd a'), /ort=nord#form$/); assert.equal(await p.textContent('.post .text'), e.posts[0].text);
  await p.click('#change');
  const small = await p.evaluate(() => [...document.querySelectorAll('button,input,textarea,a:not(.skip)')].filter((x) => x.offsetParent && (x.getBoundingClientRect().height < 44 || x.getBoundingClientRect().width < 44)).map((x) => x.outerHTML));
  assert.deepEqual(small, []);
  const tiny = await p.evaluate(() => [...document.querySelectorAll('body *')].filter((x) => x.offsetParent && x.textContent.trim() && parseFloat(getComputedStyle(x).fontSize) < 16).length);
  assert.equal(tiny, 0);
});

test('an unwatched film needs a second tap', opts, async () => {
  const d = makeDesk({ film: FILM }); const { p } = await open(d); let n = 0; p.on('download', () => n++);
  await p.fill('#name', 'Maria Müller'); await p.click('#approve'); assert.match(await p.textContent('#approve-error'), /noch nicht abgespielt/); assert.equal(n, 0);
  await save(p, () => p.click('#approve'), join(d.root, 'a.json'));
});

test('sound without a picture blocks the yes', opts, async () => {
  const wav = join(makeDesk().root, 'ton.webm'); execFileSync('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i', 'sine=d=2', '-c:a', 'libopus', wav]);
  const d = makeDesk({ film: readFileSync(wav), filmName: 'ton.webm' }); const { p } = await open(d, { ready: false });
  await p.waitForSelector('#check.bad'); assert.equal(await p.isDisabled('#approve'), true);
});

test('the e-mail carries the answer, and the page remembers it', opts, async () => {
  const d = makeDesk({ film: FILM }); const b = join(d.dir, 'brief.json'); writeJson(b, { ...readJson(b), contact_email: 'team@example.org' });
  const { p } = await open(d); await watch(p); await p.fill('#name', 'Maria Müller'); await save(p, () => p.click('#approve'), join(d.root, 'a.json'));
  const mail = new URL(await p.getAttribute('#mail', 'href')); const body = mail.searchParams.get('body');
  assert.equal(mail.pathname, 'team@example.org'); assert.match(body, /^Maria Müller gibt den Film/);
  const f = join(d.root, 'mail.txt'); writeFileSync(f, body); const a = await cli('approve', '--from', f, '--root', d.root); assert.equal(a.code, 0, a.out);
  await p.reload(); assert.match(await p.textContent('#done-title'), /freigegeben. Schon gesendet/);
  await p.click('#undo'); await p.reload(); await p.waitForSelector('#approve:enabled'); assert.equal(await p.isVisible('#approve'), true);
});

test('text at 200 % and a 320 px screen do not run off the side', opts, async () => {
  const d = makeDesk({ film: FILM }); const { p } = await open(d, { viewport: { width: 320, height: 640 } });
  const over = () => p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  assert.equal(await over(), 0); await p.setViewportSize({ width: 375, height: 812 });
  await p.evaluate(() => { const s = new CSSStyleSheet(); s.replaceSync('html{font-size:200%}'); document.adoptedStyleSheets = [s]; });
  assert.equal(await over(), 0); await p.click('#change'); assert.equal(await over(), 0);
  await p.fill('textarea', 'x'); await p.fill('#name', 'Maria Müller'); await p.click('#send'); assert.equal(await over(), 0);
});

test('before the start only our button shows; the browser controls come with the film', opts, async () => {
  const d = makeDesk({ film: FILM }); const { p } = await open(d);
  const controls = () => p.evaluate(() => document.getElementById('video').controls);
  assert.equal(await controls(), false); assert.equal(await p.isVisible('#play'), true);
  await p.waitForFunction(() => document.getElementById('video').readyState >= 2); // the first picture stands behind the button
  await p.click('#play'); await p.waitForFunction(() => !document.getElementById('video').paused);
  assert.equal(await controls(), true); assert.equal(await p.isVisible('#play'), false);
  // Jumping to an illustration first must not leave a film without any controls.
  const second = await open(makeDesk({ film: FILM })); await second.p.click('[data-at]');
  assert.equal(await second.p.evaluate(() => document.getElementById('video').controls), true); assert.equal(await second.p.isVisible('#play'), false);
});
