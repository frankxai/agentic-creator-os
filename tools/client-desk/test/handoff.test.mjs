import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { shell } from '../lib/page.mjs';
import { fileURLToPath } from 'node:url';
import { handoff } from '../lib/handoff.mjs';
import { DAY, NOW, iso, makeDesk, readJson, record, sha, store, taggedLink, tmp, writeJson } from './fixtures.mjs';

const desk = fileURLToPath(new URL('../desk.mjs', import.meta.url));
const run = (d, channels) => handoff({ root: d.root, client: d.biz.id, edition: d.edition, channels, now: () => NOW });

test('refuses without a yes and writes nothing', async () => {
  const d = makeDesk(); const r = await run(d);
  assert.deepEqual(r.map((x) => x.ok), [false, false]); assert.deepEqual(readdirSync(join(d.dir, 'outbox')), []);
});

test('copies byte-identical files, only for the channel with a yes', async () => {
  const d = makeDesk(); store(d, record(d)); const r = await run(d);
  assert.deepEqual(r.map((x) => [x.channel, x.ok]), [['instagram', true], ['facebook', false]]);
  const out = r[0].path; const meta = readJson(join(out, 'beitrag.json'));
  assert.equal(sha(readFileSync(join(out, meta.film))), sha(d.film));
  assert.deepEqual(readFileSync(join(out, 'text.txt')), Buffer.from(d.biz.text, 'utf8'));
  assert.equal(readFileSync(join(out, 'link.txt'), 'utf8'), taggedLink(d.biz, d.edition, 'instagram'));
  assert.match(readFileSync(join(out, 'checkliste.md'), 'utf8'), /can-publish/);
  assert.deepEqual(readdirSync(join(d.dir, 'outbox', d.edition)), ['instagram']);
});

test('a later no marks the packed folder, a new yes clears it', async () => {
  const d = makeDesk(); store(d, record(d)); await run(d, ['instagram']);
  store(d, record(d, { decision: 'rejected', at: iso(NOW - 1000) }));
  assert.equal((await run(d, ['instagram']))[0].ok, false);
  const stop = join(d.dir, 'outbox', d.edition, 'instagram', 'NICHT-VEROEFFENTLICHEN.txt');
  assert.ok(existsSync(stop));
  store(d, record(d, { at: iso(NOW - 500) }));
  assert.equal((await run(d, ['instagram']))[0].ok, true); assert.equal(existsSync(stop), false);
});

test('a second business in another trade is set up from the command line alone', () => {
  const root = tmp(); const cli = (...a) => execFileSync(process.execPath, [desk, ...a, '--root', root], { encoding: 'utf8' });
  cli('new', 'Musterbetrieb Tischlerei & Söhne', '--approver', 'Jörg Groß', '--channel', 'instagram', '--trade', 'Tischlerei', '--term', 'treppenbau', '--colour', '#8a4b1f');
  const dir = join(root, 'musterbetrieb-tischlerei-soehne');
  assert.deepEqual(readdirSync(dir).sort(), ['approvals', 'approvers.json', 'brief.json', 'channels.json', 'edits', 'footage', 'outbox', 'results', 'vocabulary.json']);
  assert.throws(() => cli('new', 'Musterbetrieb Tischlerei & Söhne', '--approver', 'X', '--channel', 'instagram'), /Gibt es schon/);
  // Fill it with one edition and take it through to the outbox.
  const biz = { id: 'musterbetrieb-tischlerei-soehne', name: 'Musterbetrieb Tischlerei & Söhne', person: 'Jörg Groß', title: 'Eine Treppe', link: 'https://example.org/t', text: 'Geölte Eiche.', claim: ['Eiche.', 'Lieferschein'], work: 'treppenbau' };
  const src = makeDesk({ biz, channels: ['instagram'] });
  execFileSync('cp', ['-r', join(src.dir, 'edits') + '/.', join(dir, 'edits')]); execFileSync('cp', ['-r', join(src.dir, 'footage') + '/.', join(dir, 'footage')]);
  const now = Date.now(); const f = join(root, 'ja.json'); writeJson(f, record(src, { at: iso(now), expires_at: iso(now + 1e8) }));
  assert.match(cli('approve', '--from', f), /übernommen/);
  assert.match(cli('handoff', `${biz.id}/${src.edition}`), /bereit/);
});

test('a film swapped for a link is refused', async () => {
  const d = makeDesk(); store(d, record(d)); const e = readJson(d.editPath); e.film = '../../../x.mp4'; writeJson(d.editPath, e);
  writeFileSync(join(d.root, 'x.mp4'), d.film);
  await assert.rejects(run(d), /Dateiname/);
});

test('an old pack is marked when its post is gone or the edition is broken', async () => {
  const d = makeDesk(); store(d, record(d)); store(d, record(d, { channel: 'facebook' })); await run(d);
  const stop = (c) => existsSync(join(d.dir, 'outbox', d.edition, c, 'NICHT-VEROEFFENTLICHEN.txt'));
  const good = readFileSync(d.editPath); const e = readJson(d.editPath); e.posts.pop(); writeJson(d.editPath, e);
  assert.deepEqual((await run(d)).map((x) => x.ok), [true]); assert.deepEqual([stop('instagram'), stop('facebook')], [false, true]);
  writeFileSync(d.editPath, '{'); await assert.rejects(run(d)); assert.equal(stop('instagram'), true);
  writeFileSync(d.editPath, good); assert.deepEqual((await run(d)).map((x) => x.ok), [true, true]); assert.deepEqual([stop('instagram'), stop('facebook')], [false, false]);
});

