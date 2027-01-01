// Test data generator. It imports nothing from ../lib on purpose: the file
// formats and hashes are written out a second time, so a mistake in the desk
// cannot hide behind the same mistake here.
import { createHash, randomBytes } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export const sha = (x) => createHash('sha256').update(x).digest('hex');
export const DAY = 86_400_000;
export const NOW = Date.parse('2027-01-08T10:00:00Z');
export const iso = (ms) => new Date(ms).toISOString();
export const tmp = (name = 'desk prüfung ') => mkdtempSync(join(tmpdir(), name));
export const readJson = (p) => JSON.parse(readFileSync(p, 'utf8'));
export const writeJson = (p, v) => writeFileSync(p, JSON.stringify(v, null, 2));

export const SOLAR = {
  id: 'musterbetrieb-solar', name: 'Musterbetrieb Solar', person: 'Maria Müller', colour: '#0b6e4f',
  title: 'Acht Module an einem Vormittag', link: 'https://example.org/termin?ort=nord#form',
  text: 'Acht Module, ein Vormittag.\n\nSo läuft ein Montagetag bei uns ab: Gerüst, Schienen, Module, Prüfung.',
  claim: ['Die Anlage hat acht Module.', 'Montageprotokoll vom 4. Januar 2027'], work: 'dachmontage',
};
export const JOINERY = {
  id: 'musterbetrieb-tischlerei', name: 'Musterbetrieb Tischlerei', person: 'Jörg Groß', colour: '#8a4b1f',
  title: 'Eine Treppe aus Eiche', link: 'https://example.org/treppen',
  text: 'Diese Treppe ist aus Eiche.\nGeölt, nicht lackiert.', claim: ['Die Stufen sind aus Eiche.', 'Lieferschein 118'],
  work: 'treppenbau',
};

export function makeDesk({ root = tmp(), biz = SOLAR, edition = 'woche-01', channels = ['instagram', 'facebook'], film = randomBytes(2048), filmName = 'Film Größe 1.mp4' } = {}) {
  const dir = join(root, biz.id);
  const ed = join(dir, 'edits', edition);
  for (const d of ['footage', 'approvals', 'outbox', 'results']) mkdirSync(join(dir, d), { recursive: true });
  mkdirSync(ed, { recursive: true });
  writeJson(join(dir, 'brief.json'), { schema: 'brief.v1', id: biz.id, name: biz.name, colour: biz.colour, language: 'de', approval_days: 14 });
  writeJson(join(dir, 'vocabulary.json'), { work_types: [biz.work] });
  writeJson(join(dir, 'channels.json'), { channels: channels.map((id) => ({ id, name: id[0].toUpperCase() + id.slice(1) })) });
  writeJson(join(dir, 'approvers.json'), { approvers: [{ name: biz.person }] });
  const shot = sha(biz.id + 'shot');
  writeJson(join(dir, 'footage', 'a.json'), {
    schema: 'footage.v1', sha256: shot, media: 'video', work_type: biz.work, people: 'no', plates: 'no', address: 'no',
    consent: { status: 'granted', evidence: 'Formular 1', channels },
  });
  writeFileSync(join(ed, filmName), film);
  writeJson(join(ed, 'edit.json'), {
    schema: 'edit.v1', id: edition, client: biz.id, language: 'de', aspect: '9:16', title: biz.title, film: filmName,
    shots: [
      { sha256: shot, file: 'a.mp4', in_s: 0, out_s: 4, motion: 'none' },
      { sha256: sha('grafik'), file: 'g.png', hold_s: 2, motion: 'none', illustration: 'Schema der Anlage' },
    ],
    claims: [{ text: biz.claim[0], source: biz.claim[1] }],
    cta: { text: 'Termin anfragen', link: biz.link }, audio: null,
    posts: channels.map((channel) => ({ channel, text: biz.text, alt: 'Ein Film von der Baustelle.' })),
  });
  return { root, dir, ed, biz, edition, film, filmPath: join(ed, filmName), editPath: join(ed, 'edit.json') };
}

export function taggedLink(biz, edition, channel) {
  const [rest, hash] = biz.link.split('#');
  const q = `utm_source=${channel}&utm_medium=social&utm_campaign=${edition}`;
  return rest + (rest.includes('?') ? '&' : '?') + q + (hash ? '#' + hash : '');
}

export function record(d, over = {}) {
  const channel = over.channel ?? 'instagram';
  const { biz, edition } = d;
  const seen = JSON.stringify([
    biz.id, edition, channel, biz.name, channel[0].toUpperCase() + channel.slice(1), biz.title, 'Termin anfragen', taggedLink(biz, edition, channel),
    'Ein Film von der Baustelle.', [[biz.claim[0], biz.claim[1]]],
    [[sha(biz.id + 'shot'), 0, 4, null, null], [sha('grafik'), null, null, 2, 'Schema der Anlage']],
  ]);
  return {
    schema: 'approval.v1', client: biz.id, channel, artifact_sha256: sha(d.film), caption_sha256: sha(Buffer.from(biz.text, 'utf8')),
    decision: 'approved', person: biz.person, at: iso(NOW - DAY), expires_at: iso(NOW + 13 * DAY),
    edition, review_sha256: sha(seen), ...over,
  };
}

let n = 0;
/** Puts a record on disk as the desk would have stored it. */
export function store(d, rec, receivedAt = rec.at) {
  const p = join(d.dir, 'approvals', `t${++n}.json`);
  writeJson(p, { ...rec, received_at: receivedAt });
  return p;
}
