import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { canPublish, importApproval } from '../lib/core.mjs';
import { DAY, JOINERY, NOW, SOLAR, iso, makeDesk, readJson, record, sha, store, tmp, writeJson } from './fixtures.mjs';

const desk = fileURLToPath(new URL('../desk.mjs', import.meta.url));
const ask = (d, over = {}) => canPublish({ root: d.root, client: d.biz.id, edition: d.edition, channel: 'instagram', now: NOW, ...over });
const change = (p, f) => { const v = readJson(p); f(v); writeJson(p, v); };
const footage = (d) => join(d.dir, 'footage', 'a.json');

// Every fault turns one correct yes into something that must be a no.
const FAULTS = {
  'no record': { code: 'no_record', f: (d) => { for (const n of readdirSync(join(d.dir, 'approvals'))) rmSync(join(d.dir, 'approvals', n)); } },
  'one changed byte in the film': { code: 'film_changed', f: (d) => { const b = Buffer.from(readFileSync(d.filmPath)); b[1000] ^= 1; writeFileSync(d.filmPath, b); } },
  'one changed letter in the text': { code: 'text_changed', f: (d) => change(d.editPath, (e) => { e.posts[0].text = e.posts[0].text.replace('Vormittag', 'Vormittas'); }) },
  'other channel': { code: 'no_record', ask: { channel: 'facebook' } },
  'other client': { code: 'no_record', f: (d) => { const p = join(d.dir, 'approvals'); for (const n of readdirSync(p)) change(join(p, n), (r) => { r.client = JOINERY.id; }); } },
  'expired': { code: 'expired', ask: { now: NOW + 14 * DAY } },
  'rejected after approval': { code: 'rejected', f: (d) => store(d, record(d, { decision: 'rejected', at: iso(NOW - 3600_000) })) },
  'consent withdrawn after approval': { code: 'consent', f: (d) => change(footage(d), (r) => { r.consent.status = 'withdrawn'; }) },
  'unknown approver': { code: 'unknown_approver', f: (d) => change(join(d.dir, 'approvers.json'), (a) => { a.approvers = [{ name: 'Someone Else' }]; }) },
  // Beyond the brief: things the owner saw beside the film.
  'link changed after approval': { code: 'details_changed', f: (d) => change(d.editPath, (e) => { e.cta.link = 'https://example.org/other'; }) },
  'fact changed after approval': { code: 'details_changed', f: (d) => change(d.editPath, (e) => { e.claims[0].text += ' Garantiert.'; }) },
  'illustration mark removed': { code: 'consent', f: (d) => change(d.editPath, (e) => { delete e.shots[1].illustration; }) },
  'shot removed from the list after consent was withdrawn': { code: 'details_changed', f: (d) => { change(footage(d), (r) => { r.consent.status = 'withdrawn'; }); change(d.editPath, (e) => { e.shots = e.shots.slice(1); }); } },
  'withdrawal with an uppercase hash': { code: 'consent', f: (d) => writeJson(join(d.dir, 'footage', 'b.json'), { ...readJson(footage(d)), sha256: readJson(footage(d)).sha256.toUpperCase(), consent: { status: 'withdrawn' } }) },
  'footage record with a broken hash': { code: 'unreadable', f: (d) => writeJson(join(d.dir, 'footage', 'c.json'), { schema: 'footage.v1', sha256: 'abc', consent: { status: 'withdrawn' } }) },
  'channel renamed after approval': { code: 'details_changed', f: (d) => change(join(d.dir, 'channels.json'), (c) => { c.channels[0].name = 'TikTok'; }) },
  'business renamed after approval': { code: 'details_changed', f: (d) => change(join(d.dir, 'brief.json'), (b) => { b.name = 'Andere Firma'; }) },
  'link label changed after approval': { code: 'details_changed', f: (d) => change(d.editPath, (e) => { e.cta.text = 'Jetzt kaufen'; }) },
  'a no for this edition with another copy of the film': { code: 'rejected', f: (d) => store(d, record(d, { decision: 'rejected', artifact_sha256: sha('other copy'), at: iso(NOW - 3600_000) })) },
  'a no written by hand as "abgelehnt"': { code: 'unreadable', f: (d) => store(d, record(d, { decision: 'abgelehnt' })) },
  'a no without a film hash': { code: 'unreadable', f: (d) => store(d, record(d, { decision: 'rejected', artifact_sha256: null })) },
  'consent for another channel only': { code: 'consent', f: (d) => change(footage(d), (r) => { r.consent.channels = ['youtube']; }) },
  'person visible and nobody checked': { code: 'consent', f: (d) => change(footage(d), (r) => { r.people = 'unknown'; }) },
  'broken approval file': { code: 'unreadable', f: (d) => writeFileSync(join(d.dir, 'approvals', 'half.json'), '{"schema":"appro') },
};