test('a text swapped and approved during the handoff does not let the old text out', async () => {
  const d = makeDesk({ channels: ['instagram'] }); store(d, record(d)); let calls = 0;
  const r = await handoff({ root: d.root, client: d.biz.id, edition: d.edition, now: () => {
    if (++calls === 2) {
      const e = readJson(d.editPath); e.posts[0].text = 'Neuer Text'; writeJson(d.editPath, e);
      store(d, record(d, { decision: 'rejected', at: iso(NOW - 2000) }));
      store(d, record(d, { caption_sha256: sha('Neuer Text'), at: iso(NOW - 1000) }));
    }
    return NOW;
  } });
  assert.equal(r[0].ok, false); assert.equal(existsSync(join(d.dir, 'outbox', d.edition, 'instagram')), false);
});

test('a no marks every packed edition with the same film', async () => {
  const now = Date.now(); const root = tmp(); const film = Buffer.from('one film, two editions'); const over = { at: iso(now - 5000), expires_at: iso(now + DAY) };
  const [a, b] = ['woche-01', 'woche-02'].map((edition) => makeDesk({ root, film, edition, channels: ['instagram'] }));
  for (const d of [a, b]) { store(d, record(d, over)); await handoff({ root, client: d.biz.id, edition: d.edition }); }
  const f = join(root, 'nein.json'); writeJson(f, record(a, { ...over, decision: 'rejected', at: iso(now - 1000) }));
  execFileSync(process.execPath, [desk, 'approve', '--from', f, '--root', root]);
  for (const d of [a, b]) assert.ok(existsSync(join(d.dir, 'outbox', d.edition, 'instagram', 'NICHT-VEROEFFENTLICHEN.txt')), d.edition);
});

test('a checkout with Windows line endings still gives a page the browser accepts', async () => {
  const html = await shell({ title: 't', body: '', css: 'a{}\r\nb{}\r\n', script: 'let a;\r\nlet b;\r\n' });
  for (const [, tag, text] of html.matchAll(/<(style|script)>([^]*?)<\/\1>/g)) {
    const seen = createHash('sha256').update(text.replace(/\r\n?/g, '\n')).digest('base64');
    assert.ok(html.includes(`'sha256-${seen}'`), tag);
  }
});

test('can-publish says no while the pack still holds the old text, film or link', async () => {
  const now = Date.now(); const over = { at: iso(now - 5000), expires_at: iso(now + DAY) };
  const ask = (d) => spawnSync(process.execPath, [desk, 'can-publish', `${d.biz.id}/${d.edition}`, '--channel', 'instagram', '--root', d.root], { encoding: 'utf8' });
  const pack = (d) => handoff({ root: d.root, client: d.biz.id, edition: d.edition });
  const d = makeDesk({ channels: ['instagram'] }); store(d, record(d, over)); assert.equal(ask(d).status, 0, 'no pack yet'); await pack(d); assert.equal(ask(d).status, 0);
  const e = readJson(d.editPath); e.posts[0].text = 'Neuer Text'; writeJson(d.editPath, e);
  const f = join(d.root, 'neu.json'); writeJson(f, record(d, { ...over, at: iso(now - 1000), caption_sha256: sha('Neuer Text') }));
  execFileSync(process.execPath, [desk, 'approve', '--from', f, '--root', d.root]);
  const old = ask(d); assert.equal(old.status, 1); assert.match(old.stdout, /handoff/);
  assert.ok(existsSync(join(d.dir, 'outbox', d.edition, 'instagram', 'NICHT-VEROEFFENTLICHEN.txt')), 'the new yes marks the old pack');
  await pack(d); assert.equal(ask(d).status, 0);
  for (const name of ['text.txt', 'link.txt', 'bildbeschreibung.txt', `${d.biz.id}-${d.edition}-instagram.mp4`]) {
    const p = join(d.dir, 'outbox', d.edition, 'instagram', name); const was = readFileSync(p); writeFileSync(p, 'x'); assert.equal(ask(d).status, 1, name); writeFileSync(p, was);
  }
  assert.equal(ask(d).status, 0);
});

test('one answer that cannot be stored does not stop the others or their marks', async () => {
  const now = Date.now(); const over = { at: iso(now - 5000), expires_at: iso(now + DAY) };
  const d = makeDesk({ channels: ['instagram'] }); store(d, record(d, over)); await handoff({ root: d.root, client: d.biz.id, edition: d.edition });
  const no = record(d, { ...over, decision: 'rejected', at: iso(now - 1000) }); const lost = { ...no, client: 'gibt-es-nicht' };
  for (const list of [[no, lost], [lost, { ...no, at: iso(now - 900) }]]) {
    const f = join(d.root, 'n.json'); writeJson(f, list); const before = readdirSync(join(d.dir, 'approvals')).length;
    const r = spawnSync(process.execPath, [desk, 'approve', '--from', f, '--root', d.root], { encoding: 'utf8' });
    assert.equal(r.status, 2); assert.match(r.stdout, /gibt-es-nicht[^\n]*nicht gespeichert/); assert.equal(readdirSync(join(d.dir, 'approvals')).length, before + 1);
    assert.ok(existsSync(join(d.dir, 'outbox', d.edition, 'instagram', 'NICHT-VEROEFFENTLICHEN.txt')));
  }
});
