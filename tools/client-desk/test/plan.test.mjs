import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { DAY, NOW, iso, makeDesk, record, store, tmp } from './fixtures.mjs';
import { handoff } from '../lib/handoff.mjs';
import { berlin, firstRecord, writePlan } from '../lib/plan.mjs';

const HEAD = 'Text,Date,Time,Draft,Facebook,Twitter/X,LinkedIn,GBP,Instagram,Instagram AI Generated,Pinterest,TikTok,YouTube,Threads,Bluesky,Picture Url 1,Picture Url 2,Brand name';
async function ready({ head = HEAD, yes = {}, pack = true } = {}) {
  const d = makeDesk(); const template = join(tmp('vorlage '), 'metricool.csv'); writeFileSync(template, `${head}\r\nExample,2026-01-01\r\n`);
  store(d, record(d, yes)); if (pack) await handoff({ root: d.root, client: d.biz.id, edition: d.edition, channels: ['instagram'], now: () => NOW });
  const web = (film) => async () => new Response(film);
  return { d, web, o: { root: d.root, client: d.biz.id, edition: d.edition, channel: 'instagram', template, at: '2027-01-12T09:00', mediaUrl: 'https://example.org/film.mp4', now: NOW, get: web(d.film) } };
}
const codes = (r) => r.reasons.map((x) => x.code);

test('a yes becomes one draft row in the columns of the template', async () => {
  const { d, o } = await ready(); const r = await writePlan(o); assert.equal(r.ok, true, JSON.stringify(r.reasons));
  const csv = readFileSync(r.path, 'utf8'); assert.equal(csv.split('\r\n')[0], HEAD);
  const row = firstRecord(csv.slice(HEAD.length + 2), ','); const by = Object.fromEntries(HEAD.split(',').map((h, i) => [h, row[i]]));
  assert.equal(row.length, HEAD.split(',').length); assert.equal(by.Text, d.biz.text); assert.equal(by.Date, '2027-01-12'); assert.equal(by.Time, '09:00:00');
  assert.equal(by.Draft, 'TRUE'); assert.equal(by.Instagram, 'TRUE'); for (const n of ['Facebook', 'LinkedIn', 'GBP', 'TikTok', 'Twitter/X']) assert.equal(by[n], 'FALSE');
  assert.equal(by['Picture Url 1'], o.mediaUrl); assert.equal(by['Brand name'], '');
});
test('no row without a yes, a pack, or the approved film behind the link', async () => {
  const a = await ready(); assert.deepEqual(codes(await writePlan({ ...a.o, get: a.web(Buffer.from('other film')) })), ['media_differs']);
  assert.equal(existsSync(join(a.d.root, a.d.biz.id, 'outbox', a.d.edition, 'instagram', 'metricool.csv')), false);
  const b = await ready({ pack: false }); assert.deepEqual(codes(await writePlan(b.o)), ['no_pack']);
  const c = await ready({ yes: { decision: 'rejected', changes: [{ at_s: null, text: 'Nein' }] }, pack: false }); assert.equal((await writePlan(c.o)).ok, false);
});
test('a no that arrives during the download stops the row', async () => {
  const { d, o } = await ready(); const get = async () => { store(d, record(d, { decision: 'rejected', at: iso(NOW - 1000), changes: [{ at_s: null, text: 'Doch nicht' }] })); return new Response(d.film); };
  assert.equal((await writePlan({ ...o, get })).ok, false);
});
test('a film replaced and approved during the download is not paired with the old one', async () => {
  const { d, o } = await ready(); const old = d.film; const film = Buffer.from('a new cut');
  const get = async () => {
    writeFileSync(d.filmPath, film); store(d, record({ ...d, film }, { at: iso(NOW - 1000) }));
    await handoff({ root: d.root, client: d.biz.id, edition: d.edition, channels: ['instagram'], now: () => NOW }); return new Response(old);
  };
  assert.deepEqual(codes(await writePlan({ ...o, get })), ['media_differs']);
  assert.equal((await writePlan({ ...o, get: async () => new Response(film) })).ok, true);
});
test('the date must lie ahead and inside the yes', async () => {
  const { o } = await ready(); assert.deepEqual(codes(await writePlan({ ...o, at: '2027-01-01T09:00' })), ['time_past']);
  assert.deepEqual(codes(await writePlan({ ...o, at: iso(NOW + 14 * DAY).slice(0, 16) })), ['time_after_yes']);
});
test('a record that claims more days than the brief allows does not stretch the date', async () => {
  const { o } = await ready({ yes: { expires_at: iso(NOW + 60 * DAY) } });
  assert.deepEqual(codes(await writePlan({ ...o, at: iso(NOW + 20 * DAY).slice(0, 16) })), ['time_after_yes']);
});
test('wrong template, link, channel, time and a missing file are clear errors', async () => {
  const { o } = await ready({ head: HEAD.replace('Draft,', '') }); await assert.rejects(writePlan(o), /draft/);
  const g = (await ready()).o;
  for (const x of [{ mediaUrl: 'http://example.org/f.mp4' }, { channel: 'fax' }, { at: '12.01.2027' }, { at: '2027-03-28T02:30' }, { template: undefined }]) await assert.rejects(writePlan({ ...g, ...x }));
  await assert.rejects(writePlan({ ...g, get: async () => new Response('', { status: 404 }) }), /404/);
});
test('semicolons, byte order mark and summer time', async () => {
  const { o } = await ready({ head: `\uFEFF${HEAD.replaceAll(',', ';')}` }); const r = await writePlan(o); assert.equal(r.ok, true); assert.match(readFileSync(r.path, 'utf8'), /^Text;Date;Time/);
  assert.equal(berlin('2027-07-01T09:00').ms, Date.parse('2027-07-01T07:00Z')); assert.equal(berlin('2027-01-12T09:00').ms, Date.parse('2027-01-12T08:00Z'));
});
