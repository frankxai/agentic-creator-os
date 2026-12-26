// The rules. Everything here answers "no" unless every check passes.
import { createHash, randomBytes } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { link, lstat, mkdir, readFile, readdir, rename, unlink, writeFile } from 'node:fs/promises';
import { basename, dirname, join, resolve } from 'node:path';

export const DAY = 86_400_000;
export const CLOCK_SKEW = 5 * 60_000;
export const CLIENT_DIRS = ['footage', 'edits', 'approvals', 'outbox', 'results'];
const ID = /^[a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?$/;
const RESERVED = /^(con|prn|aux|nul|com\d|lpt\d)$/;
const HASH = /^[0-9a-f]{64}$/;

export class DeskError extends Error {}
export const isId = (s) => typeof s === 'string' && ID.test(s) && !RESERVED.test(s);
export const sha256 = (data) => createHash('sha256').update(data).digest('hex');
export const sameName = (a, b) => nameKey(a) !== '' && nameKey(a) === nameKey(b);
const nameKey = (s) => (typeof s === 'string' ? s.normalize('NFC').trim().replace(/\s+/g, ' ').toLocaleLowerCase('de') : '');
const time = (s) => (typeof s === 'string' && /^\d{4}-\d\d-\d\dT/.test(s) ? Date.parse(s) : NaN);

export async function sha256File(path) {
  const hash = createHash('sha256');
  for await (const chunk of createReadStream(path)) hash.update(chunk);
  return hash.digest('hex');
}

export async function readJson(path) {
  let raw;
  try { raw = await readFile(path, 'utf8'); } catch (e) {
    throw new DeskError(e.code === 'ENOENT' ? `Datei fehlt: ${path}` : `Datei nicht lesbar: ${path} (${e.code})`);
  }
  try { return JSON.parse(raw.replace(/^\uFEFF/, '')); } catch { throw new DeskError(`Kein gültiges JSON: ${path}`); }
}

/** Reads every .json and .jsonl file of a folder. One unreadable file stops the read. */
export async function readRecords(dir) {
  let names;
  try { names = (await readdir(dir)).sort(); } catch (e) { if (e.code === 'ENOENT') return []; throw e; }
  const out = [];
  for (const n of names) {
    if (n.startsWith('.')) continue;
    const path = join(dir, n);
    if (/\.jsonl$/i.test(n)) {
      for (const line of (await readFile(path, 'utf8')).split(/\r?\n/)) {
        if (!line.trim()) continue;
        try { out.push(JSON.parse(line)); } catch { throw new DeskError(`Kein gültiges JSON: ${path}`); }
      }
    } else if (/\.json$/i.test(n)) {
      const v = await readJson(path);
      out.push(...(Array.isArray(v) ? v : [v]));
    }
  }
  if (out.some((r) => !r || typeof r !== 'object')) throw new DeskError(`Ungültiger Eintrag in ${dir}`);
  return out;
}

/** Writes through a temporary file, so an interrupted run leaves no half file. */
export async function writeAtomic(path, data) {
  await mkdir(dirname(path), { recursive: true });
  const tmp = join(dirname(path), `.${basename(path)}.${process.pid}.${randomBytes(4).toString('hex')}.tmp`);
  try { await writeFile(tmp, data, { flush: true }); await rename(tmp, path); } finally { await unlink(tmp).catch(() => {}); }
}

export async function loadClient(root, id) {
  if (!isId(id)) throw new DeskError(`Ungültiger Kundenname: ${JSON.stringify(id)}`);
  const dir = join(resolve(root), id);
  const brief = await readJson(join(dir, 'brief.json'));
  if (brief?.id !== id) throw new DeskError(`brief.json gehört nicht zum Ordner "${id}"`);
  const { channels } = await readJson(join(dir, 'channels.json'));
  const { approvers } = await readJson(join(dir, 'approvers.json'));
  if (!Array.isArray(channels) || !channels.every((c) => isId(c?.id))) throw new DeskError('channels.json ist ungültig');
  if (!Array.isArray(approvers)) throw new DeskError('approvers.json ist ungültig');
  const days = Number.isInteger(brief.approval_days) && brief.approval_days > 0 && brief.approval_days <= 90 ? brief.approval_days : 14;
  return { id, dir, brief, channels, approvers: approvers.filter((a) => nameKey(a?.name)), days };
}

export function campaignLink(raw, channel, edition) {
  if (raw === null || raw === undefined || raw === '') return null;
  let url;
  try { url = new URL(raw); } catch { throw new DeskError(`Ungültiger Link: ${raw}`); }
  if (!/^https?:$/.test(url.protocol)) throw new DeskError(`Nur http und https sind erlaubt: ${raw}`);
  const add = [['utm_source', channel.utm_source ?? channel.id], ['utm_medium', channel.utm_medium ?? 'social'], ['utm_campaign', edition]]
    .filter(([k]) => !url.searchParams.has(k)).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&');
  const [rest, ...hash] = url.href.split('#');
  return rest + (add ? (rest.includes('?') ? '&' : '?') + add : '') + (hash.length ? '#' + hash.join('#') : '');
}

export async function loadEdition(client, id) {
  if (!isId(id)) throw new DeskError(`Ungültiger Name der Ausgabe: ${JSON.stringify(id)}. Erlaubt: a-z, 0-9 und Bindestrich`);
  const dir = join(client.dir, 'edits', id);
  const edit = await readJson(join(dir, 'edit.json'));
  if (edit?.schema !== 'edit.v1') throw new DeskError('edit.json ist nicht edit.v1');
  if (edit.client !== client.id) throw new DeskError(`edit.json gehört zu "${edit.client}", nicht zu "${client.id}"`);
  if (typeof edit.film !== 'string' || !edit.film || /[\\/\0]/.test(edit.film) || edit.film.startsWith('.')) throw new DeskError('edit.json: "film" muss ein Dateiname im selben Ordner sein');
  const filmPath = join(dir, edit.film);
  const stat = await lstat(filmPath).catch(() => null);
  if (!stat?.isFile() || !stat.size) throw new DeskError(`Film fehlt oder ist leer: ${filmPath}`);
  const claims = edit.claims ?? [];
  if (!Array.isArray(claims) || !Array.isArray(edit.posts) || !edit.posts.length) throw new DeskError('edit.json: "claims" oder "posts" fehlt');
  for (const c of claims) {
    if (typeof c?.text !== 'string' || !c.text.trim()) throw new DeskError('edit.json: eine Aussage ist leer');
    if (typeof c.source !== 'string' || !c.source.trim() || /^(unknown|unbekannt)$/i.test(c.source.trim())) throw new DeskError(`Aussage ohne Quelle: "${c.text}"`);
  }
  const { shots, illustrations } = readShots(edit.shots);
  const title = typeof edit.title === 'string' && edit.title.trim() ? edit.title : id;
  const seen = new Set();
  const posts = edit.posts.map((p) => {
    const channel = client.channels.find((c) => c.id === p?.channel);
    if (!channel) throw new DeskError(`Kanal ist nicht eingerichtet: ${p?.channel}`);
    if (seen.has(channel.id)) throw new DeskError(`Kanal doppelt: ${channel.id}`);
    seen.add(channel.id);
    if (typeof p.text !== 'string' || !p.text.trim()) throw new DeskError(`Text fehlt für ${channel.id}`);
    if (typeof p.alt !== 'string' || !p.alt.trim()) throw new DeskError(`Bildbeschreibung (alt) fehlt für ${channel.id}`);
    const url = campaignLink(edit.cta?.link, channel, id);
    return {
      channel: channel.id, channelName: channel.name ?? channel.id, text: p.text, alt: p.alt, link: url,
      caption_sha256: sha256(Buffer.from(p.text, 'utf8')),
      // Binds the yes to everything else the owner sees beside film and text.
      // The shot list is in, so a shot without consent cannot leave the list and keep the yes.
      review_sha256: sha256(JSON.stringify([client.id, id, channel.id, client.brief.name, channel.name ?? channel.id, title, edit.cta?.text ?? null, url, p.alt,
        claims.map((c) => [c.text, c.source]), shots.map((s) => [s.sha256, s.in_s ?? null, s.out_s ?? null, s.hold_s ?? null, labelOf(s)])])),
    };
  });
  return { id, dir, edit, title, filmPath, filmSize: stat.size, claims, shots, illustrations, posts, cta: edit.cta ?? null };
}

/** The words the owner reads for a shot that was not really filmed, or null. */
const labelOf = (s) => (s.illustration ? (typeof s.illustration === 'string' ? s.illustration : s.caption || 'Darstellung') : null);

function readShots(shots) {
  if (!Array.isArray(shots) || !shots.length) throw new DeskError('edit.json: "shots" fehlt, die Einwilligung ist nicht prüfbar');
  const illustrations = [];
  let at = 0;
  for (const s of shots) {
    if (typeof s?.sha256 === 'string') s.sha256 = s.sha256.toLowerCase();
    if (!HASH.test(s?.sha256 ?? '')) throw new DeskError('edit.json: eine Aufnahme hat keine gültige Prüfsumme');
    if (s.illustration) illustrations.push({ label: labelOf(s), at_s: Math.round(at * 10) / 10 });
    const len = s.hold_s ?? s.out_s - s.in_s;
    if (!(len > 0)) throw new DeskError('edit.json: eine Aufnahme hat keine Dauer');
    at += len;
  }
  return { shots, illustrations };
}

/** footage.v1 rule. Returns the reasons why footage may not be used on this channel. */
export async function consentProblems(client, edition, channel) {
  const footage = await readRecords(join(client.dir, 'footage'));
  const out = new Set();
  for (const r of footage) {
    r.sha256 = String(r.sha256).toLowerCase();
    if (!HASH.test(r.sha256)) throw new DeskError('Ein Eintrag in footage hat keine gültige Prüfsumme.');
  }
  for (const shot of edition.shots) {
    const records = footage.filter((r) => r.sha256 === shot.sha256);
    const name = shot.file ?? shot.sha256.slice(0, 8);
    if (!records.length && !shot.illustration) out.add(`Für die Aufnahme ${name} gibt es keinen Eintrag und keine Einwilligung.`);
    for (const r of records) {
      if (r.schema !== 'footage.v1' || r.consent?.status !== 'granted') out.add(`Die Einwilligung für ${name} fehlt oder wurde zurückgezogen.`);
      else if (!Array.isArray(r.consent.channels) || !r.consent.channels.includes(channel)) out.add(`Die Einwilligung für ${name} gilt nicht für diesen Kanal.`);
      if (['people', 'plates', 'address'].some((k) => r[k] !== 'no') && !nameKey(r.checked_by?.name ?? r.checked_by)) out.add(`In ${name} können Personen, Kennzeichen oder Adressen zu sehen sein. Niemand hat das geprüft.`);
    }
  }
  return [...out];
}

/**
 * May this film go out with this text on this channel for this client, now?
 * Returns { ok, reasons, approval, post, edition, film_sha256 }. Never throws.
 */
export async function canPublish({ root, client: clientId, edition: editionId, channel, now = Date.now() }) {
  const no = (code, text) => ({ ok: false, reasons: [{ code, text }] });
  try {
    const client = await loadClient(root, clientId);
    const edition = await loadEdition(client, editionId);
    const post = edition.posts.find((p) => p.channel === channel);
    if (!post) return no('no_post', 'Für diesen Kanal gibt es in der Ausgabe keinen Beitrag.');
    const film = await sha256File(edition.filmPath);
    const records = await readRecords(join(client.dir, 'approvals'));
    const reasons = [];
    const add = (code, text) => { if (!reasons.some((r) => r.text === text)) reasons.push({ code, text }); };

    for (const text of await consentProblems(client, edition, channel)) add('consent', text);
    const mine = records.filter((r) => r.client === client.id && r.channel === channel);
    const approvals = mine.filter((r) => r.decision !== 'rejected');
    // A record nobody can read for certain might be a no.
    if (records.some((r) => !isId(r.client) || !isId(r.channel)) || mine.some((r) => !['approved', 'rejected'].includes(r.decision) || !HASH.test(r.artifact_sha256 ?? '')))
      add('unreadable', 'Im Ordner approvals liegt eine Antwort, die nicht eindeutig lesbar ist.');
    // A no counts from anyone, for this film or this edition on this channel, whatever the text was.
    const rejections = mine.filter((r) => r.decision === 'rejected' && (r.artifact_sha256 === film || r.edition === edition.id));
    let approval = null;
    if (!approvals.length) add('no_record', 'Für diesen Kunden und Kanal liegt keine Freigabe vor.');
    const faults = approvals.map((r) => ({ r, fault: faultOf(r, { client, post, film, rejections, now }) }));
    approval = faults.find((x) => !x.fault)?.r ?? null;
    if (!approval && approvals.length) for (const { fault } of closest(faults)) add(...fault);
    return { ok: reasons.length === 0 && !!approval, reasons, approval, post, client, edition, film_sha256: film };
  } catch (e) {
    return no('unreadable', e instanceof DeskError ? e.message : `Prüfung nicht möglich: ${e.message}`);
  }
}

const FAULT_ORDER = ['invalid', 'film_changed', 'text_changed', 'details_changed', 'unknown_approver', 'expired', 'rejected'];
/** Of several unusable records, explain the ones that came closest to a yes. */
function closest(faults) {
  const rank = (x) => FAULT_ORDER.indexOf(x.fault[0]);
  const best = Math.max(...faults.map(rank));
  return faults.filter((x) => rank(x) === best);
}

function faultOf(r, { client, post, film, rejections, now }) {
  const at = time(r.at); const until = time(r.expires_at); const received = time(r.received_at);
  if (r.schema !== 'approval.v1' || r.decision !== 'approved' || !nameKey(r.person) || !(at <= now + CLOCK_SKEW) || !(until > at) || !(received <= now + CLOCK_SKEW))
    return ['invalid', 'Der Freigabe fehlen gültige Angaben zu Entscheidung, Name oder Zeit.'];
  if (r.artifact_sha256 !== film) return ['film_changed', 'Der Film ist nicht die freigegebene Datei.'];
  if (r.caption_sha256 !== post.caption_sha256) return ['text_changed', 'Der Text ist nicht der freigegebene Text.'];
  if (r.review_sha256 !== post.review_sha256) return ['details_changed', 'Link, Fakten, Bildbeschreibung oder Hinweise wurden nach der Freigabe geändert.'];
  if (!client.approvers.some((a) => sameName(a.name, r.person))) return ['unknown_approver', `"${r.person}" darf für diesen Kunden nicht freigeben.`];
  if (now >= Math.min(until, at + client.days * DAY)) return ['expired', 'Die Freigabe ist abgelaufen.'];
  // Newer by either clock is enough: a slow phone clock must not hide a no.
  // A rejection with an unreadable time blocks as well.
  // Two people means two clocks, so their times need a clear distance.
  // Both clocks are compared on their own. Only a phone clock that is plainly wrong falls back to the arrival.
  const saidAt = (n) => (time(n.at) > time(n.received_at) + CLOCK_SKEW ? time(n.received_at) : time(n.at));
  const older = (n) => time(n.received_at) <= received && saidAt(n) + (sameName(n.person, r.person) ? 0 : CLOCK_SKEW) < at;
  const blocked = rejections.find((n) => !older(n));
  if (blocked) return ['rejected', `${blocked.person || 'Jemand'} hat nach dieser Freigabe eine Änderung gewünscht.`];
  return null;
}

/** A saved file is JSON. A pasted message carries the same JSON as a code in [[ ]]. */
async function readAnswer(file) {
  const raw = await readFile(file, 'utf8').catch((e) => { throw new DeskError(`Datei nicht lesbar: ${file} (${e.code})`); });
  const parse = (t) => { try { return JSON.parse(t); } catch { return undefined; } };
  let v = parse(raw.replace(/^\uFEFF/, ''));
  // The owner's own words may hold [[ ]] too, so every code is tried, the last one first.
  if (v === undefined) for (const [, code] of [...raw.matchAll(/\[\[([\w\s>-]+)\]\]/g)].reverse()) {
    v = parse(Buffer.from(code.replace(/[\s>]/g, ''), 'base64url').toString('utf8'));
    if (v && typeof v === 'object') break;
    v = undefined;
  }
  if (v === undefined) throw new DeskError(`Keine lesbare Antwort in ${file}`);
  return Array.isArray(v) ? v : [v];
}

/** Stores the answers of one or more files. A yes that does not count today is not stored. A no always is. */
export async function importApproval({ root, file, now = Date.now() }) {
  const list = (await Promise.all([file].flat().map(readAnswer))).flat();
  if (!list.length) throw new DeskError('Die Datei enthält keine Antwort.');
  for (const r of list) {
    if (r?.schema !== 'approval.v1' || !['approved', 'rejected'].includes(r.decision) || !isId(r.client) || !isId(r.channel) || !isId(r.edition)
      || !HASH.test(r.artifact_sha256 ?? '') || !HASH.test(r.caption_sha256 ?? '') || !Number.isFinite(time(r.at)) || !nameKey(r.person))
      throw new DeskError('Die Datei ist keine gültige Antwort der Prüfseite (approval.v1).');
  }
  const out = [];
  for (const r of list) {
    const base = { client: r.client, edition: r.edition, channel: r.channel, decision: r.decision, person: r.person, changes: r.changes };
    // One answer that fails must not stop the next one, which may be a no.
    try { out.push({ ...base, ...(await storeAnswer(root, r, now)) }); } catch (e) { out.push({ ...base, status: 'failed', reason: e.message }); }
  }
  return out;
}

async function storeAnswer(root, r, now) {
  const client = await loadClient(root, r.client);
  const { received_at: _ignored, ...clean } = r;
  if (r.decision === 'approved') {
    const reason = await wouldCount(root, client, clean, now);
    if (reason) return { status: 'refused', reason };
  }
  const stored = { ...clean, received_at: new Date(now).toISOString() };
  // The name comes from the content: same answer, same file; two answers, two files.
  const path = join(client.dir, 'approvals', `${r.at.slice(0, 10)}-${r.channel}-${r.decision}-${sha256(JSON.stringify(clean)).slice(0, 20)}.json`);
  return { status: await createOnce(path, JSON.stringify(stored, null, 2) + '\n') ? 'stored' : 'known', path };
}

async function wouldCount(root, client, r, now) {
  try {
    const edition = await loadEdition(client, r.edition);
    const post = edition.posts.find((p) => p.channel === r.channel);
    if (!post) return 'Für diesen Kanal gibt es in der Ausgabe keinen Beitrag.';
    const film = await sha256File(edition.filmPath);
    return faultOf({ ...r, received_at: new Date(now).toISOString() }, { client, post, film, rejections: [], now })?.[1] ?? null;
  } catch (e) { return e.message; }
}

/** True when written, false when it was already there. Safe with several processes. */
async function createOnce(path, data) {
  await mkdir(dirname(path), { recursive: true });
  const tmp = join(dirname(path), `.${process.pid}.${randomBytes(6).toString('hex')}.tmp`);
  try {
    await writeFile(tmp, data, { flush: true });
    try { await link(tmp, path); return true; } catch (e) {
      if (e.code === 'EEXIST') return false;
      // Some USB sticks and network drives have no hard links.
      if (await lstat(path).catch(() => null)) return false;
      await rename(tmp, path); return true;
    }
  } finally { await unlink(tmp).catch(() => {}); }
}
