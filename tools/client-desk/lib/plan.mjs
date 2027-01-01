// Fills the scheduling template the client downloaded from Metricool. Every row is a draft; nothing is sent.
// Metricool rejects files whose columns were added, removed or moved, so the header is taken from their file.
// Fields: https://help.metricool.com/en/article/how-to-schedule-posts-in-batch-with-a-csv-file-in-metricool-3zwxj/
import { createHash } from 'node:crypto';
import { readFile, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { DeskError, writeAtomic } from './core.mjs';
import { canSchedule, until } from './handoff.mjs';

const NETWORK = { instagram: 'instagram', facebook: 'facebook', linkedin: 'linkedin', 'google-business': 'gbp', tiktok: 'tiktok', youtube: 'youtube', pinterest: 'pinterest', threads: 'threads', bluesky: 'bluesky' };
const FLAGS = [...Object.values(NETWORK), 'twitter/x'];
const key = (s) => s.replace(/^\uFEFF/, '').trim().toLowerCase().replace(/\s+/g, ' ');

/** One CSV record from the start of a text. Quoted cells may hold separators and line breaks. */
export function firstRecord(text, sep) {
  const cells = []; let cell = ''; let quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const c = text[i];
    if (quoted) { if (c !== '"') cell += c; else if (text[i + 1] === '"') { cell += '"'; i += 1; } else quoted = false; }
    else if (c === '"') quoted = true;
    else if (c === sep) { cells.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') break;
    else cell += c;
  }
  return [...cells, cell];
}

/** Wall clock time in Berlin to a point in time. An hour that the clock skips is refused. */
export function berlin(at) {
  const m = /^(\d{4}-\d{2}-\d{2})[T ](\d{2}:\d{2})$/.exec(at ?? '');
  const wall = (ms) => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Berlin', dateStyle: 'short', timeStyle: 'short' }).format(ms);
  const base = m ? Date.parse(`${m[1]}T${m[2]}:00Z`) : NaN;
  const ms = [1, 2].map((h) => base - h * 3_600_000).find((t) => Number.isFinite(t) && wall(t) === `${m[1]} ${m[2]}`);
  if (ms === undefined) throw new DeskError('Bitte --at so angeben: 2027-01-12T09:00 (deutsche Zeit)');
  return { ms, date: m[1], time: `${m[2]}:00` };
}

async function remoteHash(url, get) {
  const r = await get(url);
  if (!r.ok || !r.body) throw new DeskError(`Der Film ist unter diesem Link nicht abrufbar (Antwort ${r.status}).`);
  const h = createHash('sha256'); for await (const part of r.body) h.update(part);
  return h.digest('hex');
}

export async function writePlan({ root, client, edition, channel, template, at, mediaUrl, aiGenerated = false, now, get = fetch }) {
  const network = NETWORK[channel];
  if (!network) throw new DeskError(`Für ${channel} gibt es in der Metricool-Vorlage keine Spalte.`);
  if (!template) throw new DeskError('Bitte --template <Datei> angeben. In Metricool: Kalender, Import CSV, Vorlage herunterladen.');
  const when = berlin(at); const clock = () => now ?? Date.now();
  if (!URL.canParse(mediaUrl ?? '') || new URL(mediaUrl).protocol !== 'https:') throw new DeskError('Bitte --media-url mit einem öffentlichen https-Link zum Film angeben');

  const ask = async () => {
    const v = await canSchedule({ root, client, edition, channel, now: clock() });
    if (!v.ok) return v;
    const reasons = [];
    if (when.ms <= clock()) reasons.push({ code: 'time_past', text: 'Der Termin liegt in der Vergangenheit.' });
    if (when.ms >= until(v).getTime()) reasons.push({ code: 'time_after_yes', text: 'Am gewählten Termin ist die Freigabe abgelaufen.' });
    return { ...v, ok: !reasons.length, reasons };
  };
  let v = await ask();
  if (!v.ok) return v;
  const dir = join(v.client.dir, 'outbox', edition, channel);
  if (!(await stat(dir).then(() => true, () => false))) return { ...v, ok: false, reasons: [{ code: 'no_pack', text: 'Bitte zuerst handoff ausführen.' }] };

  const source = await readFile(template, 'utf8');
  const [line] = source.split(/\r?\n/, 1); const sep = line.split(';').length > line.split(',').length ? ';' : ',';
  const header = firstRecord(source, sep); const names = header.map(key);
  const missing = ['text', 'date', 'time', 'draft', network, 'picture url 1'].filter((n) => names.filter((x) => x === n).length !== 1);
  if (missing.length) throw new DeskError(`Das ist nicht die erwartete Metricool-Vorlage. Es fehlt oder steht doppelt: ${missing.join(', ')}`);

  const remote = await remoteHash(mediaUrl, get);
  v = await ask(); // a no or a new cut may have arrived during the download, so only the newest approval counts
  if (!v.ok) return v;
  if (remote !== v.approval.artifact_sha256) return { ...v, ok: false, reasons: [{ code: 'media_differs', text: 'Unter dem Link liegt nicht der freigegebene Film.' }] };

  const value = { text: v.post.text, date: when.date, time: when.time, draft: 'TRUE', 'picture url 1': mediaUrl, 'instagram ai generated': aiGenerated ? 'TRUE' : 'FALSE' };
  for (const f of FLAGS) value[f] = f === network ? 'TRUE' : 'FALSE';
  const cell = (s) => (/["\r\n,;]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s);
  const path = join(dir, 'metricool.csv');
  await writeAtomic(path, `${[header.map((h) => h.replace(/^\uFEFF/, '')), names.map((n) => value[n] ?? '')].map((r) => r.map(cell).join(sep)).join('\r\n')}\r\n`);
  return { ...v, ok: true, reasons: [], path, link: v.post.link };
}