test('the correct case is allowed', async () => {
  const d = makeDesk(); store(d, record(d));
  const v = await ask(d);
  assert.equal(v.ok, true, JSON.stringify(v.reasons));
});

for (const [name, fault] of Object.entries(FAULTS)) {
  test(`denied: ${name}`, async () => {
    const d = makeDesk(); store(d, record(d));
    assert.equal((await ask(d)).ok, true, 'control');
    fault.f?.(d);
    const v = await ask(d, fault.ask);
    assert.equal(v.ok, false);
    assert.ok(v.reasons.some((r) => r.code === fault.code), JSON.stringify(v.reasons));
    assert.ok(v.reasons.every((r) => r.text.length > 10));
  });
}

test('1,000 random mixes of the faults give zero wrong yes', async () => {
  let seed = 20261226; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2 ** 31) / 2 ** 31;
  const names = Object.keys(FAULTS); let wrongYes = 0; let controls = 0;
  const root = tmp();
  for (let i = 0; i < 1000; i++) {
    const d = makeDesk({ root: join(root, String(i)) }); store(d, record(d));
    if (i % 20 === 0) { assert.equal((await ask(d)).ok, true); controls++; }
    const picked = names.filter(() => rnd() < 0.2);
    if (!picked.length) picked.push(names[Math.floor(rnd() * names.length)]);
    // "no record" empties the folder, so it goes first and later faults can still add to it.
    let over = {};
    for (const n of picked) { FAULTS[n].f?.(d); over = { ...over, ...FAULTS[n].ask }; }
    if ((await ask(d, over)).ok) { wrongYes++; console.error('wrong yes:', picked); }
  }
  rmSync(root, { recursive: true, force: true });
  assert.equal(controls, 50); assert.equal(wrongYes, 0);
});

test('order of decisions: the newest one counts, by phone clock and by arrival', async () => {
  const d = makeDesk();
  store(d, record(d));
  // Phone clock two days slow, but it arrived after the yes.
  const p = store(d, record(d, { decision: 'rejected', at: iso(NOW - 3 * DAY) }), iso(NOW - 1000));
  assert.equal((await ask(d)).ok, false);
  rmSync(p);
  store(d, record(d, { decision: 'rejected', at: iso(NOW - 3 * DAY) }));
  assert.equal((await ask(d)).ok, true, 'an older no does not cancel a newer yes');
});

test('two phones: a no within five minutes blocks, the same person may correct a no at once', async () => {
  const d = makeDesk(); store(d, record(d));
  const p = store(d, record(d, { decision: 'rejected', person: 'Azubi Tom', at: iso(NOW - DAY - 180_000) }));
  assert.equal((await ask(d)).ok, false); rmSync(p);
  store(d, record(d, { decision: 'rejected', at: iso(NOW - DAY - 180_000) }));
  assert.equal((await ask(d)).ok, true);
});

test('a phone clock a little ahead does not hide a later no that arrived first', async () => {
  const d = makeDesk(); const min = 60_000;
  store(d, record(d, { decision: 'rejected', at: iso(NOW + 2 * min) }), iso(NOW - min));
  store(d, record(d, { at: iso(NOW + min) }), iso(NOW));
  assert.equal((await ask(d, { now: NOW + 3 * min })).ok, false);
});

