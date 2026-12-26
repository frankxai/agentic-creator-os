import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { summarise, weeksBack, writeWeek } from '../lib/week.mjs';
import { makeDesk, sha, writeJson } from './fixtures.mjs';

const row = (o = {}) => ({ schema: 'result.v1', client: 'musterbetrieb-solar', week: '2027-W02', channel: 'instagram', artifact_sha256: sha('a'),
  views: 100, saves: 1, shares: 0, enquiries: 2, qualified: 1, signed: 0, source: 'Hand', ...o });

test('adds up known numbers', () => {
  const s = summarise([row(), row({ channel: 'facebook', enquiries: 3 })], '2027-W02');
  assert.deepEqual([s.posts, s.enquiries.total, s.qualified.total, s.signed.total], [2, 5, 2, 0]);
});
test('one missing number makes the sum unknown and says what is known', () => {
  const s = summarise([row(), row({ channel: 'facebook', enquiries: null })], '2027-W02');
  assert.equal(s.enquiries.total, null); assert.deepEqual([s.enquiries.known, s.enquiries.of, s.enquiries.sum], [1, 2, 2]);
});
test('no records: everything is unknown, not zero', () => {
  const s = summarise([], '2027-W02'); assert.equal(s.posts, null); assert.equal(s.signed.total, null); assert.equal(s.repeat, null);
});
test('the same record twice counts once, two different ones stop the report', () => {
  assert.equal(summarise([row(), row()], '2027-W02').posts, 1);
  assert.throws(() => summarise([row(), row({ views: 5 })], '2027-W02'), /widersprech/i);
});
test('odd numbers stop the report', () => {
  for (const v of ['7', -1, 1.5, NaN, true]) assert.throws(() => summarise([row({ enquiries: v })], '2027-W02'), /Zahl/);
  assert.equal(summarise([row({ enquiries: 'unknown', views: undefined })], '2027-W02').enquiries.total, null);
});
test('a recommendation needs four posts and a clear lead', () => {
  const posts = (n) => n.map((e, i) => row({ artifact_sha256: sha(String(i)), enquiries: e }));
  assert.equal(summarise(posts([9, 1, 1]), '2027-W02').repeat, null);
  assert.equal(summarise(posts([3, 2, 1, 1]), '2027-W02').repeat, null);
  assert.equal(summarise(posts([9, 1, null, 1]), '2027-W02').repeat, null);
  assert.equal(summarise(posts([2, 1, 0, 0]), '2027-W02').repeat, null);
  assert.equal(summarise(posts([6, 2, 1, 0]), '2027-W02').repeat.enquiries, 6);
});
test('weeks cross the year, also after a year with 53 weeks', () => {
  assert.deepEqual(weeksBack('2027-W02', 4), ['2027-W02', '2027-W01', '2026-W53', '2026-W52']);
  assert.throws(() => weeksBack('2027-W53', 4), /Woche/); assert.throws(() => weeksBack('W2', 4), /Woche/);
});
test('the page reads "unbekannt" and refuses another client', async () => {
  const d = makeDesk(); writeJson(join(d.dir, 'results', 'a.json'), [row({ enquiries: null, artifact_sha256: sha(d.film) })]);
  const r = await writeWeek({ root: d.root, client: d.biz.id, week: '2027-W02' });
  const html = readFileSync(r.path, 'utf8'); assert.match(html, /unbekannt/); assert.match(html, /Acht Module an einem Vormittag/);
  writeJson(join(d.dir, 'results', 'b.json'), row({ client: 'someone-else' }));
  await assert.rejects(writeWeek({ root: d.root, client: d.biz.id, week: '2027-W02' }), /someone-else/);
});
