import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { handoff } from '../lib/handoff.mjs';
import { NOW, iso, makeDesk, readJson, record, sha, store, taggedLink, tmp, writeJson } from './fixtures.mjs';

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