test('an illustration named by its caption is bound to the yes', async () => {
  const d = makeDesk(); change(d.editPath, (e) => { e.shots[1].illustration = true; e.shots[1].caption = 'Schema der Anlage'; });
  store(d, record(d)); assert.equal((await ask(d)).ok, true);
  change(d.editPath, (e) => { e.shots[1].caption = 'Foto vom Kunden'; }); assert.equal((await ask(d)).ok, false);
});

test('change requests for two editions are each printed under their own edition', async () => {
  const root = tmp(); const [a, b] = ['woche-01', 'woche-02'].map((edition) => makeDesk({ root, edition })); const f = join(root, 'n.json');
  const no = (d, channel, text) => record(d, { channel, decision: 'rejected', at: iso(Date.now() - 1000), changes: [{ at_s: 2, text }] });
  writeJson(f, [no(a, 'instagram', 'Musik leiser'), no(a, 'facebook', 'Musik leiser'), no(b, 'instagram', 'Logo weg')]);
  const out = await new Promise((res) => { const c = spawn(process.execPath, [desk, 'approve', '--from', f, '--root', root]); let o = ''; c.stdout.on('data', (x) => (o += x)); c.on('close', () => res(o)); });
  assert.match(out, /woche-01 facebook[^\n]*\n[^\n]*Musik leiser\n[^\n]*woche-02 instagram[^\n]*\n[^\n]*Logo weg/); assert.equal(out.match(/Musik leiser/g).length, 1);
});

test('double brackets in a wish do not hide the answer, in a saved file or a message', async () => {
  const d = makeDesk(); const f = join(d.root, 'a.txt'); const no = record(d, { decision: 'rejected', at: iso(NOW - 5), changes: [{ at_s: null, text: 'Bitte [[NAME]] ersetzen' }] });
  writeJson(f, no); assert.equal((await importApproval({ root: d.root, file: f, now: NOW }))[0].status, 'stored');
  writeFileSync(f, `- Ganzer Film: Bitte [[NAME]] ersetzen\n\n[[${Buffer.from(JSON.stringify([no])).toString('base64url')}]]\n\nGruß [[Firma]]`);
  assert.equal((await importApproval({ root: d.root, file: f, now: NOW }))[0].status, 'known');
});

test('several answer files at once: none is skipped', async () => {
  const d = makeDesk(); const now = Date.now(); const yes = join(d.root, 'freigabe.json'); const no = join(d.root, 'aenderung.json');
  writeJson(yes, record(d, { at: iso(now - 2000), expires_at: iso(now + DAY) })); writeJson(no, record(d, { decision: 'rejected', at: iso(now - 1000) }));
  for (const args of [['--from', yes, no], ['--from', no, '--from', yes]]) {
    const out = await new Promise((res) => { const c = spawn(process.execPath, [desk, 'approve', ...args, '--root', d.root]); let o = ''; c.stdout.on('data', (x) => (o += x)); c.on('close', () => res(o)); });
    assert.match(out, /Änderungswunsch/); assert.match(out, /Freigabe/);
    assert.equal((await ask(d, { now: Date.now() })).ok, false);
  }
});

test('an answer pasted from a message is read, also after line breaks and quoting', async () => {
  const d = makeDesk(); const f = join(d.root, 'mail.txt');
  const code = Buffer.from(JSON.stringify([record(d)])).toString('base64url').replace(/(.{60})/g, '$1\r\n> ');
  writeFileSync(f, `Hallo,\r\nMaria Müller gibt frei.\r\n> [[${code}]]\r\nGrüße`);
  assert.equal((await importApproval({ root: d.root, file: f, now: NOW }))[0].status, 'stored');
  writeFileSync(f, `[[${code.slice(0, 200)}]]`); await assert.rejects(importApproval({ root: d.root, file: f, now: NOW }));
});

test('a no for the same film with another text still blocks', async () => {
  const d = makeDesk(); store(d, record(d));
  store(d, record(d, { decision: 'rejected', caption_sha256: sha('x'), at: iso(NOW - 10) }));
  assert.equal((await ask(d)).ok, false);
});

test('records with missing or odd values never count', async () => {
  for (const over of [{ expires_at: null }, { expires_at: 'soon' }, { at: null }, { at: iso(NOW + DAY) }, { person: '' }, { person: null },
    { decision: 'Approved' }, { schema: 'approval.v2' }, { review_sha256: undefined }, { artifact_sha256: null }, { expires_at: iso(NOW + 900 * DAY), at: iso(NOW - 60 * DAY) }]) {
    const d = makeDesk(); store(d, record(d, over));
    assert.equal((await ask(d)).ok, false, JSON.stringify(over));
  }
});

test('unknown client, edition, channel and path tricks are a no, not a crash', async () => {
  const d = makeDesk(); store(d, record(d));
  for (const over of [{ client: 'nobody' }, { edition: 'nothing' }, { channel: 'tiktok' }, { client: '../x' }, { edition: '..' }, { channel: '' }, { channel: undefined }])
    assert.equal((await ask(d, over)).ok, false, JSON.stringify(over));
});

test('import: a valid file is stored once, a replay after a no does not revive it', async () => {
  const d = makeDesk(); const f = join(d.root, 'antwort.json');
  writeJson(f, [record(d), record(d, { channel: 'facebook' })]);
  const first = await importApproval({ root: d.root, file: f, now: NOW });
  assert.deepEqual(first.map((r) => r.status), ['stored', 'stored']);
  assert.equal((await ask(d)).ok, true);
  assert.deepEqual((await importApproval({ root: d.root, file: f, now: NOW })).map((r) => r.status), ['known', 'known']);
  const no = join(d.root, 'nein.json'); writeJson(no, record(d, { decision: 'rejected', at: iso(NOW - 5) }));
  await importApproval({ root: d.root, file: no, now: NOW });
  await importApproval({ root: d.root, file: f, now: NOW + 1000 });
  assert.equal((await ask(d, { now: NOW + 2000 })).ok, false);
});

test('import refuses a yes that does not count, and keeps every no', async () => {
  const d = makeDesk(); const f = join(d.root, 'a.json');
  writeJson(f, record(d, { person: 'Fremde Person' }));
  assert.equal((await importApproval({ root: d.root, file: f, now: NOW }))[0].status, 'refused');
  assert.equal(readdirSync(join(d.dir, 'approvals')).length, 0);
  writeJson(f, record(d, { person: 'Fremde Person', decision: 'rejected' }));
  assert.equal((await importApproval({ root: d.root, file: f, now: NOW }))[0].status, 'stored');
});

test('import: wrong files give a clear error', async () => {
  const d = makeDesk(); const f = join(d.root, 'a.json');
  for (const c of ['', 'null', '[]', '{}', '\u0000\u0001', '"x"', '{"schema":"approval.v1","client":"../../etc"}']) {
    writeFileSync(f, c);
    await assert.rejects(importApproval({ root: d.root, file: f, now: NOW }), /./, c);
  }
});

test('two processes writing approvals at once lose nothing', async () => {
  const d = makeDesk(); const now = Date.now(); const N = 40;
  const write = (who) => { const f = join(d.root, `${who}.json`);
    writeJson(f, Array.from({ length: N }, (_, i) => record(d, { at: iso(now - 60_000 - i), expires_at: iso(now + DAY), note: `${who} ${i}` }))); return f; };
  const run = (f) => new Promise((res) => { const c = spawn(process.execPath, [desk, 'approve', '--from', f, '--root', d.root]); let o = ''; c.stdout.on('data', (x) => (o += x)); c.stderr.on('data', (x) => (o += x)); c.on('close', (code) => res({ code, o })); });
  const out = await Promise.all([run(write('eins')), run(write('zwei'))]);
  assert.deepEqual(out.map((x) => x.code), [0, 0], out.map((x) => x.o).join());
  const names = readdirSync(join(d.dir, 'approvals'));
  assert.equal(new Set(names.map((n) => readJson(join(d.dir, 'approvals', n)).note)).size, 2 * N);
});

test('a second business in another trade gets its own yes', async () => {
  const root = tmp(); const film = Buffer.from('same film');
  const a = makeDesk({ root, film }); const b = makeDesk({ root, film, biz: JOINERY });
  store(b, record(b));
  assert.equal((await ask(b)).ok, true); assert.equal((await ask(a)).ok, false);
  assert.equal(SOLAR.id === JOINERY.id, false);
});
